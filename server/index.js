import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { DatabaseSync } from "node:sqlite";
import {
  randomBytes,
  scrypt,
  timingSafeEqual,
  createHash,
  createHmac,
} from "node:crypto";
import { promisify } from "node:util";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  allProducts,
  products,
  resolveVariant,
  cartTotals,
  componentGroups,
  getBuild,
} from "../src/data.js";

const derive = promisify(scrypt);
const app = express();
const port = Number(process.env.PORT || 3001);
const dbPath = path.resolve(
  process.env.DATABASE_PATH || "./data/nexora.sqlite",
);
mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new DatabaseSync(dbPath);
db.exec(`
 PRAGMA journal_mode=WAL;
 PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,password TEXT NOT NULL,addresses TEXT NOT NULL DEFAULT '[]');
 CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS inventory(sku TEXT PRIMARY KEY,stock INTEGER NOT NULL CHECK(stock>=0));
 CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),request_key TEXT NOT NULL,data TEXT NOT NULL,UNIQUE(user_id,request_key));
 CREATE TABLE IF NOT EXISTS builds(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),name TEXT NOT NULL,choices TEXT NOT NULL,created TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS subscriptions(email TEXT PRIMARY KEY,created TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS contacts(id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL,message TEXT NOT NULL,created TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS payment_attempts(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),gateway_id TEXT UNIQUE NOT NULL,data TEXT NOT NULL,state TEXT NOT NULL,created INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS preferences(user_id TEXT PRIMARY KEY REFERENCES users(id),data TEXT NOT NULL);
`);
for (const product of products)
  for (const variant of product.variants)
    db.prepare("INSERT OR IGNORE INTO inventory VALUES(?,?)").run(
      product.id + ":" + variant.id,
      variant.stock,
    );
for (const part of allProducts.filter((item) => item.group))
  db.prepare("INSERT OR IGNORE INTO inventory VALUES(?,?)").run(part.id, 30);

