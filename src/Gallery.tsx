import { useRef, useState } from "react";
import type { Project } from "./projects";
export function Gallery({
  project,
  index,
  select,
}: {
  project: Project;
  index: number;
  select: (i: number) => void;
}) {
  const [full, expand] = useState(false);
  const start = useRef([0, 0]);
  const [src, label] = project.screens[index];
  function step(d: number) {
    select((index + d + project.screens.length) % project.screens.length);
  }
  return (
    <div
      className={"gallery" + (full ? " full" : "")}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          step(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="tag">{project.title}</div>
      <p>{project.note}</p>
      <div className="film">
        <button
          className="round"
          aria-label="Предыдущий экран"
          onClick={() => step(-1)}
        >
          ←
        </button>
        <button
          className="picture"
          aria-label={full ? "Уменьшить экран" : "Увеличить экран"}
          onClick={() => expand(!full)}
          onTouchStart={(e) => {
            start.current = [e.touches[0].clientX, e.touches[0].clientY];
          }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - start.current[0];
            if (
              !full &&
              Math.abs(dx) > 50 &&
              Math.abs(dx) >
                Math.abs(e.changedTouches[0].clientY - start.current[1])
            )
              step(Math.sign(-dx));
          }}
        >
          <img src={"./screens/" + src + ".webp"} alt={label} />
        </button>
        <button
          className="round"
          aria-label="Следующий экран"
          onClick={() => step(1)}
        >
          →
        </button>
      </div>
      <div className="caption" aria-live="polite">
        {index + 1} / {project.screens.length}　{label}
      </div>
      <Strip
        project={project}
        select={(i) => {
          select(i);
          expand(false);
        }}
        index={index}
      />
    </div>
  );
}
export function Strip({
  project,
  select,
  index,
}: {
  project: Project;
  select: (i: number) => void;
  index?: number;
}) {
  return (
    <div className="strip">
      {project.screens.map(([s, label], i) => (
        <button
          aria-label={label}
          title={label}
          key={s}
          aria-pressed={index === i}
          onClick={() => select(i)}
        >
          <img src={"./screens/" + s + ".webp"} alt="" />
        </button>
      ))}
    </div>
  );
}
