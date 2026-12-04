import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { compatibility } from "../src/data.js";

test("accounts, order authority, idempotency, isolation, subscriptions and hardware validation", async () => {
  const directory = mkdtempSync(path.join(tmpdir(), "nexora-test-"));
  const port = 39137;
  const origin = "http://127.0.0.1:5173";
  const server = spawn(process.execPath, ["server/index.js"], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      PORT: String(port),
      DATABASE_PATH: path.join(directory, "test.sqlite"),
      APP_ORIGIN: origin,
    },
    stdio: "pipe",
  });
  let logs = "";
  server.stdout.on("data", (chunk) => {
    logs += chunk;
  });
  server.stderr.on("data", (chunk) => {
    logs += chunk;
  });
  let cookie = "";
  async function request(route, method = "GET", body, headers = {}) {
    const response = await fetch("http://127.0.0.1:" + port + "/api" + route, {
      method,
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
        Cookie: cookie,
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (response.headers.get("set-cookie"))
      cookie = response.headers.get("set-cookie").split(";")[0];
    return { status: response.status, data: await response.json(), response };
  }
  try {
    for (
      let attempt = 0;
      attempt < 60 && !logs.includes("API running");
      attempt++
    )
      await delay(100);
    assert.match(logs, /API running/);
    assert.equal((await request("/orders")).status, 401);
    const registration = await request("/auth/register", "POST", {
      name: "API Test",
      email: "api@example.com",
      password: "LongTestPassword123!",
    });
    assert.equal(registration.status, 201);
    assert.match(registration.response.headers.get("set-cookie"), /HttpOnly/);
    assert.match(
      registration.response.headers.get("set-cookie"),
      /SameSite=Strict/,
    );
    assert.equal(registration.data.user.password, undefined);
    const firstCookie = cookie;
    const body = {
      items: [{ key: "p0:base", qty: 1 }],
      code: "NEXORA10",
      payment: "demo",
      shipping: {
        name: "API Test",
        email: "api@example.com",
        address: "12 Example Street",
        city: "Chennai",
        postal: "600001",
        country: "India",
      },
    };
    const created = await request("/orders", "POST", body, {
      "Idempotency-Key": "test-order-1",
    });
    assert.equal(created.status, 201, JSON.stringify(created.data));
    assert.equal(created.data.order.status, "demo-unpaid");
    assert(created.data.order.discount > 0);
    const retry = await request("/orders", "POST", body, {
      "Idempotency-Key": "test-order-1",
    });
    assert.equal(retry.data.order.id, created.data.order.id);
    assert.equal((await request("/orders")).data.orders.length, 1);
    assert.equal(
      (
        await request("/orders", "POST", body, {
          "Idempotency-Key": "test-order-2",
        })
      ).status,
      400,
    );
    assert.equal(
      (
        await request(
          "/orders",
          "POST",
          { ...body, code: "", items: [{ key: "p0:base", qty: 100000 }] },
          { "Idempotency-Key": "invalid" },
        )
      ).status,
      400,
    );
    const stock = (await request("/catalogue")).data.inventory.find(
      (row) => row.sku === "p0:base",
    ).stock;
    assert.equal(stock, 11);
    const sameRequest = { ...body, code: "", items: [{ key: "p1:base", qty: 1 }] };
    const repeated = await Promise.all([
      request("/orders", "POST", sameRequest, { "Idempotency-Key": "concurrent-repeat" }),
      request("/orders", "POST", sameRequest, { "Idempotency-Key": "concurrent-repeat" }),
    ]);
    assert.equal(repeated[0].data.order.id, repeated[1].data.order.id);
    const competing = await Promise.all([
      request("/orders", "POST", { ...sameRequest, items: [{ key: "p2:base", qty: 8 }] }, { "Idempotency-Key": "stock-race-1" }),
      request("/orders", "POST", { ...sameRequest, items: [{ key: "p2:base", qty: 8 }] }, { "Idempotency-Key": "stock-race-2" }),
    ]);
    assert.deepEqual(competing.map(result => result.status).sort(), [201, 400]);
    const remaining = (await request("/catalogue")).data.inventory.find(row => row.sku === "p2:base").stock;
    assert.equal(remaining, 4);
    await request("/builds", "POST", {
      name: "Test build",
      choices: { cpu: "c0-0", fake: "nonsense" },
    });
    assert.equal((await request("/builds")).data.builds.length, 1);
    assert.equal(
      (
        await request("/newsletter", "POST", {
          email: "newsletter@example.com",
        })
      ).data.duplicate,
      false,
    );
    assert.equal(
      (
        await request("/newsletter", "POST", {
          email: "newsletter@example.com",
        })
      ).data.duplicate,
      true,
    );
    await request("/preferences", "PUT", { bag: { "p1:base": { qty: 2 } }, wishlist: ["p1"], choices: { cpu: "c0-0" } });
    assert.equal((await request("/preferences")).data.data.bag["p1:base"].qty, 2);
    await request("/auth/logout", "POST", {});
    assert.equal(
      (await request("/orders", "GET", undefined, { Cookie: firstCookie }))
        .status,
      401,
    );
    await request("/auth/register", "POST", {
      name: "Other User",
      email: "other@example.com",
      password: "AnotherPassword123!",
    });
    assert.equal(
      (await request("/orders/" + created.data.order.id)).status,
      404,
    );
    assert.equal((await request("/builds")).data.builds.length, 0);
    assert.deepEqual((await request("/preferences")).data.data, {});
    assert.equal(
      (await request("/auth/me", "GET")).data.user.name,
      "Other User",
    );
    const denied = await request(
      "/account",
      "PATCH",
      { name: "Injected" },
      { Origin: "https://example.invalid" },
    );
    assert.equal(denied.status, 403);
    const result = compatibility({
      cpu: "c0-0",
      motherboard: "c1-0",
      ram: "c3-0",
      gpu: "c2-0",
      psu: "c7-0",
      case: "c6-0",
    });
    assert.equal(result.issues.length, 0);
    assert(result.unknown.some((message) => message.includes("BIOS")));
    assert(result.unknown.some((message) => message.includes("GPU")));
    assert(result.recommended >= 550);
  } finally {
    server.kill();
    await new Promise((resolve) => server.once("exit", resolve));
    rmSync(directory, { recursive: true, force: true });
  }
});
