import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { allProducts, products, resolveVariant, cartTotals } from "./data";
import { api } from "./api";
const Store = createContext(null);
export function useLocal(key, fallback, revision) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  const editValue = useCallback((update) => {
    if (revision) revision.current[key] = (revision.current[key] || 0) + 1;
    setValue(update);
  }, [key, revision]);
  return [value, editValue, setValue];
}
export function StoreProvider({ children }) {
  const revision = useRef({});
  const [bag, setBag, hydrateBag] = useLocal("nexora-bag", {}, revision);
  const [wishlist, setWishlist, hydrateWishlist] = useLocal("nexora-wishlist", [], revision);
  const [compare, setCompare] = useLocal("nexora-compare", []);
  const [recent, setRecent, hydrateRecent] = useLocal("nexora-recent", [], revision);
  const [choices, setChoices, hydrateChoices] = useLocal("nexora-build", {}, revision);
  const [code, setCode] = useLocal("nexora-offer", "");
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [builds, setBuilds] = useState([]);
  const [authLoading, setAuthLoading] = useState(true);
  const [preferencesReady, setPreferencesReady] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [delivery, setDelivery] = useState("standard");
  const [inventory, setInventory] = useState({});
  const [paymentMode, setPaymentMode] = useState("demo");
  const [toast, setToast] = useState("");
  const syncVersion = useRef(0);
  async function loadUser(user, hydrate = true, baseline = { ...revision.current }) {
    setPreferencesReady(false);
    setProfile(user);
    if (user) {
      let previousOwner = null;
      try { previousOwner = localStorage.getItem("nexora-state-owner"); } catch {}
      const [prefs, orderData, buildData] = await Promise.all([
        api("/preferences"),
        api("/orders"),
        api("/builds"),
      ]);
      const data = prefs.data;
      const differentAccount = previousOwner && previousOwner !== user.id;
      // An in-flight response must not overwrite edits made since the request.
      // A guest's bag follows them through sign-in; another account's state does not.
      const canHydrate = (key) => hydrate && (differentAccount || revision.current[key] === baseline[key]);
      const guest = !previousOwner;
      if (canHydrate("nexora-bag")) hydrateBag(guest ? { ...(data.bag || {}), ...bag } : data.bag || {});
      if (canHydrate("nexora-wishlist")) hydrateWishlist(guest ? [...new Set([...(data.wishlist || []), ...wishlist])] : data.wishlist || []);
      if (canHydrate("nexora-recent")) hydrateRecent(guest ? [...new Set([...recent, ...(data.recent || [])])].slice(0, 8) : data.recent || []);
      if (canHydrate("nexora-build")) hydrateChoices(guest ? { ...(data.choices || {}), ...choices } : data.choices || {});
      try { localStorage.setItem("nexora-state-owner", user.id); } catch {}
      setOrders(orderData.orders);
      setBuilds(buildData.builds);
    } else {
      try {
        if (localStorage.getItem("nexora-state-owner")) {
          hydrateBag({}); hydrateWishlist([]); hydrateRecent([]); hydrateChoices({});
          localStorage.removeItem("nexora-state-owner");
        }
      } catch {}
      setOrders([]);
      setBuilds([]);
    }
    setPreferencesReady(true);
    setAuthLoading(false);
  }
  async function refreshUser() {
    const result = await api("/auth/me");
    await loadUser(result.user, !profile);
  }
  async function refreshInventory() {
    const data = await api("/catalogue");
    setInventory(
      Object.fromEntries(data.inventory.map((item) => [item.sku, item.stock])),
    );
  }
  useEffect(() => {
    let active = true;
    const baseline = { ...revision.current };
    api("/auth/me")
      .then((data) => {
        if (active) return loadUser(data.user, true, baseline);
      })
      .catch(() => {
        if (active) {
          setAuthLoading(false);
          setToast("Account service is unavailable. Browsing still works.");
        }
      });
    refreshInventory().catch(() => {});
    api("/health")
      .then((data) => setPaymentMode(data.payment))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!profile || !preferencesReady) return;
    const version = ++syncVersion.current;
    const timer = setTimeout(
      () =>
        api("/preferences", {
          method: "PUT",
          body: { bag, wishlist, recent, choices },
        }).catch(() => {
          if (version === syncVersion.current)
            setToast(
              "Your changes are saved in this browser. Account sync will retry on your next change.",
            );
        }),
      450,
    );
    return () => clearTimeout(timer);
  }, [bag, wishlist, recent, choices, profile?.id, preferencesReady]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  const cart = Object.entries(bag).flatMap(([key, row]) => {
    const [id, variant = "base"] = key.split(":");
    const product =
      resolveVariant(id, variant) ||
      allProducts.find((item) => item.group && item.id === id);
    return product && row.qty > 0 ? [{ ...product, key, qty: row.qty }] : [];
  });
  const totals = cartTotals(cart, code, {
    hasOrdered: orders.length > 0,
    express: delivery === "express",
  });
  function add(items, qty = 1) {
    const quantityToAdd = Math.max(1, Math.min(20, Math.floor(qty)));
    const addable = items.flatMap((item) => {
      const key =
        item.key ||
        item.cartKey ||
        (item.group ? item.id : item.id + ":" + (item.variantId || "base"));
      const stock = inventory[key] ?? item.stock ?? 20;
      return item.available && stock > 0 ? [{ key, stock }] : [];
    });
    if (!addable.length) {
      setToast("This selection is currently out of stock.");
      return false;
    }
    setBag((previous) => {
      const next = { ...previous };
      for (const { key, stock } of addable) {
        next[key] = {
          qty: Math.min(20, stock, (next[key]?.qty || 0) + quantityToAdd),
        };
      }
      return next;
    });
    setDrawer(true);
    setToast(
      items.length > 1 ? "Your build has been added." : "Added to your bag.",
    );
    return true;
  }
  function quantity(key, delta) {
    setBag((previous) => {
      const next = {
        ...previous,
        [key]: {
          qty: Math.min(
            20,
            inventory[key] ?? 20,
            (previous[key]?.qty || 0) + delta,
          ),
        },
      };
      if (next[key].qty <= 0) delete next[key];
      return next;
    });
  }
  function toggleWishlist(id) {
    setWishlist((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  }
  function toggleCompare(id) {
    const candidate = allProducts.find((p) => p.id === id);
    if (!candidate) return;
    if (compare.includes(id)) {
      setCompare((previous) => previous.filter((item) => item !== id));
      return;
    }
    const first = allProducts.find((p) => p.id === compare[0]);
    if (
      first &&
      (first.group
        ? first.group !== candidate.group
        : first.aisle !== candidate.aisle)
    ) {
      setToast(
        "Compare products within the same category. Clear your current comparison first.",
      );
      return;
    }
    if (compare.length >= 4) {
      setToast("Compare up to four products at a time.");
      return;
    }
    setCompare((previous) => [...previous, id]);
  }
  async function logout() {
    await api("/auth/logout", { method: "POST", body: {} });
    setProfile(null);
    setOrders([]);
    setBuilds([]);
    setBag({});
    setWishlist([]);
    setRecent([]);
    setChoices({});
    setCode("");
    setPreferencesReady(false);
    try { localStorage.removeItem("nexora-state-owner"); } catch {}
  }
  const value = {
    cart,
    add,
    quantity,
    setBag,
    wishlist,
    toggleWishlist,
    compare,
    toggleCompare,
    setCompare,
    recent,
    setRecent,
    choices,
    setChoices,
    code,
    setCode,
    profile,
    orders,
    setOrders,
    builds,
    setBuilds,
    authLoading,
    refreshUser,
    logout,
    inventory,
    refreshInventory,
    paymentMode,
    drawer,
    setDrawer,
    delivery,
    setDelivery,
    totals,
    notify: setToast,
  };
  return (
    <Store.Provider value={value}>
      {children}
      <div className={"toast " + (toast ? "visible" : "")} role="status">
        {toast}
      </div>
    </Store.Provider>
  );
}
export const useStore = () => useContext(Store);
