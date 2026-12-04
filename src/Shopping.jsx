import React, { useEffect, useState } from "react";
import { Link, Navigate, useParams, useNavigate } from "react-router-dom";
import {
  Heart,
  Check,
  ShieldCheck,
  GitCompareArrows,
  Trash2,
  CreditCard,
  ShoppingBag,
  X,
} from "lucide-react";
import {
  allProducts,
  resolveVariant,
  products,
  money,
  aisles,
  cartTotals,
  offers,
} from "./data";
import { useStore } from "./Store";
import { api } from "./api";
import {
  PageTitle,
  ProductRail,
  Rating,
  Empty,
  Quantity,
  Dialog,
} from "./components";
export function ProductDetail() {
  const { id } = useParams();
  const store = useStore();
  const [variant, setVariant] = useState("base"),
    [photo, setPhoto] = useState(0),
    [zoom, setZoom] = useState(false),
    [qty, setQty] = useState(1);
  const base = products.find((item) => item.id === id);
  const resolved = resolveVariant(id, variant);
  const product = resolved
    ? {
        ...resolved,
        available:
          resolved.available &&
          (store.inventory[id + ":" + variant] ?? resolved.stock) > 0,
      }
    : null;
  useEffect(() => {
    if (product)
      store.setRecent((previous) =>
        [id, ...previous.filter((value) => value !== id)].slice(0, 8),
      );
  }, [id]);
  if (!product)
    return (
      <div className="page-shell">
        <Empty title="This product is unavailable.">
          Find your next favourite in the catalogue.
        </Empty>
      </div>
    );
  const wished = store.wishlist.includes(id);
  const compared = store.compare.includes(id);
  return (
    <div className="page-shell">
      <div className="breadcrumbs">
        <Link to="/shop">Products</Link>
        <span>/</span>
        <Link to={"/shop?category=" + aisles[product.aisle]}>
          {aisles[product.aisle]}
        </Link>
        <span>/</span>
        {product.name}
      </div>
      <section className="product-detail surface-panel product-detail-panel">
        <div>
          <button
            className="detail-photo"
            aria-label="Zoom product photo"
            onClick={() => setZoom(true)}
          >
            <img
              src={base.gallery[photo] || product.image}
              alt={product.name}
            />
            <span>Click to zoom</span>
          </button>
          <div className="gallery-thumbnails">
            {base.gallery.map((img, i) => (
              <button
                key={i}
                aria-label={"Product photo " + (i + 1)}
                onClick={() => setPhoto(i)}
              >
                <img src={img} alt="" />
              </button>
            ))}
          </div>
        </div>
        <div className="detail-info">
          <span className="eyebrow">
            {product.brand} / {aisles[product.aisle]}
          </span>
          <h1>{product.name}</h1>
          <Rating product={product} />
          <p className="detail-description">{product.description}</p>
          <div className="price-row">
            <strong>{money(product.price)}</strong>
            <del>{money(product.original)}</del>
            <span className="saving">
              Save {money(product.original - product.price)}
            </span>
          </div>
          <div className="detail-spec">
            <label>
              Configuration
              <select
                aria-label="Product configuration"
                value={variant}
                onChange={(e) => {
                  setVariant(e.target.value);
                  setPhoto(0);
                }}
              >
                {base.variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label} · {money(v.price)}
                  </option>
                ))}
              </select>
            </label>
            <b>{product.spec}</b>
            <label>
              Quantity
              <input
                aria-label="Product quantity"
                type="number"
                min="1"
                max="20"
                value={qty}
                onChange={(e) =>
                  setQty(
                    Math.max(
                      1,
                      Math.min(20, Math.floor(Number(e.target.value)) || 1),
                    ),
                  )
                }
              />
            </label>
          </div>
          <p
            className={
              "availability " + (!product.available ? "unavailable" : "")
            }
          >
            <span />
            {product.available
              ? "In stock in the preview catalogue"
              : "Currently out of stock"}
          </p>
          <div className="button-row">
            <button
              className="button btn-primary primary grow"
              disabled={!product.available}
              onClick={() => store.add([product], qty)}
            >
              <ShoppingBag size={17} />
              Add to bag
            </button>
            <button
              className={"button secondary " + (wished ? "selected" : "")}
              aria-label="Toggle wishlist"
              aria-pressed={wished}
              onClick={() => store.toggleWishlist(id)}
            >
              <Heart size={19} fill={wished ? "currentColor" : "none"} />
            </button>
          </div>
          <Link
            className="button btn-secondary secondary full"
            to={product.available ? "/checkout" : "#"}
            aria-disabled={!product.available}
            onClick={(event) => {
              if (!product.available) {
                event.preventDefault();
                return;
              }
              store.add([product], qty);
              store.setDrawer(false);
            }}
          >
            Buy now
          </Link>
          <button
            className="text-link detail-compare"
            onClick={() => store.toggleCompare(id)}
          >
            <GitCompareArrows size={16} />
            {compared ? "Remove from comparison" : "Add to comparison"}
          </button>
          <div className="detail-note">
            <ShieldCheck size={18} />
            <p>
              Explore the details before you decide. Prices, discounts and
              ratings in this preview are illustrative.
            </p>
          </div>
        </div>
      </section>
      {zoom && (
        <Dialog title={product.name} onClose={() => setZoom(false)}>
          <img
            className="zoom-photo"
            src={base.gallery[photo] || product.image}
            alt={product.name}
          />
        </Dialog>
      )}
      <section className="specifications">
        <h2>A closer look.</h2>
        <dl>
          <div>
            <dt>Brand</dt>
            <dd>{product.brand}</dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>{aisles[product.aisle]}</dd>
          </div>
          <div>
            <dt>Configuration</dt>
            <dd>{product.spec}</dd>
          </div>
          <div>
            <dt>Availability</dt>
            <dd>{product.available ? "In stock" : "Out of stock"}</dd>
          </div>
          <div>
            <dt>Warranty</dt>
            <dd>{product.warranty}</dd>
          </div>
          <div>
            <dt>Delivery</dt>
            <dd>
              Development storefront. No physical dispatch.{" "}
              <Link to="/shipping">Delivery & replacement terms</Link>
            </dd>
          </div>
        </dl>
      </section>
      <section className="product-review-summary">
        <div>
          <span className="eyebrow">Customer perspective</span>
          <h2>A closer listen.</h2>
          <Rating product={product} />
        </div>
        <p>
          The rating and review count above are demonstration values used to
          preview the shopping experience. Verified purchaser reviews will
          appear here when the store launches.
        </p>
      </section>
      <ProductRail
        title="A good match."
        eyebrow="You might also like"
        items={products.filter(
          (item) =>
            item.id !== id &&
            (item.aisle === product.aisle || item.aisle === 5),
        )}
      />
      {store.recent.filter((value) => value !== id).length > 0 && (
        <ProductRail
          title="Worth another look."
          eyebrow="Recently viewed"
          items={store.recent
            .filter((value) => value !== id)
            .map((value) => products.find((item) => item.id === value))
            .filter(Boolean)}
        />
      )}
    </div>
  );
}
export function Comparison() {
  const store = useStore();
  const selected = store.compare
    .map((id) => allProducts.find((product) => product.id === id))
    .filter(Boolean);
  return (
    <div className="page-shell">
      <PageTitle eyebrow="Side by side" title="See the difference.">
        Compare up to four products in the same category and find what fits.
      </PageTitle>
      {selected.length ? (
        <div className="comparison-scroll">
          <table className="comparison">
            <thead>
              <tr>
                <th>Compare products</th>
                {selected.map((product) => (
                  <th key={product.id}>
                    <button
                      className="icon-button"
                      aria-label={"Remove " + product.name}
                      onClick={() => store.toggleCompare(product.id)}
                    >
                      <X size={17} />
                    </button>
                    <img src={product.image} alt={product.name} />
                    <Link
                      to={
                        (product.group ? "/component/" : "/product/") +
                        product.id
                      }
                    >
                      {product.name}
                    </Link>
                    <Link
                      className="replace-comparison"
                      to={
                        product.group
                          ? "/builder?component=" + product.group
                          : "/shop?category=" + aisles[product.aisle]
                      }
                      onClick={() => store.toggleCompare(product.id)}
                    >
                      Replace product
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(selected[0]?.group
                ? [
                    ["Manufacturer", "brand"],
                    ["Specifications", "spec"],
                    ["Price", "price"],
                    ["Estimated power (W)", "watts"],
                    ["Socket", "socket"],
                    ["Memory generation", "memory"],
                    ["Capacity (GB)", "capacityGB"],
                    ["Power capacity (W)", "capacity"],
                    ["Warranty", "warranty"],
                    ["Availability", "available"],
                  ]
                : [
                    ["Brand", "brand"],
                    ["Category", "aisle"],
                    ["Configuration", "spec"],
                    ["Price", "price"],
                    ["Rating", "rating"],
                    ["Warranty", "warranty"],
                    ["Availability", "available"],
                  ]
              )
                .filter(([, key]) =>
                  selected.some((product) => product[key] != null),
                )
                .map(([label, key]) => (
                  <tr key={key}>
                    <th>{label}</th>
                    {selected.map((product) => (
                      <td
                        className={
                          new Set(selected.map((p) => String(p[key]))).size > 1
                            ? "spec-difference"
                            : ""
                        }
                        key={product.id}
                      >
                        {key === "aisle"
                          ? aisles[product.aisle]
                          : key === "price"
                            ? money(product.price)
                            : key === "available"
                              ? product.available
                                ? "In stock"
                                : "Out of stock"
                              : (product[key] ?? "Not specified")}
                      </td>
                    ))}
                  </tr>
                ))}
              <tr>
                <th>Your choice</th>
                {selected.map((product) => (
                  <td key={product.id}>
                    <button
                      className="button btn-primary primary"
                      disabled={!product.available}
                      onClick={() => store.add([product])}
                    >
                      Add to bag
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <Empty title="Make a considered choice.">
          Use the comparison button on product cards to add up to four products.
        </Empty>
      )}
    </div>
  );
}
export function OrderSummary({ checkout = false }) {
  const store = useStore();
  const [input, setInput] = useState(store.code);
  const [message, setMessage] = useState("");
  const totals = store.totals;
  return (
    <aside className="order-summary surface-panel">
      <h2>Order summary</h2>
      {checkout &&
        store.cart.map((item) => (
          <div className="checkout-item" key={item.key}>
            <span>
              {item.name}
              <small>Qty {item.qty}</small>
            </span>
            <b>{money(item.price * item.qty)}</b>
          </div>
        ))}
      <form
        className="promo-form"
        onSubmit={(event) => {
          event.preventDefault();
          const code = input.trim().toUpperCase();
          if (code && !offers.some((offer) => offer.code === code)) {
            setMessage("That code was not found.");
            return;
          }
          store.setCode(code);
          setMessage(
            !code
              ? "Code removed."
              : cartTotals(store.cart, code, {
                    hasOrdered: store.orders.length > 0,
                  }).discount
                ? "Offer applied."
                : "This offer does not apply to these items.",
          );
        }}
      >
        <label htmlFor="offer-code">Have an offer code?</label>
        <div>
          <input
            id="offer-code"
            placeholder="Enter code"
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
          <button type="submit">Apply</button>
        </div>
        <small role="status">{message}</small>
      </form>
      <dl className="totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{money(totals.subtotal)}</dd>
        </div>
        {!!totals.discount && (
          <div className="discount">
            <dt>{store.code}</dt>
            <dd>−{money(totals.discount)}</dd>
          </div>
        )}
        <div>
          <dt>Delivery</dt>
          <dd>{totals.delivery ? money(totals.delivery) : "Free"}</dd>
        </div>
        <div className="grand-total">
          <dt>Total</dt>
          <dd>{money(totals.total)}</dd>
        </div>
      </dl>
      {!checkout && (
        <Link className="button btn-primary primary full" to="/checkout">
          Continue to checkout
        </Link>
      )}
      <p className="summary-disclaimer">
        <ShieldCheck size={15} />
        Preview checkout. No payment collected.
      </p>
    </aside>
  );
}
export function Cart() {
  const store = useStore();
  return (
    <div className="page-shell">
      <PageTitle eyebrow="Make it yours" title="Your shopping bag.">
        {store.cart.reduce((sum, item) => sum + item.qty, 0)} selected items. A
        little closer to your next upgrade.
      </PageTitle>
      {store.cart.length ? (
        <div className="cart-layout">
          <div className="cart-items">
            {store.cart.map((item) => (
              <article className="cart-item" key={item.key}>
                <img src={item.image} alt={item.name} />
                <div>
                  <small>{item.brand || "PC component"}</small>
                  <Link to={item.group ? "/builder" : "/product/" + item.id}>
                    <h3>{item.name}</h3>
                  </Link>
                  <p>{item.spec}</p>
                  <Quantity id={item.key} qty={item.qty} />
                  {!item.group && (
                    <button
                      className="text-link move-wishlist"
                      onClick={() => {
                        if (!store.wishlist.includes(item.id))
                          store.toggleWishlist(item.id);
                        store.quantity(item.key, -item.qty);
                      }}
                    >
                      Move to wishlist
                    </button>
                  )}
                </div>
                <div>
                  <b>{money(item.price * item.qty)}</b>
                  <button
                    className="icon-button"
                    aria-label={"Remove " + item.name}
                    onClick={() => store.quantity(item.key, -item.qty)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            ))}
            <Link className="text-link" to="/shop">
              Continue exploring
            </Link>
          </div>
          <OrderSummary />
        </div>
      ) : (
        <Empty title="Good things belong here.">
          Explore the collection and add something you love.
        </Empty>
      )}
    </div>
  );
}
export function Checkout() {
  const store = useStore(),
    navigate = useNavigate(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    requestKey = React.useRef(crypto.randomUUID()),
    completing = React.useRef(false);
  if (store.authLoading)
    return (
      <div className="page-shell">
        <p>Loading checkout?</p>
      </div>
    );
  if (!store.profile) return <Navigate to="/login?next=/checkout" replace />;
  if (!store.cart.length && !completing.current)
    return <Navigate to="/cart" replace />;
  async function finish(order) {
    completing.current = true;
    store.setOrders((previous) => [
      order,
      ...previous.filter((o) => o.id !== order.id),
    ]);
    store.setBag({});
    store.setCode("");
    store.setDrawer(false);
    navigate("/order/" + order.id);
    store.refreshInventory().catch(() => {});
  }
  return (
    <div className="page-shell">
      <PageTitle
        eyebrow="Your next device"
        title={
          <>
            The final <em>details.</em>
          </>
        }
      >
        Secure account checkout. Demo inventory, no physical dispatch.
      </PageTitle>
      <div className="cart-layout checkout-layout">
        <form
          className="checkout-form surface-panel"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            setBusy(true);
            setError("");
            const shipping = Object.fromEntries(new FormData(e.currentTarget)),
              body = {
                shipping,
                items: store.cart.map((p) => ({ key: p.key, qty: p.qty })),
                code: store.code,
                delivery: store.delivery,
                payment: "demo",
              };
            try {
              if (shipping.payment === "razorpay") {
                const payment = await api("/payments/create", {
                  method: "POST",
                  body,
                });
                if (!window.Razorpay)
                  await new Promise((resolve, reject) => {
                    const s = document.createElement("script");
                    s.src = "https://checkout.razorpay.com/v1/checkout.js";
                    s.onload = resolve;
                    s.onerror = reject;
                    document.body.append(s);
                  });
                const popup = new window.Razorpay({
                  key: payment.key,
                  amount: payment.amount,
                  currency: "INR",
                  order_id: payment.orderId,
                  name: "NEXORA ? Test mode",
                  handler: async (result) => {
                    try {
                      const response = await api("/payments/verify", {
                        method: "POST",
                        body: {
                          orderId: result.razorpay_order_id,
                          paymentId: result.razorpay_payment_id,
                          signature: result.razorpay_signature,
                        },
                      });
                      await finish(response.order);
                    } catch (e) {
                      setError(e.message);
                    } finally {
                      setBusy(false);
                    }
                  },
                  modal: { ondismiss: () => setBusy(false) },
                });
                popup.open();
              } else {
                const result = await api("/orders", {
                  method: "POST",
                  headers: { "Idempotency-Key": requestKey.current },
                  body,
                });
                await finish(result.order);
              }
            } catch (e) {
              setError(e.message);
              setBusy(false);
            }
          }}
        >
          <h2>Contact & shipping</h2>
          <label>
            Full name
            <input name="name" required defaultValue={store.profile.name} />
          </label>
          <label>
            Email address
            <input
              name="email"
              type="email"
              required
              defaultValue={store.profile.email}
            />
          </label>
          {store.profile.addresses?.length > 0 && (
            <select
              aria-label="Saved address"
              onChange={(e) => {
                const a = store.profile.addresses[Number(e.target.value)];
                if (a) {
                  const form = e.target.form;
                  form.elements.address.value = a.street;
                  form.elements.city.value = a.city;
                  form.elements.postal.value = a.postal;
                }
              }}
            >
              <option value="">Choose saved address</option>
              {store.profile.addresses.map((a, i) => (
                <option value={i} key={i}>
                  {a.street}, {a.city}
                </option>
              ))}
            </select>
          )}
          <label>
            Street address
            <input name="address" required autoComplete="street-address" />
          </label>
          <div className="form-grid">
            <label>
              City
              <input name="city" required />
            </label>
            <label>
              PIN code
              <input
                name="postal"
                required
                pattern="[0-9]{6}"
                title="6-digit Indian PIN code"
              />
            </label>
          </div>
          <label>
            Country
            <select name="country">
              <option>India</option>
            </select>
          </label>
          <h2>Delivery method</h2>
          <label>
            <select
              value={store.delivery}
              onChange={(e) => store.setDelivery(e.target.value)}
            >
              <option value="standard">Standard · Free (demo)</option>
              <option value="express">
                Express · Free above ₹5,000, otherwise ₹199 (demo)
              </option>
            </select>
          </label>
          <h2>Payment</h2>
          <label>
            <select name="payment">
              <option value="demo">
                Unpaid demonstration order · No payment collected
              </option>
              {store.paymentMode === "razorpay-test" && (
                <option value="razorpay">Razorpay test checkout</option>
              )}
            </select>
          </label>
          <p>
            Live payments are disabled. Test checkout is available only when
            test gateway credentials are configured.
          </p>
          <p role="alert" className="form-error">
            {error}
          </p>
          <button className="button btn-primary primary full" disabled={busy}>
            {busy ? "Processing…" : "Place order"}
          </button>
        </form>
        <OrderSummary checkout />
      </div>
    </div>
  );
}
export function Offers() {
  const store = useStore();
  return (
    <div className="page-shell">
      <PageTitle
        eyebrow="Good finds. Better prices."
        title="More possibility. Less spend."
      >
        A few reasons to bring that next upgrade a little closer.
      </PageTitle>
      <div className="offers-grid">
        {offers.map((offer, index) => (
          <article className={"offer-card offer-" + index} key={offer.code}>
            <span className="eyebrow">
              {
                [
                  "The welcome offer",
                  "Your listening room",
                  "For your next build",
                ][index]
              }
            </span>
            <h2>{offer.label}</h2>
            <p>{offer.desc}</p>
            <p className="offer-conditions">
              Minimum order {money(offer.min || 0)}.
              {offer.first ? " First order per account only." : ""}
              {offer.aisle != null ? " Applies to headphones only." : ""}
              {offer.parts ? " Applies to PC components only." : ""}
              {offer.expires
                ? " Expires " + new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(offer.expires)) + " IST."
                : " No scheduled expiry; subject to availability."}
            </p>
            <div>
              <code>{offer.code}</code>
              <button
                className="button btn-secondary secondary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(offer.code);
                    store.notify("Code copied.");
                  } catch {
                    store.notify("Use code " + offer.code + " in your bag.");
                  }
                }}
              >
                Copy code
              </button>
            </div>
            <Link
              className="text-link"
              to={
                index === 2
                  ? "/builder"
                  : index === 1
                    ? "/shop?category=Headphones"
                    : "/shop"
              }
            >
              Explore the offer
            </Link>
          </article>
        ))}
      </div>
      <p className="muted">
        One code per order. Discounts are applied to eligible items in your bag.
        Preview offers are illustrative.
      </p>
    </div>
  );
}
