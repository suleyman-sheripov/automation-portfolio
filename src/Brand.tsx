import { useId, useRef, useState, useLayoutEffect } from "react";
import { H_PATH, S_PATH, LOWER_PATH, WORD_PATH, SH_SPACING } from "./logoPaths";
import {
  type IntroFrame,
  DRAW_MS,
  SETTLE_MS,
  landingFrame,
  openingTransform,
} from "./introSim";

// The viewBox includes the O's optical overshoot; no typeset substitute is used.
// Subpaths are regrouped, never redrawn: counters stay with their letters.
const contours = WORD_PATH.match(/M[^M]*/g)!;
const letters = [
  { d: contours[3], pivot: 1531 },
  { d: contours[1] + contours[8], pivot: 2183 },
  { d: contours[5], pivot: 2627 },
  { d: contours[2] + contours[7], pivot: 3085 },
  { d: contours[0] + contours[6], pivot: 3778.3 },
  { d: contours[4], pivot: 4472.1 },
];
export const LOGO_VIEWBOX = `242.84049 52 ${4604.65951 + SH_SPACING} 616`;
export function Brand({
  frame,
  className = "",
}: {
  frame?: IntroFrame;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const s = `${id}-s`,
    h = `${id}-h`;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={LOGO_VIEWBOX}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {frame && (
        <defs>
          <mask
            id={s}
            maskUnits="userSpaceOnUse"
            x="230"
            y="40"
            width="500"
            height="640"
          >
            <path
              d="M445 32 C337 76 298 163 337 247 C363 302 429 328 494 367 L573 414 C643 456 662 524 610 690"
              fill="none"
              stroke="white"
              strokeWidth="280"
              strokeLinecap="butt"
              pathLength="1"
              strokeDasharray="1 1"
              strokeDashoffset={1 - frame.stroke}
            />
          </mask>
          <clipPath id={h}>
            <rect x="630" y="60" width="185" height={600 * frame.hLeft} />
            <rect x="810" y="350" width={210 * frame.hCross} height="140" />
            <rect
              x="1018"
              y={660 - 600 * frame.hRight}
              width="174"
              height={600 * frame.hRight}
            />
          </clipPath>
        </defs>
      )}
      <g
        transform={frame ? `translate(${frame.offset} 0)` : undefined}
        fill="currentColor"
      >
        <path
          d={S_PATH}
          mask={frame && frame.stroke < 1 ? `url(#${s})` : undefined}
        />
        <path
          d={LOWER_PATH}
          style={
            frame
              ? { clipPath: `inset(${(1 - frame.lower) * 100}% 0 0 0)` }
              : undefined
          }
        />
        <g data-logo-spacing transform={`translate(${SH_SPACING} 0)`}>
          <path
            d={H_PATH}
            clipPath={frame && frame.hRight < 1 ? `url(#${h})` : undefined}
          />
          {frame &&
          frame.letters.some((letter) => letter.opacity < 1 || letter.x > 0) ? (
            letters.map((letter, index) => {
              const pose = frame.letters[index];
              return (
                <path
                  key={index}
                  data-letter={index}
                  d={letter.d}
                  opacity={pose.opacity}
                  transform={`translate(${pose.x} ${pose.y}) translate(${letter.pivot} 574) rotate(${pose.rotation}) scale(${pose.scaleX} ${pose.scaleY}) translate(${-letter.pivot} -574)`}
                  style={
                    pose.blur > 0.05
                      ? { filter: `blur(${pose.blur}px)` }
                      : undefined
                  }
                />
              );
            })
          ) : (
            <path d={WORD_PATH} />
          )}
          <circle
            className="logo-terminal-dot"
            cx={frame?.dotX ?? 4759.5}
            cy="574"
            r={86 * (frame?.dot ?? 1)}
            fill="var(--accent, #bba4ff)"
          />
        </g>
      </g>
    </svg>
  );
}

export function OpeningMark({ finish }: { finish: () => void }) {
  const node = useRef<HTMLDivElement>(null);
  const [pose, setPose] = useState(() => landingFrame(0));
  useLayoutEffect(() => {
    const mark = node.current;
    if (
      !mark ||
      !mark.animate ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      finish();
      return;
    }
    const { x, y, scale } = openingTransform(
      mark.getBoundingClientRect(),
      innerWidth,
      innerHeight,
    );
    const startPose = "translate(" + x + "px," + y + "px) scale(" + scale + ")";
    mark.style.transform = startPose;
    let frame = 0,
      start: number | undefined,
      settle: Animation | undefined;
    const tick = (time: number) => {
      start ??= time;
      const elapsed = time - start;
      setPose(landingFrame(elapsed));
      if (elapsed < DRAW_MS) frame = requestAnimationFrame(tick);
      else {
        settle = mark.animate(
          [{ transform: startPose }, { transform: "none" }],
          {
            duration: SETTLE_MS,
            easing: "cubic-bezier(.72,0,.2,1)",
            fill: "forwards",
          },
        );
        settle.onfinish = finish;
      }
    };
    frame = requestAnimationFrame(tick);
    const guard = setTimeout(finish, DRAW_MS + SETTLE_MS + 600);
    window.addEventListener("keydown", finish);
    window.addEventListener("scroll", finish, { passive: true });
    window.addEventListener("resize", finish);
    return () => {
      cancelAnimationFrame(frame);
      if (settle) {
        settle.onfinish = null;
        settle.cancel();
      }
      clearTimeout(guard);
      window.removeEventListener("keydown", finish);
      window.removeEventListener("scroll", finish);
      window.removeEventListener("resize", finish);
      mark.style.transform = "";
    };
  }, [finish]);
  return (
    <div ref={node} className="wordmark drawing">
      <Brand frame={pose} />
    </div>
  );
}
