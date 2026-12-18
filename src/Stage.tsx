import {
  AnimatePresence,
  motion,
  useSpring,
  useTransform,
  useReducedMotion,
} from "motion/react";
import { useEffect, useState } from "react";
import {
  phonePair,
  studioLights,
  orbit,
  displayContent,
  phoneDetail,
  mobilePhoneDetail,
} from "./artwork";
import { Laptop } from "./Laptop";
const ornaments = orbit();
const variants = {
  enter: (d: number) => ({ y: d * 99 + "%", opacity: 0, scale: 0.94 }),
  show: { y: "0%", opacity: 1, scale: 1 },
  exit: (d: number) => ({ y: -d * 99 + "%", opacity: 0, scale: 0.94 }),
};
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
          <rect width="1000" height="620" rx="14" />
        </clipPath>
      </defs>
    </svg>
  );
}
type Props = {
  active: number;
  intro: boolean;
  direction: number;
  zoom: () => void;
};
export function Stage({ active, intro, direction, zoom }: Props) {
  const reduced = useReducedMotion();
  const x = useSpring(0, { stiffness: 80, damping: 18 }),
    y = useSpring(0, { stiffness: 80, damping: 18 });
  const dx = useTransform(x, [-1, 1], [-11, 11]),
    dy = useTransform(y, [-1, 1], [-9, 9]);
  const [frame, setFrame] = useState(1);
  useEffect(() => {
    if (!intro) return;
    const timers = [
      window.setTimeout(() => setFrame(2), 1500),
      window.setTimeout(() => setFrame(0), 1830),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [intro]);
  const view = intro ? frame : active;
  return (
    <button
      className="scene"
      aria-label="Рассмотреть интерфейс крупнее"
      onClick={zoom}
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
      <motion.span className="drift" style={{ x: dx, y: dy }}>
        <span
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: ornaments }}
        />
        <AnimatePresence initial={false} custom={direction}>
          <motion.span
            className="slot"
            key={view}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="show"
            exit="exit"
            transition={{
              duration: reduced ? 0 : intro && view !== 0 ? 0.36 : 0.63,
              ease: [0.23, 0.69, 0.19, 1],
            }}
          >
            {view === 0 ? (
              <svg
                className="art"
                aria-hidden="true"
                viewBox="0 0 920 815"
                dangerouslySetInnerHTML={{ __html: phonePair }}
              />
            ) : (
              <Laptop view={view === 1 ? 1 : 2} x={x} y={y} />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.span>
      <span className="zoom">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        >
          <path d="M3 9V3H9M15 3h6v6M21 15v6H15M9 21H3v-6" />
        </svg>
      </span>
    </button>
  );
}
export function Enlarged({ active, title }: { active: number; title: string }) {
  const [narrow, setNarrow] = useState(() => window.innerWidth < 620);
  useEffect(() => {
    const resize = () => setNarrow(window.innerWidth < 620);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  const box = active
    ? "-25 -25 1050 670"
    : narrow
      ? "0 0 400 1480"
      : "0 0 746 730";
  const image = active
    ? displayContent[active]
    : narrow
      ? mobilePhoneDetail
      : phoneDetail;
  const art = ("<defs>" + studioLights + "</defs>" + image)
    .replaceAll('id="', 'id="zoom-')
    .replaceAll("url(#", "url(#zoom-");
  return (
    <>
      <svg
        aria-label={title}
        role="img"
        viewBox={box}
        className={
          "large " + (!active && narrow ? "tall" : active ? "wide" : "")
        }
        dangerouslySetInnerHTML={{ __html: art }}
      />
      <div className="caption">
        {title} ·{" "}
        {active === 2
          ? "Макет по материалам демо"
          : "Визуализация интерфейса на примере"}
      </div>
    </>
  );
}
