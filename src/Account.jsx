import React, { useState, useEffect } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { PageTitle, Empty } from "./components";
import { api } from "./api";
import { useStore } from "./Store";
import { money } from "./data";
export function Auth({ register = false }) {
  const store = useStore(),
    navigate = useNavigate(),
    [params] = useSearchParams(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  if (!store.authLoading && store.profile)
    return (
      <Navigate
        to={
          params.get("next")?.startsWith("/") &&
          !params.get("next").startsWith("//")
            ? params.get("next")
            : "/account"
        }
        replace
      />
    );
  return (
    <section className="reference-auth">
      <div className="reference-auth-scene" aria-hidden="true">
        <i className="mg-drift-a" />
        <i className="mg-drift-b" />
        <span />
      </div>
      <div className="page-shell auth-page">
        <div className="reference-auth-brand">
          <span>N</span>
          <Link to="/">NEXORA</Link>
        </div>
        <PageTitle
          eyebrow="Your NEXORA"
          title={register ? "A place for your next." : "Good to see you."}
        />
        <form
          className="panel surface-panel auth-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            try {
              await api("/auth/" + (register ? "register" : "login"), {
                method: "POST",
                body: Object.fromEntries(new FormData(e.currentTarget)),
              });
              await store.refreshUser();
              navigate(
                params.get("next")?.startsWith("/") &&
                  !params.get("next").startsWith("//")
                  ? params.get("next")
                  : "/account",
              );
            } catch (error) {
              setError(error.message);
            } finally {
              setBusy(false);
            }
          }}
        >
          {register && (
            <label>
              Name
              <input name="name" required autoComplete="name" maxLength={80} />
            </label>
          )}
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              required
              minLength={10}
              maxLength={128}
              autoComplete={register ? "new-password" : "current-password"}
            />
          </label>
          <p className="form-error" role="alert">
            {error}
          </p>
          <button className="button btn-primary primary full" disabled={busy}>
            {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
          </button>
          <p>
            {register ? "Already a member?" : "New to NEXORA?"}{" "}
            <Link
              to={
                (register ? "/login" : "/register") +
                (params.get("next")
                  ? "?next=" + encodeURIComponent(params.get("next"))
                  : "")
              }
            >
              {register ? "Sign in" : "Create account"}
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}
export default function Account({ ordersOnly = false }) {
  const store = useStore(),
    [error, setError] = useState("");
  if (store.authLoading)
    return (
      <div className="page-shell">
        <p className="loading-skeleton">Loading your account…</p>
      </div>
    );
  if (!store.profile) return <Navigate to="/login" replace />;
  const user = store.profile;
  return (
    <div className="page-shell">
      <PageTitle
        eyebrow="Your NEXORA"
        title={
          ordersOnly
            ? "Your orders."
            : "Welcome back, " + user.name.split(" ")[0] + "."
        }
      />
      <div className="account-nav-links">
        <Link to="/account">Profile</Link>
        <Link to="/orders">Orders</Link>
        <Link to="/saved-builds">Saved builds</Link>
        <Link to="/recent">Recently viewed</Link>
        <Link to="/wishlist">Wishlist</Link>
        <button
          onClick={() => store.logout().catch((e) => setError(e.message))}
        >
          Sign out
        </button>
      </div>
      <p role="alert" className="form-error">
        {error}
      </p>
      {!ordersOnly && (
        <div className="account-layout">
          <section className="panel surface-panel">
            <h2>Your details</h2>
            <form
              className="profile-form"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await api("/account", {
                    method: "PATCH",
                    body: {
                      name: new FormData(e.currentTarget).get("name"),
                      addresses: user.addresses,
                    },
                  });
                  await store.refreshUser();
                  store.notify("Profile updated.");
                } catch (e) {
                  setError(e.message);
                }
              }}
            >
              <label>
                Name
                <input name="name" defaultValue={user.name} required />
              </label>
              <label>
                Email
                <input value={user.email} disabled />
              </label>
              <button className="button btn-primary primary">
                Save profile
              </button>
            </form>
            <h2>Change password</h2>
            <form
              className="profile-form"
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                try {
                  await api("/account/password", {
                    method: "POST",
                    body: Object.fromEntries(new FormData(form)),
                  });
                  form.reset();
                  store.notify("Password changed. Other sessions signed out.");
                } catch (e) {
                  setError(e.message);
                }
              }}
            >
              <label>
                Current password
                <input
                  name="currentPassword"
                  type="password"
                  required
                  autoComplete="current-password"
                />
              </label>
              <label>
                New password
                <input
                  name="password"
                  type="password"
                  minLength={10}
                  required
                  autoComplete="new-password"
                />
              </label>
              <button className="button btn-secondary secondary">
                Update password
              </button>
            </form>
          </section>
          <section className="panel surface-panel">
            <h2>Saved addresses</h2>
            {user.addresses.map((a, i) => (
              <div className="address-card" key={i}>
                <b>{a.name}</b>
                <p>
                  {a.street}
                  <br />
                  {a.city} {a.postal}
                </p>
                <button
                  className="text-link"
                  onClick={async () => {
                    await api("/account", {
                      method: "PATCH",
                      body: {
                        name: user.name,
                        addresses: user.addresses.filter((_, j) => j !== i),
                      },
                    });
                    await store.refreshUser();
                  }}
                >
                  Remove address
                </button>
              </div>
            ))}
            <form
              className="profile-form"
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                try {
                  await api("/account", {
                    method: "PATCH",
                    body: {
                      name: user.name,
                      addresses: [
                        ...user.addresses,
                        Object.fromEntries(new FormData(form)),
                      ],
                    },
                  });
                  await store.refreshUser();
                  form.reset();
                  store.notify("Address saved.");
                } catch (e) {
                  setError(e.message);
                }
              }}
            >
              {[
                ["name", "Recipient"],
                ["street", "Street address"],
                ["city", "City"],
                ["postal", "PIN code"],
              ].map(([name, label]) => (
                <label key={name}>
                  {label}
                  <input
                    name={name}
                    required
                    pattern={name === "postal" ? "[0-9]{6}" : undefined}
                  />
                </label>
              ))}
              <button className="button btn-secondary secondary">
                Save address
              </button>
            </form>
          </section>
        </div>
      )}
      <section className="panel surface-panel order-history">
        <h2>Order history</h2>
        {store.orders.length ? (
          store.orders.map((order) => (
            <Link
              className="history-order"
              to={"/order/" + order.id}
              key={order.id}
            >
              <div>
                <b>{order.id}</b>
                <span>
                  {new Date(order.date).toLocaleDateString("en-IN")} ·{" "}
                  {order.status}
                </span>
              </div>
              <strong>{money(order.total)}</strong>
              <p>{order.items.map((p) => p.name + " × " + p.qty).join(", ")}</p>
            </Link>
          ))
        ) : (
          <p>No orders yet. Your next device is waiting.</p>
        )}
      </section>
    </div>
  );
}
export function OrderConfirmation() {
  const [params] = useSearchParams(),
    [order, setOrder] = useState(null),
    [error, setError] = useState("");
  const id = location.pathname.split("/").at(-1);
  useEffect(() => {
    api("/orders/" + id)
      .then((d) => setOrder(d.order))
      .catch((e) => setError(e.message));
  }, [id]);
  return (
    <div className="page-shell">
      <PageTitle
        eyebrow="Your NEXORA order"
        title={order ? "Consider it yours." : "Order details"}
      />
      {error ? (
        <p role="alert">{error}</p>
      ) : order ? (
        <section className="panel surface-panel">
          <h2>{order.id}</h2>
          <p>
            {order.status === "sandbox-paid"
              ? "Razorpay test payment verified."
              : "Unpaid demonstration order. No payment was collected."}{" "}
            This development store does not dispatch products.
          </p>
          {order.items.map((p) => (
            <div className="checkout-item" key={p.key}>
              <span>
                {p.name} × {p.qty}
              </span>
              <b>{money(p.price * p.qty)}</b>
            </div>
          ))}
          <h3>Total {money(order.total)}</h3>
          <Link className="button btn-primary primary" to="/orders">
            View all orders
          </Link>
        </section>
      ) : (
        <p>Loading order…</p>
      )}
    </div>
  );
}
