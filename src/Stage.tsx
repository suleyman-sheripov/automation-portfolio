import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { model, pose } from "./model";
import { raster, texture } from "./renderer";
import { projects } from "./projects";

function Viewer({ active, zoom }: { active: number; zoom: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const moved = useRef(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current!,
      group = model(active);
    let yaw = 0,
      pitch = 0,
      x = 0,
      y = 0,
      turn = 0,
      tilt = 0,
      drag = false,
      live = true,
      frame = 0,
      settle = 0;
    function draw(preview = false) {
      if (!live) return;
      pose(group, active, yaw, pitch);
      const size = preview
        ? Math.min(el.clientWidth, 650)
        : Math.min(1730, Math.max(800, el.clientWidth * 2.25));
      raster(group, el, Math.ceil(size));
    }
    function redraw() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        draw(true);
      });
      clearTimeout(settle);
      settle = window.setTimeout(() => draw(), 165);
    }
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      cancelAnimationFrame(frame);
      frame = 0;
      clearTimeout(settle);
      el.setPointerCapture(e.pointerId);
      moved.current = false;
      drag = true;
      x = e.clientX;
      y = e.clientY;
      turn = yaw;
      tilt = pitch;
    }
    function move(e: PointerEvent) {
      if (!drag || !el.hasPointerCapture(e.pointerId)) return;
      const dx = e.clientX - x,
        dy = e.clientY - y;
      if (!moved.current && Math.abs(dx) + Math.abs(dy) < 6) return;
      moved.current = true;
      yaw = turn + (dx * 5) / el.clientWidth;
      pitch = Math.max(-0.6, Math.min(0.74, tilt + (dy * 2) / el.clientWidth));
      redraw();
    }
    function end() {
      drag = false;
      if (!moved.current) draw();
    }
    function reset() {
      const home = Math.abs(yaw) + Math.abs(pitch) < 0.01;
      const target = home ? [1.39, 0.77, -0.98, 1.03, 0.57][active + 1] : 0;
      const startYaw = yaw,
        startPitch = pitch,
        startTime = performance.now();
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      function step(now: number) {
        frame = 0;
        const p = reduced
          ? 1
          : Math.min(1, Math.max(0, (now - startTime) / 610));
        const ease = p * p * (3 - 2 * p);
        yaw = startYaw + (target - startYaw) * ease;
        pitch =
          startPitch +
          ((home ? (active === 0 ? 0.29 : active < 0 ? 0.39 : 0.11) : 0) -
            startPitch) *
            ease;
        draw(p < 1);
        if (p < 1) frame = requestAnimationFrame(step);
      }
      frame = requestAnimationFrame(step);
    }
    const keys = new Set<string>();
    group.traverse((o) => {
      if (o.userData.map) keys.add(o.userData.map);
    });
    Promise.allSettled([...keys].map(texture)).then(() => {
      if (live) obs.observe(el);
    });
    const obs = new ResizeObserver(() => draw());
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("lostpointercapture", end);
    const button = el.parentElement!.querySelector("button")!;
    button.addEventListener("click", reset);
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      obs.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("lostpointercapture", end);
      button.removeEventListener("click", reset);
    };
  }, [active, reduced]);
  return (
    <div className="viewer">
      <canvas
        ref={ref}
        className={reduced ? "" : "float"}
        role="img"
        aria-label={
          active < 0
            ? "Хромированный узел"
            : projects[active].title + " · 3D-модель"
        }
        onClick={() => {
          if (!moved.current && active >= 0) zoom();
        }}
      />
      <button
        className="reset"
        aria-label="Сменить ракурс 3D-модели"
        title="Потяните модель для поворота. Нажмите, чтобы сменить ракурс."
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        >
          <path d="M8 8 4 11l4 3M5 11c1-5 16-4 16 1 0 3-5 5-11 4l-4-1" />
        </svg>
        3D
      </button>
    </div>
  );
}

