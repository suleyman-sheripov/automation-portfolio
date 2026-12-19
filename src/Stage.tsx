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
      const target = home ? [1.39, 0.77, -0.98, 1.03][active + 1] : 0;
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
export function Stage({
  active,
  direction,
  zoom,
  reel,
}: {
  active: number;
  direction: number;
  zoom: () => void;
  reel: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <div className="scene">
      <motion.div
        className="stage"
        key={active}
        initial={reduced ? false : { y: direction * 74, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.2, 0.77, 0.2, 1] }}
      >
        {reel && !reduced ? (
          <motion.div
            className="roll"
            initial={{ y: "-200%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 1.05, ease: [0.23, 0.63, 0.26, 1] }}
          >
            <Viewer active={0} zoom={zoom} />
            <Viewer active={1} zoom={zoom} />
            <Viewer active={2} zoom={zoom} />
          </motion.div>
        ) : (
          <Viewer active={active} zoom={zoom} />
        )}
      </motion.div>
    </div>
  );
}
