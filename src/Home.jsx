import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronRight as ArrowUpRight,
  ShieldCheck,
  Truck,
  RefreshCw,
  Headphones,
  Copy,
} from "lucide-react";
import Ring, { departments } from "./Ring";
import Spotlight from "./Spotlight";
import { aisles, products, money, LAUNCH_END } from "./data";
import { ProductRail } from "./components";
import { useStore } from "./Store";
const services = [
  "Ships in 24 hours",
  "Sealed manufacturer warranty",
  "Free express delivery over ₹5,000",
  "7-day replacement",
  "Genuine serial numbers",
  "No-cost EMI on cards",
];
export function Categories() {
  return (
    <section id="departments" className="section bento-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">The departments</span>
          <h2 className="section-title">
            Six aisles. <em>Nothing</em> filler.
          </h2>
        </div>
        <p>
          Pick a department to see every device in it,
          <br />
          with prices and stock from our demo catalogue.
        </p>
      </div>
      <div className="bento-grid">
        {aisles.map((a, i) => (
          <Link
            key={a}
            to={"/shop?category=" + a}
            className={"bento-card bento-" + i}
            style={{ "--photo-surface": departments[i].surface }}
            data-cursor="EXPLORE"
          >
            <img src={departments[i].image} alt={departments[i].imageAlt} />
            <span className="bento-number mono">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <small className="mono">
                {products.filter((p) => p.aisle === i).length} devices
              </small>
              <h3>{a}</h3>
            </div>
            <span className="bento-open">
              <ArrowUpRight size={17} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
export function LaunchOffer() {
  const [now, setNow] = useState(Date.now());
  const store = useStore();
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const seconds = Math.max(
    0,
    Math.floor((Date.parse(LAUNCH_END) - now) / 1000),
  );
  const times = [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
  return (
    <section className="launch-banner">
      <div>
        <span className="eyebrow">NEXORA launch special</span>
        <h2 className="section-title">
          10% off
          <br />
          <em>your first device.</em>
        </h2>
        <p>Get 10% off on your first order. Minimum order ₹5,000.</p>
        <div className="button-row">
          <button
            className="coupon-copy mono"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText("NEXORA10");
                store.notify("NEXORA10 copied.");
              } catch {
                store.notify("Use NEXORA10 in your bag.");
              }
            }}
          >
            NEXORA10 <Copy size={14} />
          </button>
          <Link className="ivory-pill" to="/shop">
            Start shopping{" "}
            <span>
              <ArrowUpRight size={15} />
            </span>
          </Link>
        </div>
      </div>
      <div className="countdown" aria-label="Launch offer countdown">
        {times.map((n, i) => (
          <div key={i}>
            <b>{String(n).padStart(2, "0")}</b>
            <span className="mono">
              {["Days", "Hours", "Minutes", "Seconds"][i]}
            </span>
          </div>
        ))}
        {!seconds && <p>Offer ended</p>}
      </div>
    </section>
  );
}
function Manifesto() {
  const ref = useRef(null),
    [progress, setProgress] = useState(0);
  const text =
    "We carry fewer devices than a marketplace — on purpose. Every one is sourced from the brand, checked against its serial, and shipped sealed with the full warranty. Less scrolling. More certainty.".split(
      " ",
    );
  useEffect(() => {
    let frame;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = ref.current.getBoundingClientRect();
        setProgress(
          Math.max(
            0,
            Math.min(
              1,
              (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.15),
            ),
          ),
        );
      });
    };
    addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      removeEventListener("scroll", update);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <section className="manifesto" ref={ref}>
      <span className="eyebrow">Why we exist</span>
      <div>
        <p>
          {text.map((word, i) => (
            <span
              key={i}
              style={{
                color: i / text.length < progress ? "var(--manifesto-active)" : "var(--manifesto-inactive)",
              }}
            >
              {word}{" "}
            </span>
          ))}
        </p>
        <small>
          Our intended service standard. This development store uses
          demonstration inventory and does not dispatch products.
        </small>
      </div>
      <span className="manifesto-technical mono" aria-hidden="true">
        NXR / CURATED SYSTEMS / EST. 2026
      </span>
    </section>
  );
}
const reviews = [
  [
    "Aarav M.",
    "Ordered the XM6 at 11pm, it was on my desk before lunch the next day. Seal intact, serial matched Sony’s site.",
  ],
  [
    "Isha R.",
    "I came for a laptop. I stayed because there were fewer decisions, and every one felt considered.",
  ],
  [
    "Kabir S.",
    "Seeing the components and power estimate together made planning my next PC much easier.",
  ],
];
export default function Home() {
  const [review, setReview] = useState(0),
    [collection, setCollection] = useState("All devices");
  return (
    <>
      <Ring />
      <div className="ivory-home">
        <section
          className="service-marquee"
          aria-label="Planned service standards"
        >
          <small className="demo-service-label">
            Planned launch services · demonstration store
          </small>
          {[0, 1].map((row) => (
            <div className={"marquee-row row-" + row} key={row}>
              <div
                className={
                  "mg-marquee mg-marquee-slow " + (row ? "mg-marquee-rev" : "")
                }
              >
                {[...services, ...services].map((s, i) => (
                  <span key={i}>
                    {s}
                    <i>+</i>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </section>
        <div className="page-shell">
          <Manifesto />
          <div className="editorial-stats">
            {[
              ["24", "Curated demo devices"],
              ["6", "Curated categories"],
              ["24h", "Planned dispatch window"],
              ["7-day", "Planned replacement policy"],
            ].map(([n, l]) => (
              <div key={n}>
                <b>{n}</b>
                <span>{l}</span>
              </div>
            ))}
          </div>
          <Categories />
          <div className="trending-collection">
            <select
              aria-label="Trending collection"
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
            >
              <option>All devices</option>
              {aisles.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
            <ProductRail
              title={
                <>
                  What people are <em>actually</em> buying.
                </>
              }
              eyebrow="The shortlist · demo popularity"
              items={
                collection === "All devices"
                  ? [
                      products[12],
                      products[0],
                      products[17],
                      products[3],
                      products[15],
                      products[1],
                    ]
                  : products.filter((p) => aisles[p.aisle] === collection)
              }
            />
            <Link className="catalogue-center" to="/shop">
              Explore the complete catalogue <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        <Spotlight />
        <div className="page-shell">
          <LaunchOffer />
          <section className="service-columns">
            {[
              [
                ShieldCheck,
                "Sealed & Genuine",
                "Manufacturer packaging and serial checks are our intended launch standard.",
              ],
              [
                Truck,
                "Express by Default",
                "Express delivery is free above ₹5,000 in our demonstration checkout.",
              ],
              [
                RefreshCw,
                "7-Day Replacement",
                "A planned 7-day policy for eligible devices. See shipping & returns.",
              ],
              [
                Headphones,
                "Humans on Call",
                "Questions deserve a real answer. Send a message to our support inbox.",
              ],
            ].map(([Icon, title, copy]) => (
              <Link to={title === "Humans on Call" ? "/contact" : "/shipping"} key={title}>
                <Icon size={21} />
                <h3>{title}</h3>
                <p>{copy}</p>
              </Link>
            ))}
          </section>
          <section className="testimonials">
            <div>
              <span className="eyebrow">In good company</span>
              {reviews.map(([name], i) => (
                <button
                  className={review === i ? "active" : ""}
                  key={name}
                  onClick={() => setReview(i)}
                >
                  <i />
                  {name}
                </button>
              ))}
            </div>
            <blockquote key={review}>
              <span>“</span>
              {reviews[review][1]}
              <cite>
                {reviews[review][0]}{" "}
                <small>Demonstration testimonial · unverified</small>
              </cite>
            </blockquote>
          </section>
        </div>
      </div>
    </>
  );
}
