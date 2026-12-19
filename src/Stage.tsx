import { motion, useReducedMotion } from "motion/react";
import { projects } from "./projects";

import { useSpring, useTransform } from "motion/react";
import { phonePair, studioLights, orbit } from "./artwork";
import { Laptop, Keyboard } from "./Laptop";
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
        <g id="keyboard">
          <Keyboard />
        </g>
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
  active: number;
  direction: number;
  zoom: () => void;
};
export function Stage({ active, direction, zoom }: Props) {
  const reduced = useReducedMotion();

  const view = active;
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
      <button
        className="mockups"
        aria-label={"Все экраны · " + projects[active].title}
        onClick={() => zoom()}
      >
        <motion.span
          key={view === 0 ? "mobile" : "desktop"}
          className="slot"
          initial={reduced ? false : { opacity: 0.68, y: direction * 17 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.23, 0.69, 0.19, 1] }}
        >
          {view === 0 ? (
            <span className="task-devices">
              <span className="lesson">
                <Laptop view={2} x={x} y={y} src="lesson" />
              </span>
              <span className="handsets">
                <svg
                  className="art"
                  viewBox="0 0 920 815"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: phonePair }}
                />
              </span>
            </span>
          ) : (
            <span className="duo">
              <span className="back">
                <Laptop
                  view={2}
                  x={x}
                  y={y}
                  src={projects[view].screens[1][0]}
                />
              </span>
              <span className="front">
                <Laptop
                  view={1}
                  x={x}
                  y={y}
                  src={projects[view].screens[0][0]}
                />
              </span>
            </span>
          )}
        </motion.span>
      </button>
    </div>
  );
}
