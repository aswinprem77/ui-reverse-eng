import { useEffect, useRef, useState } from "react";

const sector = 60;
const wrap = (index) => ((index % 6) + 6) % 6;
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

export default function useRingMotion() {
  const heroRef = useRef(null);
  const ringRef = useRef(null);
  const pointer = useRef(null);
  const hover = useRef(null);
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  const motion = useRef({
    angle: 0,
    target: 0,
    tilt: 0,
    targetTilt: 0,
    panX: 0,
    panY: 0,
    targetPanX: 0,
    targetPanY: 0,
    frame: 0,
    time: 0,
    reduced: false,
    fine: false,
    active: 0,
  });

  function paint() {
    const state = motion.current;
    if (ringRef.current) {
      ringRef.current.style.transform =
        "rotateX(" + state.tilt + "deg) rotateY(" + state.angle + "deg)";
    }
    if (heroRef.current) {
      heroRef.current.style.setProperty("--ring-pan-x", state.panX + "px");
      heroRef.current.style.setProperty("--ring-pan-y", state.panY + "px");
    }
    const index = wrap(Math.round(-state.angle / sector));
    if (state.active !== index) {
      state.active = index;
      setActive(index);
    }
  }

  function frame(time) {
    const state = motion.current;
    const elapsed = state.time ? Math.min(40, time - state.time) : 16;
    state.time = time;
    const ease = 1 - Math.exp(-elapsed / (pointer.current?.moved ? 38 : 90));
    const pairs = [
      ["angle", "target"],
      ["tilt", "targetTilt"],
      ["panX", "targetPanX"],
      ["panY", "targetPanY"],
    ];
    let moving = false;
    for (const [current, target] of pairs) {
      state[current] += (state[target] - state[current]) * ease;
      if (Math.abs(state[target] - state[current]) > 0.015) moving = true;
      else state[current] = state[target];
    }
    paint();
    state.frame = moving ? requestAnimationFrame(frame) : 0;
    if (!moving) state.time = 0;
  }

  function animate() {
    const state = motion.current;
    if (state.reduced) {
      cancelAnimationFrame(state.frame);
      state.frame = 0;
      state.angle = state.target;
      state.tilt = state.panX = state.panY = 0;
      paint();
    } else if (!state.frame) state.frame = requestAnimationFrame(frame);
  }

  function choose(index) {
    const state = motion.current;
    const nearest = Math.round(-state.target / sector);
    const delta = ((index - wrap(nearest) + 9) % 6) - 3;
    state.target = -(nearest + delta) * sector;
    animate();
  }

  function settle() {
    const state = motion.current;
    state.target = Math.round(state.target / sector) * sector;
    state.targetTilt = state.targetPanX = state.targetPanY = 0;
    animate();
  }

  function pointerMove(event) {
    const state = motion.current;
    const press = pointer.current;
    if (press) {
      if (event.pointerId !== press.id) return;
      const dx = event.clientX - press.x,
        dy = event.clientY - press.y;
      if (press.moved || (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy))) {
        if (!press.moved) {
          press.moved = true;
          setDragging(true);
        }
        state.target = press.angle + dx * 0.5;
        animate();
      }
      return;
    }
    if (event.pointerType !== "mouse" || !state.fine || state.reduced) return;
    const previous = hover.current;
    hover.current = { x: event.clientX, y: event.clientY };
    // Leave shopping links and category controls steady while they are targeted.
    if (event.target.closest("a, button:not(.ring-card), input, select"))
      return;
    const rect = heroRef.current.getBoundingClientRect();
    if (previous)
      state.target += ((event.clientX - previous.x) * 360) / rect.width;
    const x = clamp((event.clientX - rect.left) / rect.width - 0.5, 0.5);
    const y = clamp((event.clientY - rect.top) / rect.height - 0.5, 0.5);
    state.targetTilt = -y * 7;
    state.targetPanX = x * 14;
    state.targetPanY = y * 10;
    animate();
  }

  function pointerDown(event) {
    if (
      pointer.current ||
      event.isPrimary === false ||
      (event.pointerType === "mouse" && event.button !== 0)
    )
      return;
    pointer.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      angle: motion.current.target,
      moved: false,
      index: event.target.closest("[data-ring-index]")?.dataset.ringIndex,
    };
    hover.current = null;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pointerUp(event) {
    const press = pointer.current;
    if (!press || press.id !== event.pointerId) return;
    pointer.current = null;
    hover.current = { x: event.clientX, y: event.clientY };
    setDragging(false);
    if (!press.moved && press.index != null) choose(Number(press.index));
    else settle();
  }

  function cancel() {
    pointer.current = null;
    hover.current = null;
    setDragging(false);
    settle();
  }

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    function preferences() {
      motion.current.reduced = reduced.matches;
      motion.current.fine = fine.matches;
      hover.current = null;
      settle();
    }
    function visibility() {
      if (document.hidden) {
        cancelAnimationFrame(motion.current.frame);
        motion.current.frame = 0;
        motion.current.time = 0;
        pointer.current = null;
        hover.current = null;
        setDragging(false);
      } else settle();
    }
    preferences();
    reduced.addEventListener("change", preferences);
    fine.addEventListener("change", preferences);
    window.addEventListener("blur", cancel);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(motion.current.frame);
      motion.current.frame = 0;
      reduced.removeEventListener("change", preferences);
      fine.removeEventListener("change", preferences);
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return {
    active,
    dragging,
    heroRef,
    ringRef,
    choose,
    pointerMove,
    pointerDown,
    pointerUp,
    cancel,
    pointerEnter(event) {
      hover.current = { x: event.clientX, y: event.clientY };
    },
    pointerLeave() {
      hover.current = null;
      if (!pointer.current) settle();
    },
    keyDown(event) {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const nearest = Math.round(-motion.current.target / sector);
      motion.current.target =
        -(nearest + (event.key === "ArrowRight" ? 1 : -1)) * sector;
      animate();
    },
  };
}
