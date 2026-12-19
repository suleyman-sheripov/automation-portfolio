import { screenURL, warmImages } from "./media";
import { useRef, useState } from "react";
import type { Project } from "./projects";
type Props = { project: Project; index: number; select: (i: number) => void };
export function Gallery({ project, index, select }: Props) {
  const start = useRef([0, 0]);
  const [full, expand] = useState(false);
  const current = project.screens[index];
  function step(n: number) {
    select((index + project.screens.length + n) % project.screens.length);
    expand(false);
  }
  return (
    <div className="gallery">
      <div className="tag">{project.title}</div>
      <p>{project.note}</p>
      {!current ? (
        <Strip project={project} select={select} />
      ) : (
        <>
          <div className="galleryBar">
            <button
              className="all"
              onClick={() => {
                expand(false);
                select(-1);
              }}
            >
              ← Все экраны
            </button>
            <span aria-live="polite">
              {index + 1} / {project.screens.length}　{current[1]}
            </span>
            <div>
              <button
                className="round"
                aria-label="Предыдущий экран"
                onClick={() => step(-1)}
              >
                ←
              </button>
              <button
                className="round"
                aria-label="Следующий экран"
                onClick={() => step(1)}
              >
                →
              </button>
            </div>
          </div>
          <button
            key={current[0]}
            className={
              "picture" +
              (project.title === "GOODSPORTS" ? " long" : "") +
              (full ? " full" : "")
            }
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
            <img
              fetchPriority="high"
              src={screenURL(current[0])}
              alt={current[1]}
            />
          </button>
        </>
      )}
    </div>
  );
}
export function Strip({ project, select }: Omit<Props, "index">) {
  return (
    <div
      className={
        "frames " +
        (project.title === "Taskbook"
          ? "phones"
          : project.title === "GOODSPORTS"
            ? "desktop goods-grid"
            : "desktop")
      }
    >
      {project.screens.map(([id, label], i) => (
        <button
          key={id}
          onPointerEnter={() => warmImages([screenURL(id)])}
          onFocus={() => warmImages([screenURL(id)])}
          onClick={() => select(i)}
        >
          <img
            alt=""
            src={screenURL(id)}
            decoding="async"
            {...(screenURL(id, true) !== screenURL(id)
              ? {
                  srcSet:
                    screenURL(id, true) + " 720w, " + screenURL(id) + " 1348w",
                  sizes: "(max-width:780px) 85vw, min(46vw, 46svh, 495px)",
                }
              : {})}
            width={project.title === "Taskbook" ? 780 : 1440}
            height={project.title === "Taskbook" ? 1688 : 900}
          />
          <span>
            <b>0{i + 1}</b> {label}
          </span>
        </button>
      ))}
    </div>
  );
}