const publicUser = (user) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  addresses: JSON.parse(user.addresses),
});
const hashToken = (token) => createHash("sha256").update(token).digest("hex");
const cleanText = (value, max = 200) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";
const validEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
const failures = new Map();
const cookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.SECURE_COOKIES === "true",
  path: "/",
  maxAge: 7 * 86400 * 1000,
};
const origins = new Set([
  process.env.APP_ORIGIN || "http://127.0.0.1:5173",
  ...(process.env.NODE_ENV === "production" ? [] : ["http://localhost:5173", "http://127.0.0.1:3001"]),
]);
app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use((req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  res.set("Referrer-Policy", "same-origin");
  if (req.path.startsWith("/api")) res.set("Cache-Control", "no-store");
  if (
    !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
    (!req.headers.origin || !origins.has(req.headers.origin))
  )
    return res.status(403).json({ error: "Request origin is not allowed." });
  const token = req.cookies.nexora_session;
  if (token) {
    const session = db
      .prepare(
        "SELECT users.* FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.hash=? AND sessions.expires>?",
      )
      .get(hashToken(token), Date.now());
    if (session) req.user = session;
  }
  next();
});
function requireUser(req, res, next) {
  if (!req.user)
    return res.status(401).json({ error: "Please sign in to continue." });
  next();
}
function rateLimit(req, res, next) {
  const key = req.ip + ":" + req.path;
  const now = Date.now(),
    record = failures.get(key);
  if (!record || now > record.reset)
    failures.set(key, { count: 1, reset: now + 15 * 60000 });
  else if (++record.count > 20)
    return res
      .status(429)
      .json({ error: "Too many attempts. Please try again in 15 minutes." });
  next();
}
setInterval(() => {
  for (const [key, record] of failures)
    if (Date.now() > record.reset) failures.delete(key);
  db.prepare("DELETE FROM sessions WHERE expires<?").run(Date.now());
}, 60000).unref();
async function passwordHash(password) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + (await derive(password, salt, 64)).toString("hex");
}
async function passwordMatches(password, encoded) {
  const [salt, saved] = encoded.split(":");
  const candidate = await derive(password, salt, 64);
  return timingSafeEqual(candidate, Buffer.from(saved, "hex"));
}
function session(user, res) {
  const token = randomBytes(32).toString("hex");
  db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
    hashToken(token),
    user.id,
    Date.now() + 7 * 86400000,
  );
  res.cookie("nexora_session", token, cookieOptions);
}
app.get("/api/health", (req, res) =>
  res.json({
    ok: true,
    payment:
      process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") &&
      !!process.env.RAZORPAY_KEY_SECRET
        ? "razorpay-test"
        : "demo",
  }),
);
app.get("/api/catalogue", (req, res) =>
  res.json({
    products,
    inventory: db.prepare("SELECT * FROM inventory").all(),
    demonstration: true,
  }),
);
app.get("/api/auth/me", (req, res) =>
  res.json({ user: req.user ? publicUser(req.user) : null }),
);
app.post("/api/auth/register", rateLimit, async (req, res) => {
  const email = cleanText(req.body.email, 254).toLowerCase(),
    name = cleanText(req.body.name, 80),
    password = req.body.password;
  if (
    !validEmail(email) ||
    !name ||
    typeof password !== "string" ||
    password.length < 10 ||
    password.length > 128
  )
    return res
      .status(400)
      .json({
        error:
          "Enter a name, valid email, and a password of 10–128 characters.",
      });
  if (db.prepare("SELECT id FROM users WHERE email=?").get(email))
    return res
      .status(409)
      .json({ error: "An account with this email already exists." });
  const hash = await passwordHash(password);
  try {
    db.prepare("INSERT INTO users(id,email,name,password) VALUES(?,?,?,?)").run(
      randomBytes(16).toString("hex"),
      email,
      name,
      hash,
    );
  } catch {
    return res
      .status(409)
      .json({ error: "An account with this email already exists." });
  }
  const user = db.prepare("SELECT * FROM users WHERE email=?").get(email);
  session(user, res);
  res.status(201).json({ user: publicUser(user) });
});
app.post("/api/auth/login", rateLimit, async (req, res) => {
  const user = db
    .prepare("SELECT * FROM users WHERE email=?")
    .get(cleanText(req.body.email, 254).toLowerCase());
  const password = req.body.password;
  const dummy = "0".repeat(32) + ":" + "0".repeat(128);
  const matches =
    typeof password === "string" &&
    password.length <= 128 &&
    (await passwordMatches(password, user?.password || dummy));
  if (!user || !matches)
    return res.status(401).json({ error: "Email or password is incorrect." });
  session(user, res);
  res.json({ user: publicUser(user) });
});
app.post("/api/auth/logout", (req, res) => {
  if (req.cookies.nexora_session)
    db.prepare("DELETE FROM sessions WHERE hash=?").run(
      hashToken(req.cookies.nexora_session),
    );
  res.clearCookie("nexora_session", { path: "/" });
  res.json({ ok: true });
});
app.patch("/api/account", requireUser, (req, res) => {
  const name = cleanText(req.body.name, 80);
  if (!name) return res.status(400).json({ error: "Name is required." });
  const addresses = Array.isArray(req.body.addresses)
    ? req.body.addresses
        .slice(0, 8)
        .map((address) => ({
          name: cleanText(address.name, 80),
          street: cleanText(address.street),
          city: cleanText(address.city, 80),
          postal: cleanText(address.postal, 12),
          country: "India",
        }))
    : [];
  db.prepare("UPDATE users SET name=?,addresses=? WHERE id=?").run(
    name,
    JSON.stringify(addresses),
    req.user.id,
  );
  res.json({
    user: publicUser(
      db.prepare("SELECT * FROM users WHERE id=?").get(req.user.id),
    ),
  });
});
app.post("/api/account/password", requireUser, rateLimit, async (req, res) => {
  const { currentPassword, password } = req.body;
  if (
    typeof currentPassword !== "string" ||
    currentPassword.length > 128 ||
    typeof password !== "string" ||
    password.length < 10 ||
    password.length > 128
  )
    return res
      .status(400)
      .json({ error: "Use a new password of 10–128 characters." });
  if (!(await passwordMatches(currentPassword, req.user.password)))
    return res.status(403).json({ error: "Current password is incorrect." });
  db.prepare("UPDATE users SET password=? WHERE id=?").run(
    await passwordHash(password),
    req.user.id,
  );
  db.prepare("DELETE FROM sessions WHERE user_id=?").run(req.user.id);
  session(req.user, res);
  res.json({ ok: true });
});
app.get("/api/preferences", requireUser, (req, res) =>
  res.json({
    data: JSON.parse(
      db
        .prepare("SELECT data FROM preferences WHERE user_id=?")
        .get(req.user.id)?.data || "{}",
    ),
  }),
);
app.put("/api/preferences", requireUser, (req, res) => {
  const ids = (items) =>
    Array.isArray(items)
      ? items.filter((id) => products.some((p) => p.id === id)).slice(0, 100)
      : [];
  const bag = {};
  for (const [key, value] of Object.entries(req.body.bag || {}).slice(0, 100)) {
    const item = resolveCartItem(key);
    if (
      item &&
      Number.isInteger(value?.qty) &&
      value.qty > 0 &&
      value.qty <= 20
    )
      bag[key] = { qty: value.qty };
  }
  const data = {
    bag,
    wishlist: ids(req.body.wishlist),
    recent: ids(req.body.recent),
    choices: validChoices(req.body.choices || {}),
  };
  db.prepare(
    "INSERT INTO preferences VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data",
  ).run(req.user.id, JSON.stringify(data));
  res.json({ ok: true });
});
function validChoices(input) {
  return Object.fromEntries(
    componentGroups.flatMap((group) =>
      group.options.some((p) => p.id === input[group.id])
        ? [[group.id, input[group.id]]]
        : [],
    ),
  );
}
app.get("/api/builds", requireUser, (req, res) =>
  res.json({
    builds: db
      .prepare(
        "SELECT id,name,choices,created FROM builds WHERE user_id=? ORDER BY created DESC",
      )
      .all(req.user.id)
      .map((row) => ({ ...row, choices: JSON.parse(row.choices) })),
  }),
);
app.post("/api/builds", requireUser, (req, res) => {
  const name = cleanText(req.body.name, 80),
    choices = validChoices(req.body.choices || {});
  if (!name || !Object.keys(choices).length)
    return res
      .status(400)
      .json({ error: "Name your build and choose at least one component." });
  const id = randomBytes(16).toString("hex"),
    created = new Date().toISOString();
  db.prepare("INSERT INTO builds VALUES(?,?,?,?,?)").run(
    id,
    req.user.id,
    name,
    JSON.stringify(choices),
    created,
  );
  res.status(201).json({ build: { id, name, choices, created } });
});
app.delete("/api/builds/:id", requireUser, (req, res) => {
  db.prepare("DELETE FROM builds WHERE id=? AND user_id=?").run(
    req.params.id,
    req.user.id,
  );
  res.json({ ok: true });
});
app.post("/api/newsletter", rateLimit, (req, res) => {
  const email = cleanText(req.body.email, 254).toLowerCase();
  if (!validEmail(email))
    return res.status(400).json({ error: "Enter a valid email address." });
  const result = db
    .prepare("INSERT OR IGNORE INTO subscriptions VALUES(?,?)")
    .run(email, new Date().toISOString());
  res.json({ subscribed: true, duplicate: result.changes === 0 });
});
app.delete("/api/newsletter", rateLimit, (req, res) => {
  const email = cleanText(req.body.email, 254).toLowerCase();
  db.prepare("DELETE FROM subscriptions WHERE email=?").run(email);
  res.json({ ok: true });
});
app.post("/api/contact", rateLimit, (req, res) => {
  const name = cleanText(req.body.name, 80),
    email = cleanText(req.body.email, 254),
    message = cleanText(req.body.message, 3000);
  if (!name || !validEmail(email) || message.length < 10)
    return res
      .status(400)
      .json({
        error:
          "Enter your name, a valid email, and at least 10 characters of message.",
      });
  db.prepare("INSERT INTO contacts VALUES(?,?,?,?,?)").run(
    randomBytes(16).toString("hex"),
    name,
    email,
    message,
    new Date().toISOString(),
  );
  res.status(201).json({ ok: true });
});
function resolveCartItem(key) {
  const [id, variant = "base"] = key.split(":");
  return (
    resolveVariant(id, variant) ||
    allProducts.find((p) => p.group && p.id === key)
  );
}
function pricedCart(input) {
  if (!Array.isArray(input) || !input.length || input.length > 100)
    throw new Error("Choose at least one item.");
  const seen = new Set();
  return input.map((row) => {
    const key = cleanText(row.key, 60),
      item = resolveCartItem(key),
      qty = Number(row.qty);
    if (
      !item ||
      seen.has(key) ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > 20 ||
      !item.available
    )
      throw new Error("An item or quantity is invalid.");
    seen.add(key);
    if (
      (db.prepare("SELECT stock FROM inventory WHERE sku=?").get(key)?.stock ||
        0) < qty
    )
      throw new Error(item.name + " has insufficient stock.");
    return { ...item, key, qty };
  });
}
function validateOrder(req) {
  const shipping = req.body.shipping || {};
  const cleaned = Object.fromEntries(
    ["name", "email", "address", "city", "postal", "country"].map((k) => [
      k,
      cleanText(shipping[k]),
    ]),
  );
  if (
    !cleaned.name ||
    !validEmail(cleaned.email) ||
    !cleaned.address ||
    !cleaned.city ||
    !/^\d{6}$/.test(cleaned.postal) ||
    cleaned.country !== "India"
  )
    throw new Error(
      "Complete your Indian delivery address with a 6-digit PIN code.",
    );
  const cart = pricedCart(req.body.items),
    code = cleanText(req.body.code, 30).toUpperCase();
  const hasOrdered = !!db
    .prepare("SELECT id FROM orders WHERE user_id=?")
    .get(req.user.id);
  const totals = cartTotals(cart, code, {
    hasOrdered,
    express: req.body.delivery === "express",
  });
  if (code && !totals.discount)
    throw new Error("This offer is expired, not eligible, or already used.");
  return {
    cart,
    code,
    shipping: cleaned,
    delivery: req.body.delivery === "express" ? "express" : "standard",
    ...totals,
  };
}
function saveOrder(user, key, data, payment = "demo") {
  const previous = db
    .prepare("SELECT data FROM orders WHERE user_id=? AND request_key=?")
    .get(user, key);
  if (previous) return JSON.parse(previous.data);
  db.exec("BEGIN IMMEDIATE");
  try {
    for (const item of data.cart) {
      const result = db
        .prepare("UPDATE inventory SET stock=stock-? WHERE sku=? AND stock>=?")
        .run(item.qty, item.key, item.qty);
      if (!result.changes)
        throw new Error(item.name + " has insufficient stock.");
    }
    const order = {
      id: "NX-" + randomBytes(5).toString("hex").toUpperCase(),
      date: new Date().toISOString(),
      items: data.cart,
      total: data.total,
      subtotal: data.subtotal,
      discount: data.discount,
      deliveryFee: data.delivery,
      shipping: data.shipping,
      status: payment === "demo" ? "demo-unpaid" : "sandbox-paid",
      payment,
      code: data.code,
    };
    db.prepare("INSERT INTO orders VALUES(?,?,?,?)").run(
      order.id,
      user,
      key,
      JSON.stringify(order),
    );
    db.exec("COMMIT");
    return order;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
app.get("/api/orders", requireUser, (req, res) =>
  res.json({
    orders: db
      .prepare("SELECT data FROM orders WHERE user_id=? ORDER BY rowid DESC")
      .all(req.user.id)
      .map((row) => JSON.parse(row.data)),
  }),
);
app.get("/api/orders/:id", requireUser, (req, res) => {
  const row = db
    .prepare("SELECT data FROM orders WHERE id=? AND user_id=?")
    .get(req.params.id, req.user.id);
  if (!row) return res.status(404).json({ error: "Order not found." });
  res.json({ order: JSON.parse(row.data) });
});
app.post("/api/orders", requireUser, (req, res) => {
  const key = cleanText(req.headers["idempotency-key"], 100);
  if (!key)
    return res.status(400).json({ error: "Order request key is required." });
  const previous = db
    .prepare("SELECT data FROM orders WHERE user_id=? AND request_key=?")
    .get(req.user.id, key);
  if (previous) return res.json({ order: JSON.parse(previous.data) });
  if (req.body.payment !== "demo")
    return res
      .status(400)
      .json({ error: "Use the verified sandbox payment flow." });
  try {
    res
      .status(201)
      .json({ order: saveOrder(req.user.id, key, validateOrder(req), "demo") });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
// Sandbox payments are disabled unless actual test credentials are configured.
const razorpay = () =>
  process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") &&
  process.env.RAZORPAY_KEY_SECRET;
async function gateway(url, options = {}) {
  const response = await fetch("https://api.razorpay.com/v1/" + url, {
    ...options,
    headers: {
      Authorization:
        "Basic " +
        Buffer.from(
          process.env.RAZORPAY_KEY_ID + ":" + process.env.RAZORPAY_KEY_SECRET,
        ).toString("base64"),
      "Content-Type": "application/json",
    },
  });
  const result = await response.json();
  if (!response.ok)
    throw new Error(
      result.error?.description ||
        "Sandbox gateway could not process the request.",
    );
  return result;
}
app.post("/api/payments/create", requireUser, async (req, res) => {
  if (!razorpay())
    return res
      .status(503)
      .json({
        error:
          "Sandbox payment is not configured. You can place an explicit unpaid demo order.",
      });
  try {
    const data = validateOrder(req),
      id = randomBytes(16).toString("hex");
    const result = await gateway("orders", {
      method: "POST",
      body: JSON.stringify({
        amount: Math.round(data.total * 100),
        currency: "INR",
        receipt: id,
        notes: { user: req.user.id },
        payment_capture: 1,
      }),
    });
    db.prepare("INSERT INTO payment_attempts VALUES(?,?,?,?,?,?)").run(
      id,
      req.user.id,
      result.id,
      JSON.stringify(data),
      "created",
      Date.now(),
    );
    res.json({
      key: process.env.RAZORPAY_KEY_ID,
      orderId: result.id,
      amount: result.amount,
      currency: "INR",
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
app.post("/api/payments/verify", requireUser, async (req, res) => {
  if (!razorpay())
    return res
      .status(503)
      .json({ error: "Sandbox payment is not configured." });
  const { orderId, paymentId, signature } = req.body;
  const attempt = db
    .prepare("SELECT * FROM payment_attempts WHERE gateway_id=? AND user_id=?")
    .get(cleanText(orderId, 100), req.user.id);
  if (!attempt)
    return res.status(404).json({ error: "Payment attempt not found." });
  const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(orderId + "|" + paymentId)
    .digest("hex");
  if (
    typeof signature !== "string" ||
    signature.length !== expected.length ||
    !timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  )
    return res.status(400).json({ error: "Payment signature is invalid." });
  try {
    const payment = await gateway("payments/" + encodeURIComponent(paymentId));
    const data = JSON.parse(attempt.data);
    if (
      payment.order_id !== orderId ||
      payment.status !== "captured" ||
      payment.amount !== Math.round(data.total * 100) ||
      payment.currency !== "INR"
    )
      throw new Error("Sandbox payment has not been captured for this order.");
    let order;
    try {
      order = saveOrder(
        req.user.id,
        "payment:" + orderId,
        data,
        "razorpay-test",
      );
    } catch (error) {
      // If stock changed while the sandbox dialog was open, refund the captured test payment.
      if (
        !db
          .prepare("SELECT id FROM orders WHERE user_id=? AND request_key=?")
          .get(req.user.id, "payment:" + orderId)
      ) {
        await gateway("payments/" + encodeURIComponent(paymentId) + "/refund", {
          method: "POST",
          body: JSON.stringify({ amount: payment.amount }),
        });
        db.prepare("UPDATE payment_attempts SET state=? WHERE id=?").run(
          "refunded",
          attempt.id,
        );
      }
      throw error;
    }
    db.prepare("UPDATE payment_attempts SET state=? WHERE id=?").run(
      "completed",
      attempt.id,
    );
    res.json({ order });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
app.use("/api", (req, res) =>
  res.status(404).json({ error: "API route not found." }),
);
app.use(express.static(path.resolve("dist")));
app.get("/{*path}", (req, res) =>
  res.sendFile(path.resolve("dist/index.html")),
);
app.use((error, req, res, next) => {
  console.error(error.message);
  res
    .status(500)
    .json({ error: "The server could not complete this request." });
});
app.listen(port, "127.0.0.1", () =>
  console.log("NEXORA API running at http://127.0.0.1:" + port),
);
