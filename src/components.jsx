import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  Heart,
  ShoppingBag,
  UserRound,
  ChevronDown,
  X,
  Plus,
  Minus,
  Star,
  SlidersHorizontal,
  Check,
  GitCompareArrows,
  Menu,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Layers3,
  MemoryStick,
  CircuitBoard,
  HardDrive,
  Fan,
  Plug,
  PcCase,
  ShieldCheck,
  Headphones,
  Package,
  Truck,
} from "lucide-react";
import { products, aisles, money } from "./data";
import { useStore } from "./Store";
export const partIcons = {
  cpu: Cpu,
  board: CircuitBoard,
  ram: MemoryStick,
  gpu: Layers3,
  storage: HardDrive,
  fan: Fan,
  power: Plug,
  case: PcCase,
};
export function Logo() {
  return (
    <Link className="logo" to="/">
      <span className="nexora-mark" aria-hidden="true">
        N
      </span>
      nexora
    </Link>
  );
}
export function Header() {
  const store = useStore();
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState(false);
  const [newInOpen, setNewInOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("nexora-searches")) || [];
    } catch {
      return [];
    }
  });
  const menuRef = useRef(null);
  const newInRef = useRef(null);
  const newInToggle = useRef(null);
  const newInCloseTimer = useRef(null);
  function closeNewIn() {
    clearTimeout(newInCloseTimer.current);
    setNewInOpen(false);
  }
  useEffect(() => {
    setMenu(false);
    closeNewIn();
    setMobile(false);
    setSearch(false);
    return () => clearTimeout(newInCloseTimer.current);
  }, [location.pathname, location.search]);
  useEffect(() => {
    const closeMenus = (event) => {
      if (event.key === "Escape") {
        if (newInRef.current?.contains(document.activeElement)) newInToggle.current?.focus();
        closeNewIn();
        setMenu(false);
        setMobile(false);
      }
    };
    document.addEventListener("keydown", closeMenus);
    return () => document.removeEventListener("keydown", closeMenus);
  }, []);
  useEffect(() => {
    const close = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenu(false);
      if (!newInRef.current?.contains(event.target)) closeNewIn();
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  return (
    <>
      <header className="header">
        <div className="nav-shell">
          <Logo />
          <nav className={mobile ? "open" : ""} aria-label="Main navigation">
            <div className="nav-products" ref={menuRef} onPointerEnter={closeNewIn}>
              <NavLink to="/shop">Shop</NavLink>
              <button
                className="icon-button small"
                aria-label="Choose an aisle"
                aria-expanded={menu}
                onClick={() => { closeNewIn(); setMenu(!menu); }}
              >
                <ChevronDown size={13} />
              </button>
              {menu && (
                <div className="dropdown">
                  {aisles.map((aisle) => (
                    <Link key={aisle} to={"/shop?category=" + aisle}>
                      {aisle}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <div
              className="nav-new-in"
              ref={newInRef}
              onPointerEnter={(event) => {
                clearTimeout(newInCloseTimer.current);
                if (event.pointerType === "mouse") { setMenu(false); setNewInOpen(true); }
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse" && !event.currentTarget.contains(document.activeElement)) {
                  newInCloseTimer.current = setTimeout(() => setNewInOpen(false), 140);
                }
              }}
              onFocus={(event) => {
                clearTimeout(newInCloseTimer.current);
                if (event.target === event.currentTarget.querySelector(':scope > a')) { setMenu(false); setNewInOpen(true); }
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) closeNewIn();
              }}
            >
              <NavLink to="/new">New In</NavLink>
              <button
                ref={newInToggle}
                type="button"
                className="icon-button small"
                aria-label="Preview new arrivals by department"
                aria-expanded={newInOpen}
                aria-controls="new-in-overview"
                onClick={() => { clearTimeout(newInCloseTimer.current); setMenu(false); setNewInOpen(!newInOpen); }}
              >
                <ChevronDown size={13} />
              </button>
              {newInOpen && (
                <section className="new-in-overview" id="new-in-overview" aria-label="New arrivals departments">
                  <div className="new-in-overview-surface">
                    <div className="new-in-overview-heading">
                      <div><span className="eyebrow">Just arrived</span><h2>A first look at what's new.</h2></div>
                      <Link to="/new" className="text-link">View all new arrivals</Link>
                    </div>
                    <div className="new-in-overview-grid">
                      {aisles.map((aisle, index) => {
                        const arrivals = products.filter(product => product.aisle === index && product.fresh);
                        const preview = arrivals[0] || products.find(product => product.aisle === index);
                        return <Link className="new-in-department" key={aisle} to={"/new?category=" + encodeURIComponent(aisle)}>
                          <span className="new-in-preview-photo"><img src={preview.image} alt="" width="120" height="90" /></span>
                          <b>{aisle}</b><small>{arrivals.length ? `${arrivals.length} new ${arrivals.length === 1 ? 'arrival' : 'arrivals'}` : 'Explore the department'}</small>
                        </Link>;
                      })}
                    </div>
                  </div>
                </section>
              )}
            </div>
            <NavLink to="/builder">PC Builder</NavLink>
            <NavLink to="/offers">Offers</NavLink>
          </nav>
          <div className="nav-tools">
            <button
              className="icon-button"
              aria-label="Search products"
              onClick={() => setSearch(true)}
            >
              <Search />
              <span className="nav-search-placeholder">
                Search devices, brands...
              </span>
            </button>
            <Link
              className="icon-button wishlist-nav"
              to="/wishlist"
              aria-label={"Wishlist, " + store.wishlist.length + " products"}
            >
              <Heart />
              {!!store.wishlist.length && <b>{store.wishlist.length}</b>}
            </Link>
            <button
              className="icon-button"
              onClick={() => store.setDrawer(true)}
              aria-label={
                "Shopping bag, " +
                store.cart.reduce((sum, row) => sum + row.qty, 0) +
                " items"
              }
            >
              <ShoppingBag />
              {!!store.cart.length && (
                <b>{store.cart.reduce((sum, row) => sum + row.qty, 0)}</b>
              )}
            </button>
            <Link
              className="icon-button account-nav"
              to={store.profile ? "/account" : "/login"}
              aria-label="Your account"
            >
              <UserRound />
            </Link>
            <button
              className="icon-button mobile-menu"
              aria-label="Toggle navigation"
              aria-expanded={mobile}
              onClick={() => setMobile(!mobile)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {search && (
        <Dialog title="Find your next upgrade" onClose={() => setSearch(false)}>
          <label className="search-input">
            <Search />
            <input
              autoFocus
              aria-label="Search products or categories"
              placeholder="Search products or categories"
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  document.querySelector(".search-results a")?.focus();
                }
                if (e.key === "Enter" && query.trim()) {
                  const next = [
                    query.trim(),
                    ...recentSearches.filter((s) => s !== query.trim()),
                  ].slice(0, 6);
                  setRecentSearches(next);
                  localStorage.setItem("nexora-searches", JSON.stringify(next));
                  navigate("/search?q=" + encodeURIComponent(query.trim()));
                }
              }}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          {!products.some((product) =>
            (product.name + aisles[product.aisle])
              .toLowerCase()
              .includes(query.trim().toLowerCase()),
          ) && (
            <p className="search-empty">
              No matching products. Try a product name or category.
            </p>
          )}
          <div className="search-suggestions">
            {(query
              ? aisles.filter((a) =>
                  a.toLowerCase().includes(query.toLowerCase()),
                )
              : [...recentSearches, "Samsung", "MacBook", "Headphones"]
            ).map((s, i) => (
              <button key={i} className="chip" onClick={() => setQuery(s)}>
                {s}
              </button>
            ))}
          </div>
          <div
            className="search-results"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const links = [...e.currentTarget.querySelectorAll("a")],
                  i = links.indexOf(document.activeElement);
                links[
                  (i + (e.key === "ArrowDown" ? 1 : -1) + links.length) %
                    links.length
                ]?.focus();
              }
            }}
          >
            {products
              .filter((product) =>
                (product.name + aisles[product.aisle])
                  .toLowerCase()
                  .includes(query.trim().toLowerCase()),
              )
              .map((product) => (
                <Link to={"/product/" + product.id} key={product.id}>
                  <img src={product.image} alt="" />
                  <span>
                    {product.name}
                    <small>{aisles[product.aisle]}</small>
                  </span>
                  <b>{money(product.price)}</b>
                </Link>
              ))}
          </div>
        </Dialog>
      )}
    </>
  );
}
export function Dialog({ title, children, onClose, className = "" }) {
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className={"dialog " + className}
      onCancel={onClose}
      onClick={(event) => {
        if (event.target !== dialog.current) return;
        const rect = dialog.current.getBoundingClientRect();
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          onClose();
      }}
    >
      <div className="dialog-heading">
        <h2 className="section-title">{title}</h2>
        <button
          className="icon-button"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Rating({ product }) {
  return (
    <span className="rating">
      <Star size={13} fill="currentColor" strokeWidth={0} />
      <b>{product.rating}</b>
      <span>({product.reviews})</span>
    </span>
  );
}
export function ProductCard({ product, list = false }) {
  const store = useStore();
  const navigate = useNavigate();
  const available =
    product.available &&
    (store.inventory[product.id + ":base"] ?? product.stock ?? 1) > 0;
  const wished = store.wishlist.includes(product.id);
  const otherConfigurationAvailable = product.variants?.some(
    (variant) =>
      variant.available &&
      (store.inventory[product.id + ":" + variant.id] ?? variant.stock) > 0,
  );
  const compared = store.compare.includes(product.id);
  return (
    <article className={"product-card " + (list ? "list-card" : "")}>
      <div className="product-visual">
        <Link to={"/product/" + product.id}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>
        <span className={"product-tag " + (product.fresh ? "blue" : "")}>
          {product.fresh ? "New arrival" : "Selected"}
        </span>
        <button
          className={"wish-button " + (wished ? "selected" : "")}
          onClick={() => store.toggleWishlist(product.id)}
          aria-label={
            (wished ? "Remove " : "Save ") +
            product.name +
            (wished ? " from wishlist" : " to wishlist")
          }
          aria-pressed={wished}
        >
          <Heart size={17} fill={wished ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="product-info">
        <div className="product-brand mono-label">
          {product.brand}
          <Rating product={product} />
        </div>
        <Link to={"/product/" + product.id}>
          <h3>{product.name}</h3>
        </Link>
        <p>{product.spec}</p>
        <div className="price-row">
          <strong>{money(product.price)}</strong>
          <del>{money(product.original)}</del>
          <span className="saving">
            −{Math.round((1 - product.price / product.original) * 100)}%
          </span>
        </div>
        <div className="card-actions product-actions">
          <button
            className="add-button"
            disabled={!available && !otherConfigurationAvailable}
            onClick={() =>
              available
                ? store.add([product])
                : navigate("/product/" + product.id)
            }
          >
            {available ? (
              <>
                <Plus size={15} />
                Add to bag
              </>
            ) : otherConfigurationAvailable ? (
              "Choose configuration"
            ) : (
              "Out of stock"
            )}
          </button>
          <button
            className={
              "icon-button compare-button " + (compared ? "selected" : "")
            }
            aria-label={
              (compared ? "Remove from" : "Add to") +
              " comparison " +
              product.name
            }
            aria-pressed={compared}
            onClick={() => store.toggleCompare(product.id)}
          >
            <GitCompareArrows size={17} />
          </button>
        </div>
      </div>
    </article>
  );
}
export function ProductRail({
  title,
  eyebrow,
  items = products.slice(0, 6),
  link = "/shop",
}) {
  const rail = useRef(null);
  return (
    <section className="section reveal">
      <div className="section-heading">
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2 className="section-title">{title}</h2>
        </div>
        <div className="section-controls">
          <Link className="text-link" to={link}>
            View all
          </Link>
          <button
            className="circle-button"
            aria-label="Previous products"
            onClick={() =>
              rail.current.scrollBy({
                left: -rail.current.clientWidth * 0.8,
                behavior: "smooth",
              })
            }
          >
            <ChevronLeft />
          </button>
          <button
            className="circle-button"
            aria-label="Next products"
            onClick={() =>
              rail.current.scrollBy({
                left: rail.current.clientWidth * 0.8,
                behavior: "smooth",
              })
            }
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="product-rail" ref={rail}>
        {items.map((product) => (
          <ProductCard product={product} key={product.id} />
        ))}
      </div>
    </section>
  );
}
export function PageTitle({ eyebrow, title, children }) {
  return (
    <div className="page-title">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h1 className="display catalogue-heading">{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}
export function Empty({ title, children }) {
  return (
    <div className="empty">
      <ShoppingBag size={36} />
      <h2 className="section-title">{title}</h2>
      <p>{children}</p>
      <Link className="button btn-primary primary" to="/shop">
        Explore products
      </Link>
    </div>
  );
}
export function Quantity({ id, qty }) {
  const store = useStore();
  const limit = Math.min(20, store.inventory[id] ?? 20);
  return (
    <div className="quantity">
      <button
        aria-label="Decrease quantity"
        onClick={() => store.quantity(id, -1)}
      >
        <Minus size={14} />
      </button>
      <span>{qty}</span>
      <button
        aria-label="Increase quantity"
        disabled={qty >= limit}
        title={qty >= limit ? "Available quantity reached" : undefined}
        onClick={() => store.quantity(id, 1)}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
