import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight as ArrowUpRight, MoveHorizontal } from "lucide-react";
import { aisles } from "./data";
import useRingMotion from "./useRingMotion";
export const departments = [
  {
    title: (
      <>
        Pocket-sized
        <br />
        <em>flagships</em>
      </>
    ),
    description: "Flagship cameras, titanium frames, all-day silicon.",
    photo: "phone",
    color: "#a7a1f7",
  },
  {
    title: (
      <>
        Silicon that
        <br />
        <em>thinks</em> faster
      </>
    ),
    description: "Workstation power that still fits in a backpack.",
    photo: "laptop",
    color: "#8499ec",
  },
  {
    title: (
      <>
        Silence,
        <br />
        <em>engineered</em>
      </>
    ),
    description: "Quiet when you want it. Detail when you need it.",
    photo: "headphones",
    color: "#d4af6a",
  },
  {
    title: (
      <>
        Time,
        <br />
        <em>re-imagined</em>
      </>
    ),
    description: "Health sensors and notifications, on your wrist.",
    photo: "watch",
    color: "#8cbfae",
  },
  {
    title: (
      <>
        Canvas meets
        <br />
        <em>compute</em>
      </>
    ),
    description: "A sketchbook, a studio and a second screen.",
    photo: "tablet",
    color: "#dc9e9a",
  },
  {
    title: (
      <>
        The <em>details</em> that
        <br />
        matter
      </>
    ),
    description: "Chargers, cables and everything in between.",
    photo: "accessories",
    color: "#8ac4c0",
  },
].map((department, index) => {
  return {
    ...department,
    image: "/assets/nexora/hero-" + department.photo + ".webp",
    imageAlt: [
      "Smartphone with a vibrant display",
      "Close-up of a laptop keyboard",
      "Wireless headphones on a yellow background",
      "Smartwatch with a dark sport band",
      "Tablet and stylus on a desk",
      "Magnetic charger on an orange background",
    ][index],
    surface: ["#e9e6f0", "#e6ecf3", "#e7dcbd", "#e3eae4", "#ede5ee", "#e5edee"][
      index
    ],
  };
});
export default function Ring() {
  const motion = useRingMotion();
  const { active, dragging, choose } = motion;
  const department = departments[active];
  return (
    <section
      ref={motion.heroRef}
      className={"nexora-hero cursor-responsive-ring grain state-" + active}
      onPointerEnter={motion.pointerEnter}
      onPointerMove={motion.pointerMove}
      onPointerLeave={motion.pointerLeave}
      style={{ "--ambient": department.color }}
      aria-label="Interactive 3D product ring"
      aria-roledescription="carousel"
    >
      <div className="hero-atmosphere" />
      <span className="hero-outline" aria-hidden="true">
        {aisles[active]}
      </span>
      <div className="ring-copy" key={active}>
        <div className="mono mono-label category-label">
          <span>{String(active + 1).padStart(2, "0")} / 06</span>
          <span>{aisles[active]}</span>
        </div>
        <h1 className="display">{department.title}</h1>
        <p>{department.description}</p>
        <div className="ring-cta-row">
          <Link
            className="ivory-pill magnetic"
            to={"/shop?category=" + aisles[active]}
          >
            Shop {aisles[active].toLowerCase()}
            <span>
              <ArrowUpRight size={16} />
            </span>
          </Link>
          <a className="browse-departments" href="#departments">
            Browse all 6 categories
          </a>
        </div>
      </div>
      <div
        className={"ring-stage " + (dragging ? "dragging" : "")}
        tabIndex={0}
        aria-label="Move the cursor, drag horizontally, or use arrow keys to rotate products"
        onKeyDown={motion.keyDown}
        onPointerDown={motion.pointerDown}
        onPointerUp={motion.pointerUp}
        onPointerCancel={motion.cancel}
      >
        <div className="orbital orbit-one" />
        <div className="orbital orbit-two" />
        <div className="wire-floor mg-grid" />
        <div className="ring-light" />
        <div className="ring-position">
          <div className="product-ring" ref={motion.ringRef}>
            {departments.map((item, index) => (
              <button
                key={item.photo}
                data-ring-index={index}
                className={"ring-card " + (active === index ? "front" : "")}
                aria-label={"Select " + aisles[index]}
                aria-pressed={active === index}
                style={{
                  "--photo-surface": item.surface,
                  transform:
                    "rotateY(" +
                    index * 60 +
                    "deg) translateZ(var(--ring-radius))",
                }}
                onClick={(event) => {
                  if (event.detail === 0) choose(index);
                }}
              >
                <img className="department-photo" src={item.image} alt={item.imageAlt} draggable="false" />
                <span className="ring-card-edge" />
              </button>
            ))}
          </div>
        </div>
        {[0, 1, 2, 3, 4].map((i) => (
          <i
            className={"ring-particle mg-particle particle-" + i}
            style={{
              animationDuration: 10 + i * 2 + "s",
              animationDelay: -i * 2 + "s",
            }}
            key={i}
          />
        ))}
      </div>
      <div className="ring-categories">
        {aisles.map((aisle, index) => (
          <button
            key={aisle}
            className={active === index ? "active" : ""}
            aria-label={"Show " + aisle}
            aria-pressed={active === index}
            onClick={() => choose(index)}
          >
            <i />
            <span className="mono">{String(index + 1).padStart(2, "0")}</span>
            <b>{aisle}</b>
          </button>
        ))}
        <span className="drag-hint mono">
          <MoveHorizontal size={15} />
          Move cursor or drag
        </span>
      </div>
      <span className="sr-only" role="status">
        {aisles[active] + " selected"}
      </span>
    </section>
  );
}
