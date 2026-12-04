import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight as ArrowUpRight, ChevronUp as ArrowUp, Plus, X, Trash2 } from "lucide-react";
import { useStore } from "./Store";
import { api } from "./api";
import { aisles, products, money, getBuild } from "./data";
import { PageTitle, ProductRail, Dialog, Quantity } from "./components";
export function NewFooter() {
  const [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false),
    [email, setEmail] = useState("");
  return (
    <footer className="nexora-footer">
      <div className="page-shell">
        <section className="nexora-newsletter">
          <div>
            <span className="eyebrow">The drop</span>
            <h2>
              One email a week.
              <br />
              <em>Only when it’s worth it.</em>
            </h2>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                const d = await api("/newsletter", {
                  method: "POST",
                  body: { email },
                });
                setStatus(
                  d.duplicate
                    ? "You’re already on the list."
                    : "You’re on the list. Subscription saved.",
                );
              } catch (e) {
                setStatus(e.message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <div>
              <input
                type="email"
                placeholder="you@domain.com"
                aria-label="Newsletter email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button disabled={busy} aria-label="Subscribe to newsletter">
                <ArrowUpRight size={18} />
              </button>
            </div>
            <small role="status">
              {status ||
                "New launches, considered selections. Subscribe for product news. No outbound emails are sent in demo mode."}
            </small>
            <Link to="/privacy">Privacy</Link>
            <button
              className="unsubscribe-link"
              type="button"
              onClick={async () => {
                if (!email) {
                  setStatus("Enter your email to unsubscribe.");
                  return;
                }
                try {
                  await api("/newsletter", {
                    method: "DELETE",
                    body: { email },
                  });
                  setStatus("You have been unsubscribed.");
                } catch (e) {
                  setStatus(e.message);
                }
              }}
            >
              Unsubscribe
            </button>
          </form>
        </section>
        <div className="nexora-footer-grid">
          <div className="footer-column footer-contact">
            <h3>Get in touch</h3>
            <p className="footer-company-name">
              NEXORA. Technology, considered.
            </p>
            <p className="footer-address">
              Online showroom.
              <br />
              Business contact details will be published at launch.
            </p>
            <Link to="/contact">Contact support</Link>
          </div>
          <nav className="footer-column" aria-label="Footer shop">
            <h3>Shop</h3>
            {aisles.map((a) => (
              <Link key={a} to={"/shop?category=" + a}>
                {a}
              </Link>
            ))}
          </nav>
          <nav className="footer-column" aria-label="Footer account">
            <h3>Account</h3>
            {[
              ["/account", "Profile"],
              ["/orders", "Orders"],
              ["/wishlist", "Wishlist"],
              ["/cart", "Cart"],
              ["/login", "Sign in"],
              ["/register", "Create account"],
              ["/saved-builds", "Saved builds"],
            ].map(([to, t]) => (
              <Link key={to} to={to}>
                {t}
              </Link>
            ))}
          </nav>
          <nav className="footer-column" aria-label="Footer company">
            <h3>Company</h3>
            {[
              ["/about", "About"],
              ["/contact", "Contact"],
              ["/faq", "FAQ"],
              ["/offers", "Offers"],
              ["/shipping", "Shipping & returns"],
              ["/privacy", "Privacy"],
              ["/terms", "Terms"],
            ].map(([to, t]) => (
              <Link key={to} to={to}>
                {t}
              </Link>
            ))}
          </nav>
        </div>
        <div className="massive-wordmark" aria-hidden="true">
          <img src="/nexora-wordmark.svg" alt="" width="1000" height="213" />
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} NEXORA · Demonstration prices,
            inventory & reviews.
          </span>
          <button
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              })
            }
          >
            Back to top <ArrowUp size={12} />
          </button>
        </div>
      </div>
    </footer>
  );
}
export function CartDrawer() {
  const store = useStore(),
    navigate = useNavigate();
  if (!store.drawer) return null;
  return (
    <Dialog
      className="cart-drawer"
      title="Your bag"
      onClose={() => store.setDrawer(false)}
    >
      <div className="drawer-items">
        {store.cart.map((p) => (
          <div className="drawer-item" key={p.key}>
            <img src={p.image} alt={p.name} />
            <div>
              <b>{p.name}</b>
              <small>{p.spec}</small>
              <Quantity id={p.key} qty={p.qty} />
            </div>
            <span>
              {money(p.price * p.qty)}
              <button
                aria-label={"Remove " + p.name}
                onClick={() => store.quantity(p.key, -p.qty)}
              >
                <X size={14} />
              </button>
            </span>
          </div>
        ))}
      </div>
      <div className="build-total">
        <span>Subtotal</span>
        <b>{money(store.totals.subtotal)}</b>
      </div>
      <div className="button-row">
        <button
          className="button btn-secondary secondary"
          onClick={() => {
            store.setDrawer(false);
            navigate("/cart");
          }}
        >
          View bag
        </button>
        <button
          className="button btn-primary primary"
          disabled={!store.cart.length}
          onClick={() => {
            store.setDrawer(false);
            navigate("/checkout");
          }}
        >
          Checkout
        </button>
      </div>
    </Dialog>
  );
}
export function SavedBuilds() {
  const store = useStore(),
    navigate = useNavigate(),
    [error, setError] = useState("");
  return (
    <div className="page-shell">
      <PageTitle
        eyebrow="Your PC studio"
        title={
          <>
            Ideas, <em>saved.</em>
          </>
        }
      />
      {!store.profile ? (
        <p>
          <Link
            className="button btn-primary primary"
            to="/login?next=/saved-builds"
          >
            Sign in to view your saved builds
          </Link>
        </p>
      ) : (
        <div className="saved-build-grid">
          {store.builds.length ? (
            store.builds.map((b) => (
              <article className="panel surface-panel" key={b.id}>
                <h2>{b.name}</h2>
                <p>
                  {getBuild(b.choices).length} components ·{" "}
                  {money(getBuild(b.choices).reduce((s, p) => s + p.price, 0))}
                </p>
                <div className="button-row">
                  <button
                    className="button btn-primary primary"
                    onClick={() => {
                      store.setChoices(b.choices);
                      navigate("/builder");
                    }}
                  >
                    Load build
                  </button>
                  <button
                    className="button btn-secondary secondary"
                    onClick={async () => {
                      try {
                        await api("/builds/" + b.id, { method: "DELETE" });
                        await store.refreshUser();
                      } catch (e) {
                        setError(e.message);
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))
          ) : (
            <p>
              No saved builds yet.{" "}
              <Link to="/builder">Create your first build.</Link>
            </p>
          )}
        </div>
      )}
      <p className="form-error">{error}</p>
    </div>
  );
}
export function Recent() {
  const store = useStore();
  return (
    <div className="page-shell">
      <PageTitle
        title={
          <>
            A second <em>look.</em>
          </>
        }
        eyebrow="Recently viewed"
      />
      <ProductRail
        title="Pick up where you left off."
        items={store.recent
          .map((id) => products.find((p) => p.id === id))
          .filter(Boolean)}
      />
      {!store.recent.length && <p>Products you explore will appear here.</p>}
    </div>
  );
}
const information = {
  about: [
    "Fewer devices. More certainty.",
    "NEXORA is a curated electronics showroom and PC-building platform. This working development store demonstrates the intended brand experience. Prices, ratings, inventory and commercial services are seeded demonstration data. Orders are stored securely and are not dispatched.",
  ],
  shipping: [
    "A considered journey.",
    "Our planned service is dispatch within 24 hours, express delivery above ₹5,000, and a 7-day replacement window for eligible products. These are intended launch policies, not active commercial guarantees. Demo orders are never shipped. Express delivery below ₹5,000 is calculated at ₹199 in the preview checkout.",
  ],
  privacy: [
    "Your information. Considered.",
    "Account credentials are hashed using scrypt. Sessions use HttpOnly cookies. Profiles, addresses, saved builds, orders and newsletter preferences are stored in the application database. Browser storage retains anonymous shopping selections. Contact us through the contact form for data requests. No live card details are handled by this application.",
  ],
  terms: [
    "The small print.",
    "This is a development storefront. Demonstration prices, stock, reviews and service guarantees are not live commercial offers. Unpaid demo orders and sandbox payment orders are clearly identified. No products are dispatched. External brand and product names belong to their respective owners.",
  ],
  faq: ["A little more clarity.", ""],
};
export function Information({ page = "about" }) {
  const [status, setStatus] = useState("");
  if (page === "contact")
    return (
      <div className="page-shell information">
        <PageTitle
          eyebrow="Humans on call"
          title={
            <>
              Let’s <em>talk.</em>
            </>
          }
        >
          Send your question to our support inbox. Messages are saved securely.
        </PageTitle>
        <form
          className="panel surface-panel profile-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            try {
              await api("/contact", {
                method: "POST",
                body: Object.fromEntries(new FormData(form)),
              });
              form.reset();
              setStatus("Message received and saved. Thank you.");
            } catch (e) {
              setStatus(e.message);
            }
          }}
        >
          <label>
            Name
            <input name="name" required />
          </label>
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Message
            <textarea name="message" required minLength={10} rows={6} />
          </label>
          <button className="button btn-primary primary">Send message</button>
          <p role="status">{status}</p>
        </form>
      </div>
    );
  const [title, copy] = information[page] || information.about;
  return (
    <div className="page-shell information">
      <PageTitle eyebrow={"NEXORA / " + page} title={title} />
      <section className="panel surface-panel">
        {page === "faq" ? (
          [
            [
              "Are these live prices?",
              "No. All prices, ratings, stock and service promises are demonstration data.",
            ],
            [
              "Can I pay?",
              "Demo checkout is available without payment. Razorpay test checkout becomes available when valid test credentials are configured.",
            ],
            [
              "How do saved builds work?",
              "Sign in, choose your components, and save a named build to your account. You can export or share a configuration without an account.",
            ],
            [
              "Is compatibility guaranteed?",
              "The engine validates supplied structured specifications. Missing BIOS, connector and board-specific data is marked unverified.",
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))
        ) : (
          <p>{copy}</p>
        )}
      </section>
    </div>
  );
}
export function Cursor() {
  const ref = useRef(null),
    [label, setLabel] = useState(""),
    [hover, setHover] = useState(false);
  useEffect(() => {
    if (
      !matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)")
        .matches
    )
      return;
    let magnetic = null;
    const move = (e) => {
      if (!ref.current) return;
      const target = e.target.closest(".magnetic");
      if (magnetic && magnetic !== target) magnetic.style.transform = "";
      magnetic = target;
      if (target) {
        const rect = target.getBoundingClientRect();
        const x = Math.max(
          -5,
          Math.min(5, (e.clientX - rect.left - rect.width / 2) * 0.07),
        );
        const y = Math.max(
          -4,
          Math.min(4, (e.clientY - rect.top - rect.height / 2) * 0.1),
        );
        target.style.transform = "translate(" + x + "px," + y + "px)";
      }
      ref.current.style.transform =
        "translate(" + e.clientX + "px," + e.clientY + "px)";
      ref.current.style.opacity = "1";
      setHover(Boolean(e.target.closest("a,button,input,select")));
      setLabel(
        e.target.closest("[data-cursor]")?.dataset.cursor ||
          (e.target.closest(".ring-stage") ? "DRAG" : ""),
      );
    };
    addEventListener("pointermove", move);
    return () => {
      removeEventListener("pointermove", move);
      if (magnetic) magnetic.style.transform = "";
    };
  }, []);
  return (
    <div
      ref={ref}
      className={
        "nx-cursor-ring " + (label ? "is-label" : hover ? "is-hover" : "")
      }
      style={{ opacity: 0 }}
      aria-hidden="true"
    >
      <span className="nx-cursor-label">{label}</span>
    </div>
  );
}
