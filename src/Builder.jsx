import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Check,
  Plus,
  X,
  RotateCcw,
  Zap,
  ShieldCheck,
  CircleAlert,
  Maximize2,
} from "lucide-react";
import { componentGroups, getBuild, compatibility, money } from "./data";
import { useLocal, useStore } from "./Store";
import { api } from "./api";
import { PageTitle, partIcons, Dialog } from "./components";
export default function Builder() {
  const store = useStore();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(""),
    [sort, setSort] = useState("price"),
    [compatibleOnly, setCompatibleOnly] = useState(false),
    [saving, setSaving] = useState(false),
    [saveName, setSaveName] = useState("My NEXORA build"),
    [detail, setDetail] = useState(null);
  const [budget, setBudget] = useLocal("nexora-build-budget", 100000);
  useEffect(() => {
    const shared = params.get("build");
    if (shared) {
      try {
        const choices = JSON.parse(decodeURIComponent(atob(shared)));
        const valid = Object.fromEntries(
          componentGroups.flatMap((g) =>
            g.options.some((p) => p.id === choices[g.id])
              ? [[g.id, choices[g.id]]]
              : [],
          ),
        );
        store.setChoices(valid);
      } catch {
        store.notify("This shared build link is invalid.");
      }
    }
  }, []);
  function exportBuild() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            name: saveName,
            choices: store.choices,
            components: getBuild(store.choices),
            checks: compatibility(store.choices),
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nexora-build.json";
    a.click();
    URL.revokeObjectURL(url);
  }
  async function shareBuild() {
    const url =
      location.origin +
      "/builder?build=" +
      encodeURIComponent(
        btoa(encodeURIComponent(JSON.stringify(store.choices))),
      );
    try {
      await navigator.clipboard.writeText(url);
      store.notify("Build link copied.");
    } catch {
      setDetail({ name: "Share your build", spec: url });
    }
  }

  const [active, setActive] = useState(() =>
    componentGroups.some((group) => group.id === params.get("component"))
      ? params.get("component")
      : "cpu",
  );
  const activeIndex = componentGroups.findIndex((group) => group.id === active);
  useEffect(() => {
    setQuery("");
  }, [active]);
  const [summary, setSummary] = useState(false);
  const [reset, setReset] = useState(false);
  const selected = getBuild(store.choices);
  const group = componentGroups.find((group) => group.id === active);
  const checked = compatibility(store.choices);
  const total = selected.reduce((sum, part) => sum + part.price, 0);
  function remove(id) {
    store.setChoices((previous) => {
      const next = { ...previous };
      delete next[id];
      return next;
    });
  }
  function addBuild() {
    store.add(selected);
  }
  const options = group.options
    .filter(
      (p) =>
        p.name.toLowerCase().includes(query.toLowerCase()) &&
        (!compatibleOnly ||
          !compatibility({ ...store.choices, [group.id]: p.id }).issues.length),
    )
    .sort((a, b) => (sort === "high" ? b.price - a.price : a.price - b.price));
  const summaryContent = (expanded = false) => (
    <>
      <div className="build-progress">
        <span>{selected.length} of 8 components</span>
        <b>{Math.round((selected.length / 8) * 100)}%</b>
      </div>
      <div className="progress-track">
        <i style={{ width: (selected.length / 8) * 100 + "%" }} />
      </div>
      <div className="build-selection">
        {selected.length ? (
          selected.map((part) => (
            <div className="summary-part" key={part.id}>
              <img src={part.image} alt="" />
              <div>
                <small>
                  {
                    componentGroups.find((group) => group.id === part.group)
                      .name
                  }
                </small>
                <b>{part.name}</b>
                <span>{money(part.price)}</span>
              </div>
              <button
                className="icon-button"
                aria-label={"Remove " + part.name}
                onClick={() => remove(part.group)}
              >
                <X size={14} />
              </button>
            </div>
          ))
        ) : (
          <div className="build-placeholder">
            <Plus size={25} />
            <p>
              Your build starts with
              <br />
              one great component.
            </p>
          </div>
        )}
      </div>
      <div
        className={"compatibility " + (checked.issues.length ? "warning" : "")}
      >
        {checked.issues.length ? (
          <CircleAlert size={16} />
        ) : (
          <ShieldCheck size={17} />
        )}
        <span>
          {checked.issues.length
            ? checked.issues[0]
            : selected.length
              ? "No conflicts in selected specifications"
              : "Compatibility checked as you build"}
        </span>
      </div>
      <div className="power-summary">
        <div>
          <span>
            <Zap size={14} />
            Estimated power
          </span>
          <b>
            {checked.watts}
            <small> W</small>
          </b>
        </div>
        <small>Recommended PSU capacity ≥ {checked.recommended || "—"} W</small>
      </div>
      {checked.unknown.map((message) => (
        <p className="unverified" key={message}>
          Compatibility not verified · {message}
        </p>
      ))}
      <div className="budget-track">
        <div className="budget-heading">
          <span>Build budget</span>
          {!expanded && (
            <button
              type="button"
              className="icon-button budget-expand"
              aria-label="Expand budget and build summary"
              aria-haspopup="dialog"
              onClick={() => setSummary(true)}
            >
              <Maximize2 size={17} />
            </button>
          )}
        </div>
        <label>
          <span className="sr-only">Build budget</span>
          <input
            aria-label="Build budget"
            type="number"
            min="1000"
            step="1000"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
          />
        </label>
        <p className={total > budget ? "form-error" : ""}>
          {money(Math.abs(budget - total))}{" "}
          {total > budget ? "over budget" : "remaining"}
        </p>
      </div>
      <div className="build-total">
        <span>Build total</span>
        <strong>{money(total)}</strong>
      </div>
      <button
        className="button btn-primary primary full"
        disabled={selected.length !== 8 || !!checked.issues.length}
        onClick={addBuild}
      >
        Add {selected.length === 8 ? "build" : "selected parts"} to bag
      </button>
      <div className="build-tools">
        <button onClick={() => setSaving(true)} disabled={!selected.length}>
          Save build
        </button>
        <button onClick={shareBuild} disabled={!selected.length}>
          Share build
        </button>
        <button onClick={exportBuild} disabled={!selected.length}>
          Export JSON
        </button>
        <Link to="/saved-builds">Saved builds</Link>
      </div>
      <Link className="text-link centered" to="/cart">
        View your bag
      </Link>
    </>
  );
  return (
    <div className="page-shell builder-page">
      <PageTitle
        eyebrow="The PC studio"
        title={
          <>
            Build something <em>extraordinary.</em>
          </>
        }
      >
        Your components. Your performance. Your machine.
      </PageTitle>
      <div className="builder-topline">
        <div>
          <span className="status-dot" />
          <b>Custom build</b>
          <span>AM5 / DDR5 platform</span>
        </div>
        <button
          className="text-link"
          disabled={!selected.length}
          onClick={() => setReset(true)}
        >
          <RotateCcw size={14} />
          Reset build
        </button>
      </div>
      <div className="configurator">
        <div className="mobile-build-step">
          <span className="mono">
            Step {activeIndex + 1} / {componentGroups.length}
          </span>
          <b>{group.name}</b>
          <span>{selected.length} selected</span>
        </div>
        <aside className="component-tabs">
          <h2>Components</h2>
          {componentGroups.map((item) => {
            const Icon = partIcons[item.icon];
            return (
              <button
                key={item.id}
                className={active === item.id ? "active" : ""}
                onClick={() => setActive(item.id)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {store.choices[item.id] && (
                  <Check size={15} className="part-check" />
                )}
              </button>
            );
          })}
        </aside>
        <section className="component-options">
          <div className="component-title">
            <div>
              <span className="eyebrow">Choose your component</span>
              <h2>{group.name}</h2>
            </div>
            <span>{options.length} options</span>
          </div>
          <div className="component-filters">
            <input
              placeholder="Search components"
              aria-label="Search components"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              aria-label="Component sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="price">Price low to high</option>
              <option value="high">Price high to low</option>
            </select>
            <label>
              <input
                type="checkbox"
                checked={compatibleOnly}
                onChange={(e) => setCompatibleOnly(e.target.checked)}
              />
              No known conflicts only
            </label>
          </div>
          {options.map((part) => {
            const chosen = store.choices[group.id] === part.id;
            return (
              <article
                className={"component-card " + (chosen ? "chosen" : "")}
                key={part.id}
              >
                <div className="component-photo">
                  <img src={part.image} alt={part.name} />
                </div>
                <div className="component-description">
                  <span className="eyebrow">{part.name.split(" ")[0]}</span>
                  <h3>{part.name}</h3>
                  <p>{part.spec}</p>
                  <span className="part-compatible">
                    <ShieldCheck size={13} />
                    {compatibility({ ...store.choices, [group.id]: part.id })
                      .issues.length
                      ? "Conflicting specification"
                      : "No known specification conflict"}
                  </span>
                  <div className="part-tools">
                    <button onClick={() => setDetail(part)}>Details</button>
                    <button onClick={() => store.toggleCompare(part.id)}>
                      Compare
                    </button>
                  </div>
                  <div>
                    <strong>{money(part.price)}</strong>
                    <button
                      className={"button " + (chosen ? "secondary" : "primary")}
                      onClick={() =>
                        chosen
                          ? remove(group.id)
                          : store.setChoices((previous) => ({
                              ...previous,
                              [group.id]: part.id,
                            }))
                      }
                    >
                      {chosen ? (
                        <>
                          <Check size={15} />
                          Selected
                        </>
                      ) : (
                        <>
                          <Plus size={15} />
                          Select
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
          {!options.length && (
            <div className="component-empty">
              <h3>No components match.</h3>
              <p>Adjust your search or compatibility filter.</p>
              <button
                className="text-link"
                onClick={() => {
                  setQuery("");
                  setCompatibleOnly(false);
                }}
              >
                Clear component filters
              </button>
            </div>
          )}
          <div className="component-note">
            <ShieldCheck size={18} />
            <p>
              Checks cover socket, memory type, physical clearance, and
              estimated power headroom. BIOS support and exact board connectors
              should be confirmed before ordering. Images represent component
              families.
            </p>
          </div>
          <div className="component-step-controls">
            <button
              className="button btn-secondary secondary"
              disabled={activeIndex === 0}
              onClick={() => setActive(componentGroups[activeIndex - 1].id)}
            >
              Previous component
            </button>
            <button
              className="button btn-secondary secondary"
              onClick={() =>
                activeIndex === componentGroups.length - 1
                  ? setSummary(true)
                  : setActive(componentGroups[activeIndex + 1].id)
              }
            >
              {activeIndex === componentGroups.length - 1
                ? "Review build"
                : "Next component"}
            </button>
          </div>
        </section>
        <aside className="build-summary">
          <div className="summary-heading">
            <h2>Your build</h2>
            <button className="text-link" onClick={() => setSummary(true)}>
              Review
            </button>
          </div>
          {summaryContent()}
        </aside>
      </div>
      {saving && (
        <Dialog title="Save your build" onClose={() => setSaving(false)}>
          {store.profile ? (
            <form
              className="profile-form"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await api("/builds", {
                    method: "POST",
                    body: { name: saveName, choices: store.choices },
                  });
                  await store.refreshUser();
                  setSaving(false);
                  store.notify("Build saved to your account.");
                } catch (e) {
                  store.notify(e.message);
                }
              }}
            >
              <label>
                Build name
                <input
                  required
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                />
              </label>
              <button className="button btn-primary primary">Save build</button>
            </form>
          ) : (
            <Link className="button btn-primary primary" to="/login?next=/builder">
              Sign in to save
            </Link>
          )}
        </Dialog>
      )}
      {detail && (
        <Dialog title={detail.name} onClose={() => setDetail(null)}>
          {detail.image && (
            <img
              className="component-detail-image"
              src={detail.image}
              alt={detail.name}
            />
          )}
          <p>{detail.spec}</p>
          {detail.price && <b>{money(detail.price)}</b>}
        </Dialog>
      )}
      {summary && (
        <Dialog className="build-summary-expanded" title="Your build, in focus." onClose={() => setSummary(false)}>
          {summaryContent(true)}
        </Dialog>
      )}
      {reset && (
        <Dialog title="Start a fresh build?" onClose={() => setReset(false)}>
          <p>Your current component selections will be cleared.</p>
          <div className="button-row">
            <button
              className="button btn-secondary secondary"
              onClick={() => setReset(false)}
            >
              Keep building
            </button>
            <button
              className="button btn-primary primary"
              onClick={() => {
                store.setChoices({});
                setReset(false);
              }}
            >
              Reset build
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