import { useState } from "react";
import { useSpring, useTransform, AnimatePresence } from "motion/react";
import { phonePair, studioLights, orbit } from "./artwork";
import { Laptop } from "./Laptop";
const ornaments = orbit();
function Materials() {
  return (
    <svg
      style={{ position: "absolute" }}
      width="0"
      height="0"
      aria-hidden="true"
    >
      <defs dangerouslySetInnerHTML={{ __html: studioLights }} />
      <defs>
        <linearGradient id="key" x2="0" y2="1">
          <stop stopColor="#24242c" />
          <stop offset="1" stopColor="#131319" />
        </linearGradient>
        <pattern id="mesh" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.3" fill="#24242c" />
        </pattern>
        <clipPath id="panel">
          <rect width="1000" height="625" rx="14" />
        </clipPath>
      </defs>
    </svg>
  );
}

type Props = {
  sequence: number;
  active: number;
  direction: number;
  zoom: () => void;
  reel: boolean;
};
export function Stage({ active, direction, zoom, reel, sequence }: Props) {
  const reduced = useReducedMotion();
  const [interactive, toggle] = useState(false);
  const [frame, setFrame] = useState(3);
  useEffect(() => {
    if (!reel) return;
    setFrame(3);
    const timers = [2, 1, 0].map((id, i) =>
      setTimeout(() => setFrame(id), 250 + i * 266),
    );
    return () => timers.forEach(clearTimeout);
  }, [reel]);
  useEffect(() => toggle(false), [active]);
  const view = reel ? frame : active;
  const x = useSpring(0, { stiffness: 80, damping: 18 }),
    y = useSpring(0, { stiffness: 80, damping: 18 });
  const dx = useTransform(x, [-1, 1], [-13, 13]),
    dy = useTransform(y, [-1, 1], [-10, 10]);
  const real = active < 0 || interactive;
  return (
    <div
      className="scene"
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const b = e.currentTarget.getBoundingClientRect();
        x.set((2 * (e.clientX - b.left)) / b.width - 1);
        y.set((2 * (e.clientY - b.top)) / b.height - 1);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <Materials />
      <motion.div
        className="drift"
        style={{ x: dx, y: dy }}
        dangerouslySetInnerHTML={{ __html: ornaments }}
      />
      {real ? (
        <motion.div
          className="stage"
          key={active}
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Viewer active={active} zoom={zoom} />
        </motion.div>
      ) : (
        <button
          className="mockups"
          aria-label={"Все экраны · " + projects[active].title}
          onClick={() => zoom()}
        >
          <AnimatePresence initial={false} custom={direction}>
            <motion.span
              key={sequence + "-" + view}
              className="slot"
              custom={direction}
              variants={{
                enter: (d: number) => ({
                  y: d * 88 + "%",
                  opacity: 0,
                  scale: 0.9,
                }),
                show: { y: "0%", opacity: 1, scale: 1 },
                exit: (d: number) => ({
                  y: -d * 88 + "%",
                  opacity: 0,
                  scale: 0.9,
                }),
              }}
              initial="enter"
              animate="show"
              exit="exit"
              transition={{
                duration: reduced ? 0 : reel ? 0.33 : 0.58,
                ease: [0.23, 0.69, 0.19, 1],
              }}
            >
              {view === 0 ? (
                <svg
                  className="art"
                  viewBox="0 0 920 815"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: phonePair }}
                />
              ) : view === 3 ? (
                <span className="duo">
                  <span className="back">
                    <Laptop view={2} x={x} y={y} src="catalog" />
                  </span>
                  <span className="front">
                    <Laptop view={1} x={x} y={y} src="team" />
                  </span>
                </span>
              ) : (
                <Laptop
                  view={view === 1 ? 1 : 2}
                  x={x}
                  y={y}
                  src={projects[view].screens[0][0]}
                />
              )}
            </motion.span>
          </AnimatePresence>
        </button>
      )}
      {active >= 0 && !reel && (
        <button className="mode" onClick={() => toggle(!interactive)}>
          {interactive ? "← К макетам" : "⟳  Вращать в 3D"}
        </button>
      )}
    </div>
  );
}
