import React from "react";
import { Link, useParams } from "react-router-dom";
import { GitCompareArrows, ShieldCheck } from "lucide-react";
import { allParts, componentGroups, money } from "./data";
import { Empty, PageTitle } from "./components";
import { useStore } from "./Store";

export default function ComponentDetail() {
  const { id } = useParams();
  const store = useStore();
  const part = allParts.find((item) => item.id === id);
  if (!part)
    return (
      <div className="page-shell">
        <Empty title="This component is unavailable.">
          Explore the PC studio for available parts.
        </Empty>
      </div>
    );
  const group = componentGroups.find((item) => item.id === part.group);
  const fields = [
    ["Socket", part.socket],
    ["Memory generation", part.memory],
    ["RAM capacity", part.capacityGB && part.capacityGB + " GB"],
    ["Memory modules", part.modules],
    ["Storage interface", part.interface],
    ["Motherboard form factor", part.size],
    ["Cooler height", part.height && part.height + " mm"],
    ["Power supply capacity", part.capacity && part.capacity + " W"],
    ["Estimated component power", part.watts + " W"],
  ].filter(([, value]) => value !== undefined && value !== null);
  const available = (store.inventory[id] ?? part.stock) > 0;
  return (
    <div className="page-shell">
      <div className="breadcrumbs">
        <Link to="/builder">PC studio</Link>
        <span>/</span>
        {group.name}
      </div>
      <section className="product-detail">
        <div className="detail-photo component-product-photo">
          <img src={part.image} alt={part.name} />
          <span>Representative product-family image</span>
        </div>
        <div className="detail-info">
          <span className="eyebrow">
            {part.brand} / {group.name}
          </span>
          <h1>{part.name}</h1>
          <p>{part.spec}</p>
          <div className="price-row">
            <strong>{money(part.price)}</strong>
          </div>
          <p className={"availability " + (available ? "" : "unavailable")}>
            {available
              ? "In stock in the demonstration catalogue"
              : "Out of stock"}
          </p>
          <div className="button-row">
            <button
              className="button btn-primary primary"
              disabled={!available}
              onClick={() => store.add([part])}
            >
              Add component to bag
            </button>
            <Link
              className="button btn-secondary secondary"
              to={"/builder?component=" + part.group}
            >
              Choose in PC builder
            </Link>
          </div>
          <button
            className="text-link detail-compare"
            onClick={() => store.toggleCompare(id)}
          >
            <GitCompareArrows size={16} />
            {store.compare.includes(id)
              ? "Remove from comparison"
              : "Compare components"}
          </button>
          <div className="detail-note">
            <ShieldCheck size={18} />
            <p>
              The PC builder checks supplied specifications and identifies
              information that still needs verification.
            </p>
          </div>
        </div>
      </section>
      <section className="specifications">
        <h2>The component details.</h2>
        <dl>
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="muted">
          Power estimates are planning values. Exact board revisions, BIOS,
          included cables and manufacturer warranty terms should be confirmed
          before purchasing.
        </p>
      </section>
    </div>
  );
}
