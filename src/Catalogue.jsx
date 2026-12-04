import React, { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, Grid2X2, List, SlidersHorizontal, X } from "lucide-react";
import { products, aisles, money } from "./data";
import { PageTitle, ProductCard, Empty } from "./components";
import { useStore } from "./Store";
export default function Catalogue({ mode = "shop" }) {
  const store = useStore();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterPanel = useRef(null);
  useEffect(() => {
    if (!filtersOpen) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    filterPanel.current?.querySelector("button")?.focus();
    function keys(event) {
      if (event.key === "Escape") setFiltersOpen(false);
      if (event.key !== "Tab") return;
      const controls = [
        ...filterPanel.current.querySelectorAll("button,input,select"),
      ].filter(
        (control) => !control.disabled && control.getClientRects().length,
      );
      const first = controls[0],
        last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      }
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    document.addEventListener("keydown", keys);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", keys);
      previousFocus?.focus();
    };
  }, [filtersOpen]);
  const category = params.get("category") || "";
  const query = params.get("q") || "";
  const brands = (params.get("brand") || "").split(",").filter(Boolean);
  const max = Math.max(
    1000,
    Math.min(400000, Number(params.get("max")) || 400000),
  );
  const rating = Number(params.get("rating")) || 0;
  const stock = params.get("stock") === "true";
  const discount = params.get("discount") === "true";
  const spec = params.get("spec") || "";
  const sort = params.get("sort") || "featured";
  const view = params.get("view") === "list" ? "list" : "grid";
  function update(changes) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        for (const [key, value] of Object.entries(changes)) {
          if (value === "" || value === false || value === null)
            next.delete(key);
          else next.set(key, String(value));
        }
        return next;
      },
      { replace: true },
    );
  }
  const filtered = products.filter(
    (product) =>
      (!category || aisles[product.aisle] === category) &&
      (mode !== "new" || product.fresh) &&
      (mode !== "wishlist" || store.wishlist.includes(product.id)) &&
      (!brands.length || brands.includes(product.brand)) &&
      (!discount || product.original > product.price) &&
      (!spec || product.spec.toLowerCase().includes(spec.toLowerCase())) &&
      product.price <= max &&
      product.rating >= rating &&
      (!stock ||
        product.variants.some(
          (variant) =>
            variant.available &&
            (store.inventory[product.id + ":" + variant.id] ?? variant.stock) >
              0,
        )) &&
      (
        product.name +
        " " +
        product.spec +
        " " +
        product.brand +
        " " +
        aisles[product.aisle]
      )
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  const sorters = {
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    popular: (a, b) => b.popularity - a.popularity,
    newest: (a, b) => Number(b.fresh) - Number(a.fresh),
    featured: () => 0,
  };
  const sorted = [...filtered].sort(sorters[sort] || sorters.featured);
  const activeFilters = [
    ...(category ? [{ label: category, clear: { category: "" } }] : []),
    ...brands.map((brand) => ({
      label: brand,
      clear: { brand: brands.filter((value) => value !== brand).join(",") },
    })),
    ...(query ? [{ label: "Search “" + query + "”", clear: { q: "" } }] : []),
    ...(max < 400000
      ? [{ label: "Up to " + money(max), clear: { max: "" } }]
      : []),
    ...(rating
      ? [{ label: rating + " stars & above", clear: { rating: "" } }]
      : []),
    ...(stock ? [{ label: "In stock", clear: { stock: false } }] : []),
    ...(discount ? [{ label: "On offer", clear: { discount: false } }] : []),
    ...(spec ? [{ label: spec, clear: { spec: "" } }] : []),
  ];
  function clear() {
    setParams({}, { replace: true });
  }
  const titles = {
    shop: "Find your next upgrade.",
    new: "Meet your next favourite.",
    wishlist: "The things you love.",
  };
  return (
    <div className="page-shell catalogue-shell">
      <PageTitle
        eyebrow={
          mode === "wishlist"
            ? "Your wishlist"
            : mode === "new"
              ? "Just landed"
              : "The catalogue"
        }
        title={titles[mode]}
      >
        Explore thoughtfully selected technology, made for your everyday.
      </PageTitle>
      <div className="catalogue-layout">
        {filtersOpen && (
          <button
            className="filter-backdrop"
            aria-label="Close filter panel"
            onClick={() => setFiltersOpen(false)}
          />
        )}
        <aside
          ref={filterPanel}
          role={filtersOpen ? "dialog" : undefined}
          aria-modal={filtersOpen || undefined}
          aria-label="Product filters"
          className={"filters " + (filtersOpen ? "filters-open" : "")}
        >
          <div className="filter-heading">
            <h2>Filters</h2>
            <button onClick={clear}>Reset all</button>
            <button
              className="filter-close icon-button"
              aria-label="Close filters"
              onClick={() => setFiltersOpen(false)}
            >
              <X />
            </button>
          </div>
          <fieldset>
            <legend>Category</legend>
            {["All products", ...aisles].map((aisle) => (
              <label key={aisle}>
                <input
                  type="radio"
                  name="category"
                  checked={
                    aisle === "All products" ? !category : category === aisle
                  }
                  onChange={() =>
                    update({ category: aisle === "All products" ? "" : aisle })
                  }
                />
                <span>{aisle}</span>
                <small>
                  {aisle === "All products"
                    ? products.length
                    : products.filter(
                        (product) => aisles[product.aisle] === aisle,
                      ).length}
                </small>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Brand</legend>
            {["Apple", "Sony", "Samsung", "Anker"].map((brand) => (
              <label key={brand}>
                <input
                  type="checkbox"
                  checked={brands.includes(brand)}
                  onChange={() =>
                    update({
                      brand: (brands.includes(brand)
                        ? brands.filter((value) => value !== brand)
                        : [...brands, brand]
                      ).join(","),
                    })
                  }
                />
                {brand}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Price range</legend>
            <input
              aria-label="Maximum price"
              type="range"
              min="1000"
              max="400000"
              step="1000"
              value={max}
              onChange={(event) => update({ max: event.target.value })}
            />
            <div className="range-values">
              <span>₹0</span>
              <b>{money(max)}</b>
            </div>
          </fieldset>
          <fieldset>
            <legend>Customer rating</legend>
            <select
              aria-label="Minimum rating"
              value={rating}
              onChange={(event) => update({ rating: event.target.value })}
            >
              <option value="0">All ratings</option>
              <option value="4.5">4.5 & above</option>
              <option value="4.8">4.8 & above</option>
            </select>
          </fieldset>
          <fieldset>
            <legend>Availability</legend>
            <label>
              <input
                type="checkbox"
                checked={stock}
                onChange={(event) => update({ stock: event.target.checked })}
              />
              In stock only
            </label>
          </fieldset>
          <fieldset>
            <legend>Offers</legend>
            <label>
              <input
                type="checkbox"
                checked={discount}
                onChange={(e) => update({ discount: e.target.checked })}
              />
              Discounted products
            </label>
          </fieldset>
          <fieldset>
            <legend>Specifications</legend>
            <input
              aria-label="Specification filter"
              placeholder="e.g. 256 GB, Wi-Fi"
              value={spec}
              onChange={(e) => update({ spec: e.target.value })}
            />
          </fieldset>
        </aside>
        <div className="catalogue-results">
          <div className="catalogue-toolbar">
            <label className="search-input">
              <Search size={18} />
              <input
                placeholder="Find something good…"
                aria-label="Search catalogue"
                value={query}
                onChange={(event) => update({ q: event.target.value })}
              />
            </label>
            <button
              className="button btn-secondary secondary filter-toggle"
              onClick={() => setFiltersOpen(true)}
            >
              <SlidersHorizontal size={17} />
              Filters
            </button>
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(event) => update({ sort: event.target.value })}
            >
              <option value="featured">Relevance</option>
              <option value="popular">Popularity</option>
              <option value="newest">Newest arrivals</option>
              <option value="low">Price low to high</option>
              <option value="high">Price high to low</option>
              <option value="rating">Top rated</option>
            </select>
            <div className="view-toggle">
              <button
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                onClick={() => update({ view: "grid" })}
              >
                <Grid2X2 size={17} />
              </button>
              <button
                aria-label="List view"
                aria-pressed={view === "list"}
                onClick={() => update({ view: "list" })}
              >
                <List size={19} />
              </button>
            </div>
          </div>
          {activeFilters.length > 0 && (
            <div className="active-filters" aria-label="Active filters">
              {activeFilters.map((filter, index) => (
                <button
                  key={index}
                  onClick={() => update(filter.clear)}
                  aria-label={"Remove filter " + filter.label}
                >
                  {filter.label}
                  <X size={12} />
                </button>
              ))}
              <button className="clear-filters" onClick={clear}>
                Clear all
              </button>
            </div>
          )}
          <div className="results-count">
            <span>
              {sorted.length} products{category && " in " + category}
            </span>
            <span>Thoughtfully selected. Ready to discover.</span>
          </div>
          <div
            className={"product-grid " + (view === "list" ? "list-view" : "")}
          >
            {sorted.map((product) => (
              <ProductCard
                product={product}
                key={product.id}
                list={view === "list"}
              />
            ))}
          </div>
          {!sorted.length && (
            <div className="empty">
              <h2>
                {mode === "wishlist" && !store.wishlist.length
                  ? "Your next favourite is out there."
                  : "No products match just yet."}
              </h2>
              <p>
                {mode === "wishlist"
                  ? "Save products using the heart on any product card."
                  : "Try adjusting your filters or search."}
              </p>
              <button className="button btn-primary primary" onClick={clear}>
                Reset filters
              </button>
              {mode === "wishlist" && (
                <Link className="text-link" to="/shop">
                  Explore products
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
