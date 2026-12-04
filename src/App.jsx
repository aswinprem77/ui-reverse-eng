import React, { useEffect, useLayoutEffect } from "react";
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { X, GitCompareArrows } from "lucide-react";
import { StoreProvider, useStore } from "./Store";
import { Header, PageTitle, Empty } from "./components";
import Home, { Categories } from "./Home";
import Catalogue from "./Catalogue";
import Account, { Auth, OrderConfirmation } from "./Account";
import {
  NewFooter,
  CartDrawer,
  SavedBuilds,
  Recent,
  Information,
  Cursor,
} from "./Extras";
import Builder from "./Builder";
import ComponentDetail from "./ComponentDetail";
import { ProductDetail, Comparison, Cart, Checkout, Offers } from "./Shopping";
function Layout() {
  const location = useLocation();
  const store = useStore();
  useLayoutEffect(() => {
    const titles = {
      "/": "Technology, beautifully selected.",
      "/shop": "Explore products",
      "/builder": "Build your PC",
      "/pc-builder": "Build your PC",
      "/cart": "Your bag",
      "/checkout": "Checkout",
      "/wishlist": "Your wishlist",
      "/compare": "Compare products",
      "/new": "New arrivals",
      "/new-in": "New arrivals",
      "/offers": "Offers",
      "/account": "Your account",
    };
    document.title = (titles[location.pathname] || "Discover") + " | NEXORA";
    if (location.hash) {
      const frame = requestAnimationFrame(() =>
        document.getElementById(location.hash.slice(1))?.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
          block: "start",
        }),
      );
      return () => cancelAnimationFrame(frame);
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname, location.hash]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.06 },
    );
    document
      .querySelectorAll(".reveal")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [location.pathname]);
  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <Header />
      <main
        id="content"
        key={location.pathname}
        className="route-enter"
        data-screen={
          ["/shop", "/search", "/new", "/new-in", "/wishlist"].includes(location.pathname)
            ? "catalogue"
            : location.pathname === "/offers"
              ? "offers"
            : location.pathname === "/"
              ? "home"
              : location.pathname.startsWith("/product")
                ? "product"
                : "internal"
        }
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Catalogue />} />
          <Route path="/search" element={<Catalogue />} />
          <Route path="/new-in" element={<Catalogue mode="new" />} />
          <Route path="/new" element={<Catalogue mode="new" />} />
          <Route path="/wishlist" element={<Catalogue mode="wishlist" />} />
          <Route
            path="/categories"
            element={
              <div className="page-shell">
                <PageTitle
                  eyebrow="Find your aisle"
                  title="Good things, in good company."
                />
                <Categories standalone />
              </div>
            }
          />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/component/:id" element={<ComponentDetail />} />
          <Route path="/pc-builder" element={<Builder />} />
          <Route path="/builder" element={<Builder />} />
          <Route path="/compare" element={<Comparison />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/account" element={<Account />} />
          <Route path="/offers" element={<Offers />} />
          <Route path="/about" element={<Information page="about" />} />
          <Route path="/contact" element={<Information page="contact" />} />
          <Route path="/faq" element={<Information page="faq" />} />
          <Route path="/shipping" element={<Information page="shipping" />} />
          <Route path="/privacy" element={<Information page="privacy" />} />
          <Route path="/terms" element={<Information page="terms" />} />
          <Route path="/support" element={<Information page="contact" />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/register" element={<Auth register />} />
          <Route path="/orders" element={<Account ordersOnly />} />
          <Route path="/order/:id" element={<OrderConfirmation />} />
          <Route path="/saved-builds" element={<SavedBuilds />} />
          <Route path="/recent" element={<Recent />} />
          <Route
            path="*"
            element={
              <div className="page-shell">
                <Empty title="Let's find your way back.">
                  Explore the collection from here.
                </Empty>
              </div>
            }
          />
        </Routes>
      </main>
      <NewFooter />
      <CartDrawer />
      <Cursor />
      {!!store.compare.length && location.pathname !== "/compare" && (
        <div className="compare-tray">
          <GitCompareArrows size={17} />
          <span>{store.compare.length} of 4 selected</span>
          <Link to="/compare">Compare products</Link>
          <button
            aria-label="Clear comparison"
            onClick={() => store.setCompare([])}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <div className="reference-ui">
          <Layout />
        </div>
      </StoreProvider>
    </BrowserRouter>
  );
}
