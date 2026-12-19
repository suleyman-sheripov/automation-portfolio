import { memo, useRef } from "react";
import { useMotionValueEvent, type MotionValue } from "motion/react";

import { width, depth, matrix, projectLaptop, type View } from "./projection";

const keyboard = [
  "esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◉",
  "~ 1 2 3 4 5 6 7 8 9 0 - + delete",
  "tab Q W E R T Y U I O P [ ] |",
  'caps A S D F G H J K L : " return',
  "shift Z X C V B N M , . / shift",
  "fn ⌃ ⌥ ⌘ _ ⌘ ⌥ ◀ ↕ ▶",
];
function keyUnits(key: string) {
  if (key === "shift") return 2.36;
  if (key === "caps" || key === "return") return 1.86;
  if (key === "delete" || key === "tab" || key === "⌘") return 1.56;
  if (key === "_") return 5.9;
  return 1;
}
export const Keyboard = memo(function Keyboard() {
  return (
    <g>
      <rect
        x="65"
        y="44"
        width="900"
        height="352"
        rx="15"
        fill="#272730"
        stroke="#ffffff66"
        strokeWidth="2"
      />
      {keyboard.map((line, i) => {
        const keys = line.split(" "),
          unit = 890 / keys.reduce((s, k) => s + keyUnits(k), 0);
        let left = 74;
        return (
          <g key={i} transform={"translate(0 " + (52 + 57 * i) + ")"}>
            {keys.map((key, j) => {
              const w = unit * keyUnits(key) - 7,
                x = left;
              left += w + 7;
              return (
                <g key={j} transform={"translate(" + x + " 0)"}>
                  <rect
                    width={w}
                    height="53"
                    rx="7"
                    fill="#030306"
                    stroke="#81818c"
                    strokeWidth="1.2"
                  />
                  <rect
                    width={w}
                    height="49"
                    rx="7"
                    fill="url(#key)"
                    stroke="#000"
                  />
                  <text
                    x={w / 2}
                    y="30"
                    fontSize={key.length === 1 ? 14 : 10}
                    fill="#e1e2eb"
                    textAnchor="middle"
                  >
                    {key === "_" ? "" : key}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
      {[13, 973].map((x) => (
        <rect key={x} x={x} y="52" width="44" height="337" fill="url(#mesh)" />
      ))}
      <rect
        x="311"
        y="417"
        width="408"
        height="285"
        rx="17"
        stroke="#eeeefd"
        strokeOpacity=".58"
        strokeWidth="2"
        fill="#1b1b3012"
      />
      <rect
        x="311"
        y="415"
        width="408"
        height="285"
        rx="17"
        stroke="#343440"
        strokeWidth="2"
        fill="none"
      />
    </g>
  );
});
const layers = Array.from({ length: 14 }, (_, i) => i + 1).reverse();
function Body({ base = false }: { base?: boolean }) {
  return (
    <>
      {layers.map((i) => (
        <rect
          key={i}
          width={width}
          height={depth}
          rx="30"
          fill={
            i === 14
              ? "#0d0e14"
              : i === 12 || i === 1
                ? "url(#rim)"
                : base
                  ? "url(#frame)"
                  : "url(#side)"
          }
        />
      ))}
    </>
  );
}
export function Laptop({
  view,
  src,
  x,
  y,
}: {
  view: View;
  src: string;
  x: MotionValue<number>;
  y: MotionValue<number>;
}) {
  const group = useRef<SVGGElement>(null);
  function position(el: SVGGElement | null) {
    if (!el) return;
    const pose = projectLaptop(view, x.get(), y.get());
    for (const [i, panel] of [pose.lid, pose.deck].entries()) {
      const wall = el.children[i * 2],
        face = el.children[i * 2 + 1];
      face.setAttribute("transform", matrix(panel()));
      layers.forEach((d, j) =>
        wall.children[j].setAttribute(
          "transform",
          matrix(panel(i === 0 ? d * 0.7 : d * 1.86)),
        ),
      );
    }
  }
  useMotionValueEvent(x, "change", () => position(group.current));
  useMotionValueEvent(y, "change", () => position(group.current));
  return (
    <svg className="art" viewBox="0 0 920 815" aria-hidden="true">
      <g
        className="float"
        ref={(el) => {
          group.current = el;
          position(el);
        }}
      >
        <g>
          <Body />
        </g>
        <g>
          <rect
            width={width}
            height={depth}
            rx="30"
            fill="#09090b"
            stroke="url(#rim)"
            strokeWidth="5"
          />
          <g transform="translate(15 29)" clipPath="url(#panel)">
            {src === "lesson" ? (
              <Lesson />
            ) : (
              <image
                key={src}
                className="laptop-screen"
                href={"./screens/" + src + ".webp"}
                width="1000"
                height="625"
                preserveAspectRatio="xMidYMin slice"
              />
            )}
          </g>
          <rect
            x="15"
            y="29"
            width="1000"
            height="625"
            rx="15"
            fill="url(#glass)"
          />
          <rect x="460" y="8" width="110" height="29" rx="8" fill="#08080b" />
          <circle cx="515" cy="24" r="5" fill="#202030" />
          <circle cx="516" cy="23" r="2.2" fill="#4a6c97" />
          <rect
            x="14"
            y="673"
            width="1002"
            height="41"
            rx="11"
            fill="#151519"
          />
          <path fill="none" stroke="#ffffff59" strokeWidth="2" d="M38 2H419" />
        </g>
        <g>
          <Body base />
        </g>
        <g>
          <rect
            width={width}
            height={depth}
            rx="30"
            fill="url(#deck)"
            stroke="url(#rim)"
            strokeWidth="3"
          />
          <rect x="87" width="856" height="16" rx="6" fill="#0b0b10" />
          <use href="#keyboard" />
          <path fill="#232330" d="M420 728q3-12 15-12h160q12 0 15 12Z" />
          <path
            stroke="#ffffffa3"
            strokeWidth="2"
            d="M36 727H409M619 727H995"
          />
        </g>
      </g>
    </svg>
  );
}

function Lesson() {
  return (
    <g fontFamily="I, sans-serif" fill="#221d35">
      <rect width="1000" height="625" fill="#faf8ff" />
      <g fontWeight="700">
        <text x="54" y="77" fontSize="39">
          Taskbook
        </text>
        <text x="946" y="73" fontSize="26" textAnchor="end" fill="#736a88">
          Пример задания
        </text>
        <rect x="48" y="117" width="904" height="193" rx="34" fill="#f7cfe6" />
        <text x="97" y="245" fontSize="89" letterSpacing="-4">
          2x + 5 = 15
        </text>
        <text x="64" y="397" fontSize="34" fill="#756a89">
          Разбор
        </text>
        <text x="508" y="397" fontSize="34" fill="#756a89">
          Опрос
        </text>
        <text x="64" y="473" fontSize="46">
          2x = 15 − 5
        </text>
        <text x="64" y="550" fontSize="46">
          x = 10 ÷ 2 = 5
        </text>
        <text x="508" y="464" fontSize="40">
          Чему равен x?
        </text>
        {[3, 5, 10].map((n, i) => (
          <g key={n} transform={"translate(" + (508 + i * 152) + " 492)"}>
            <rect
              width="132"
              height="76"
              rx="22"
              fill={i === 1 ? "#c8b5ff" : "#eae6f3"}
            />
            <text x="66" y="53" fontSize="42" textAnchor="middle">
              {n}
            </text>
          </g>
        ))}
      </g>
    </g>
  );
}
