import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { model, pose } from "./model";
import { raster } from "./renderer";
import { projects } from "./projects";

import { useState } from "react";
import { useSpring, useTransform, AnimatePresence } from "motion/react";
import { phonePair, studioLights, orbit } from "./artwork";
import { Laptop } from "./Laptop";
const ornaments = orbit();
function HeroArt() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const group = model(-1);
    pose(group, -1, 0, 0);
    const observer = new ResizeObserver(() => {
      const size = Math.min(1730, Math.max(800, canvas.clientWidth * 2.25));
      raster(group, canvas, Math.ceil(size));
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  return <canvas className="hero-art float" ref={ref} aria-hidden="true" />;
}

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

  const [frame, setFrame] = useState(3);
  useEffect(() => {
    if (!reel) return;
    setFrame(3);
    const timers = [2, 1, 0].map((id, i) =>
      setTimeout(() => setFrame(id), 250 + i * 266),
    );
    return () => timers.forEach(clearTimeout);
  }, [reel]);

  const view = reel ? frame : active;
  const x = useSpring(0, { stiffness: 80, damping: 18 }),
    y = useSpring(0, { stiffness: 80, damping: 18 });
  const dx = useTransform(x, [-1, 1], [-13, 13]),
    dy = useTransform(y, [-1, 1], [-10, 10]);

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
      {active < 0 ? (
        <motion.div
          className="stage"
          key={active}
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <HeroArt />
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
    </div>
  );
}
