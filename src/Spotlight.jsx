import React, { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronRight as ArrowUpRight } from "lucide-react";
import { products, money } from "./data";

const flagship = [
  products[6],
  products[14],
  products[17],
  products[16],
  products[15],
];
const clamp = (value, max) => Math.max(0, Math.min(max, value));

export default function Spotlight() {
  const journey = useRef(null);
  const track = useRef(null);
  const progress = useRef(null);
  const metrics = useRef({ pinned: false, distance: 0, header: 0 });
  const drag = useRef(null);
  const scheduleUpdate = useRef(() => {});

  function moveTo(offset) {
    const state = metrics.current;
    const position = clamp(offset, state.distance);
    if (state.pinned) {
      const start =
        window.scrollY +
        journey.current.getBoundingClientRect().top -
        state.header;
      window.scrollTo({ top: start + position, behavior: "instant" });
    } else track.current.scrollTo({ left: position, behavior: "smooth" });
    scheduleUpdate.current();
  }

  useLayoutEffect(() => {
    const wrapper = journey.current;
    const rail = track.current;
    const bar = progress.current;
    const header = document.querySelector(".header");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let active = true;

    function update() {
      frame = 0;
      const state = metrics.current;
      let position = rail.scrollLeft;
      if (state.pinned) {
        position = clamp(
          state.header - wrapper.getBoundingClientRect().top,
          state.distance,
        );
        rail.scrollLeft = position;
      }
      const fraction = state.distance ? position / state.distance : 1;
      wrapper.style.setProperty("--spotlight-progress", String(fraction));
      bar.setAttribute("aria-valuenow", String(Math.round(fraction * 100)));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    scheduleUpdate.current = schedule;

    function measure() {
      if (!active) return;
      const headerHeight = header?.getBoundingClientRect().height || 0;
      const height = Math.max(260, window.innerHeight - headerHeight);
      wrapper.style.setProperty("--spotlight-header", headerHeight + "px");
      wrapper.style.setProperty("--spotlight-height", height + "px");
      const distance = Math.max(0, rail.scrollWidth - rail.clientWidth);
      const pinned = !reduced.matches && distance > 1;
      metrics.current = { pinned, distance, header: headerHeight };
      wrapper.dataset.pinned = String(pinned);
      wrapper.style.height = pinned ? height + distance + "px" : "auto";
      wrapper.querySelector(".spotlight-scroll-hint").textContent = pinned
        ? "Scroll down to explore"
        : "Scroll horizontally to explore";
      schedule();
    }

    function horizontalWheel(event) {
      if (!metrics.current.pinned) return;
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) && !event.shiftKey)
        return;
      event.preventDefault();
      window.scrollBy({
        top: event.deltaX || event.deltaY,
        behavior: "instant",
      });
    }
    function nativeRailScroll() {
      if (!metrics.current.pinned) schedule();
    }
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    if (header) observer.observe(header);
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    rail.addEventListener("scroll", nativeRailScroll, { passive: true });
    rail.addEventListener("wheel", horizontalWheel, { passive: false });
    reduced.addEventListener("change", measure);
    document.fonts?.ready.then(measure);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      rail.removeEventListener("scroll", nativeRailScroll);
      rail.removeEventListener("wheel", horizontalWheel);
      reduced.removeEventListener("change", measure);
      scheduleUpdate.current = () => {};
    };
  }, []);

  return (
    <section
      className="spotlight-journey"
      ref={journey}
      aria-label="Spotlight product collection"
    >
      <div className="flagship-section spotlight-pin">
        <div
          className="flagship-track"
          ref={track}
          tabIndex={0}
          aria-label="Featured products. Scroll down to explore the collection, or use the left and right arrow keys."
          onKeyDown={(event) => {
            if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
            event.preventDefault();
            moveTo(
              track.current.scrollLeft +
                track.current.clientWidth *
                  0.7 *
                  (event.key === "ArrowRight" ? 1 : -1),
            );
          }}
          onFocusCapture={(event) => {
            const card = event.target.closest(".flagship-card");
            if (!card || !metrics.current.pinned) return;
            const cardBounds = card.getBoundingClientRect(),
              railBounds = track.current.getBoundingClientRect();
            if (cardBounds.right > railBounds.right - 25)
              moveTo(
                track.current.scrollLeft +
                  cardBounds.right -
                  railBounds.right +
                  25,
              );
            else if (cardBounds.left < railBounds.left + 25)
              moveTo(
                track.current.scrollLeft +
                  cardBounds.left -
                  railBounds.left -
                  25,
              );
          }}
          onPointerDown={(event) => {
            if (
              event.target.closest("a") ||
              event.pointerType === "touch" ||
              event.button !== 0
            )
              return;
            drag.current = {
              x: event.clientX,
              scroll: track.current.scrollLeft,
            };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (drag.current)
              moveTo(drag.current.scroll - (event.clientX - drag.current.x));
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          <div className="flagship-intro">
            <span className="eyebrow">Spotlight</span>
            <h2 className="section-title">
              Built to be <em>held.</em>
            </h2>
            <p>
              The best of their kind.
              <br />
              Chosen for the way they make you feel.
            </p>
            <span className="mono spotlight-scroll-hint">
              Scroll down to explore
            </span>
          </div>
          {flagship.map((product) => (
            <Link
              to={"/product/" + product.id}
              className="flagship-card"
              key={product.id}
            >
              <img src={product.image} alt={product.name} loading="lazy" />
              <div>
                <h3>{product.name}</h3>
                <p>{product.spec}</p>
                <b>{money(product.price)}</b>
              </div>
              <span>
                <ArrowUpRight size={18} />
              </span>
            </Link>
          ))}
        </div>
        <div
          className="flagship-progress"
          ref={progress}
          role="progressbar"
          aria-label="Spotlight collection progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
        >
          <i />
        </div>
      </div>
    </section>
  );
}
