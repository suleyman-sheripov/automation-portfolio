import { useState, useRef, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Gallery, Strip } from "./Gallery";
import { Brand } from "./Brand";
import { Stage } from "./Stage";
import { projects, root, type Project } from "./projects";
import { useNavigation } from "./useNavigation";

type Panel = "case" | "zoom" | "contacts";
function Icon({ project }: { project: Project }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: project.icon }}
    />
  );
}
function Tag({ project }: { project: Project }) {
  return (
    <div className="tag">
      <Icon project={project} />
      {project.tag}
    </div>
  );
}
function Stack({ items }: { items: string[] }) {
  return (
    <div className="stack">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  );
}
function Link({ project }: { project: Project }) {
  return project.link ? (
    <>
      {project.title === "GOODSPORTS" && (
        <a
          href="https://suleyman-sheripov.github.io/goodsports-catalog/"
          target="_blank"
          rel="noopener"
        >
          Каталог ↗
        </a>
      )}
      <a href={project.link} target="_blank" rel="noopener noreferrer">
        {project.label} ↗
      </a>
    </>
  ) : null;
}
function Contacts() {
  return (
    <div className="panel contact">
      <div className="tag">ИИ и автоматизация</div>
      <h2>Сулейман Шерипов</h2>
      <p>
        Проектирую интерфейсы и разрабатываю приложения. Подключаю ИИ к задачам,
        в которых важна проверка человеком.
      </p>
      <br />
      <a href="mailto:suleyman.sheripov@icloud.com">
        suleyman.sheripov@icloud.com
      </a>
      <br />
      <a href={root} target="_blank" rel="noopener">
        GitHub ↗
      </a>
      <a
        href="https://suleyman-sheripov.github.io/design/"
        target="_blank"
        rel="noopener"
      >
        Дизайн ↗
      </a>
    </div>
  );
}
function Case({
  project,
  zoom,
}: {
  project: Project;
  zoom: (i?: number) => void;
}) {
  return (
    <div className="panel">
      <Tag project={project} />
      <h2>{project.title}</h2>
      <Strip project={project} select={zoom} />
      <div className="rows">
        {project.story.map((s, i) => (
          <section key={i}>
            <h3>{["Задача", "Решение", "Мой вклад", "Результат"][i]}</h3>
            <p>{s}</p>
          </section>
        ))}
      </div>
      <Stack items={[...project.stack, ...project.extra]} />
      <button className="view" onClick={() => zoom(-1)}>
        Посмотреть экраны
      </button>
      <Link project={project} />
      {project.title === "LinkScope" && (
        <a
          href={root + "goodsports-catalog/blob/main/reports/catalog-audit.md"}
          target="_blank"
          rel="noopener"
        >
          Сверка каталога ↗
        </a>
      )}
    </div>
  );
}
export function App() {
  const reduced = useReducedMotion();
  const [run, replay] = useState(0),
    [intro, setIntro] = useState(!reduced);
  const [active, setActive] = useState(-1),
    [direction, setDirection] = useState(1);
  const [panel, setPanel] = useState<Panel | null>(null),
    modal = useRef<HTMLDialogElement>(null);
  const [index, select] = useState(-1);
  const [sequence, advance] = useState(0);
  const [reel, spin] = useState(false);
  const hero = active < 0,
    p = projects[Math.max(0, active)];
  useEffect(() => {
    if (!reel) return;
    const id = setTimeout(() => spin(false), 1150);
    return () => clearTimeout(id);
  }, [reel]);
  useEffect(() => {
    if (!intro) return;
    const id = window.setTimeout(() => setIntro(false), 2550);
    return () => window.clearTimeout(id);
  }, [intro, run]);
  useEffect(() => {
    if (!panel || !modal.current) return;
    const el = modal.current;
    if (!el.open) el.showModal();
    el.scrollTop = 0;
    el.querySelector("button")?.focus({ preventScroll: true });
  }, [panel, index]);
  function choose(next: number, d = Math.sign(next - active)) {
    setIntro(false);
    if (next !== active) advance((n) => n + 1);
    setDirection(d || 1);
    spin(hero && next === 0 && !reduced);
    setActive(next >= projects.length ? -1 : Math.max(-1, next));
    window.scrollTo(0, 0);
  }
  const swipe = useNavigation(
    panel !== null,
    (step) => choose(active + step, step),
    () => setIntro(false),
  );
  function open(value: Panel) {
    setIntro(false);
    setPanel(value);
  }
  function zoom(i = -1) {
    select(i);
    if (Date.now() - swipe.current > 450) open("zoom");
  }
  function restart() {
    choose(-1, 1);
    replay((r) => r + 1);
    setIntro(!reduced);
  }
  return (
    <div
      id="wrap"
      key={run}
      data-i={active}
      className={intro ? "intro" : ""}
      style={{ "--accent": p.accent, "--haze": p.haze } as CSSProperties}
    >
      <header>
        <button className="brand" onClick={() => open("contacts")}>
          Сулейман Шерипов<small>ИИ и автоматизация</small>
        </button>
        <button
          className="logo"
          aria-label="Повторить заставку"
          title="Повторить заставку"
          onClick={restart}
        >
          <Brand />
        </button>
        <div className="tools">
          <a
            className="gh"
            href="https://github.com/suleyman-sheripov"
            aria-label="GitHub"
            target="_blank"
            rel="noopener"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .8a11.4 11.4 0 0 0-3.6 22.2c.56.1.76-.25.76-.54v-2.1c-3.18.7-3.86-1.34-3.86-1.34-.52-1.32-1.27-1.67-1.27-1.67-1.03-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.76 2.68 1.25 3.34.96.1-.74.4-1.25.73-1.54-2.54-.29-5.2-1.27-5.2-5.65 0-1.25.44-2.27 1.17-3.07-.12-.29-.5-1.46.12-3.04 0 0 .97-.31 3.14 1.17a10.9 10.9 0 0 1 5.74 0c2.18-1.48 3.13-1.17 3.13-1.17.63 1.58.24 2.75.12 3.04.73.8 1.17 1.82 1.17 3.07 0 4.39-2.67 5.36-5.22 5.64.41.36.78 1.05.78 2.12v3.1c0 .3.2.65.78.54A11.4 11.4 0 0 0 12 .8" />
            </svg>
          </a>
          <button
            className="mail"
            onClick={() => open("contacts")}
            aria-label="Связаться"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <rect x="2" y="4.5" width="20" height="15" rx="4" />
              <path d="m3 6 8 7q1 1 2 0l8-7" />
            </svg>
            Связаться
          </button>
        </div>
      </header>
      <main>
        <motion.article
          className="copy"
          aria-live="polite"
          key={active}
          initial={intro || reduced ? false : { opacity: 0, y: direction * 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42 }}
        >
          {hero ? (
            <>
              <div className="tag">ИИ и автоматизация</div>
              <h1>
                Сулейман
                <br />
                Шерипов<span>.</span>
              </h1>
              <p className="desc">
                Специалист по ИИ и дизайнер. Разбираюсь, что команда делает
                вручную, и собираю ботов и сервисы для этих задач.
              </p>
            </>
          ) : (
            <>
              <Tag project={p} />
              <h1>{p.title}</h1>
              <p className="desc">{p.desc}</p>
              <Stack items={p.stack} />
              <div className="cta">
                <button onClick={() => open("case")}>
                  Смотреть кейс{" "}
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 20 20"
                    stroke="currentColor"
                    strokeWidth="1.55"
                  >
                    <path d="M2 10H18M10 2V18" />
                  </svg>
                </button>
                <button className="browse" onClick={() => zoom()}>
                  Экраны <span>{p.screens.length}</span>
                </button>
              </div>
              <div className="links">
                <Link project={p} />
              </div>
            </>
          )}
        </motion.article>
        <Stage
          sequence={sequence}
          active={active}
          direction={direction}
          reel={reel}
          zoom={zoom}
        />
      </main>
      <footer>
        {hero ? (
          <button className="jump" onClick={() => choose(0)}>
            <span>К проектам</span>
            <svg
              viewBox="0 0 24 24"
              width="26"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M12 2v18M4 12l8 8 8-8" />
            </svg>
          </button>
        ) : (
          <>
            <div className="ticker">
              <motion.nav
                aria-label="Проекты"
                initial={intro ? { y: "100%" } : false}
                animate={{ y: 0 }}
                transition={{ delay: intro ? 1.35 : 0, duration: 0.6 }}
              >
                {projects.map((project, i) => (
                  <button
                    key={project.title}
                    onClick={() => choose(i)}
                    aria-current={i === active}
                  >
                    <Icon project={project} />
                    {project.title}
                  </button>
                ))}
              </motion.nav>
            </div>
            <div className="step">
              <span className="count">
                <b>0{active + 1}</b>
                <span className="meter">
                  <i
                    style={{
                      width: 100 / projects.length + "%",
                      transform: "translateX(" + active * 100 + "%)",
                    }}
                  />
                </span>
                <em>0{projects.length}</em>
              </span>
              <button
                className="round"
                onClick={() => choose(active - 1, -1)}
                aria-label="Предыдущий проект"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="m6 15 6-6 6 6" />
                </svg>
              </button>
              <button
                className="round"
                onClick={() => choose(active + 1, 1)}
                aria-label="Следующий проект"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </div>
          </>
        )}
      </footer>
      <dialog
        aria-label={panel === "contacts" ? "Контакты" : p.title}
        ref={modal}
        onKeyDown={(e) => {
          if (panel !== "zoom") return;
          if (e.key === "Escape" && index >= 0) {
            e.preventDefault();
            select(-1);
          }
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            select(
              index < 0
                ? e.key === "ArrowRight"
                  ? 0
                  : p.screens.length - 1
                : (index +
                    (e.key === "ArrowLeft" ? -1 : 1) +
                    p.screens.length) %
                    p.screens.length,
            );
          }
        }}
        onClose={() => setPanel(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <button
          className="round close"
          onClick={() => modal.current?.close()}
          aria-label="Закрыть"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="m6 6 12 12M6 18 18 6" />
          </svg>
        </button>
        {panel === "contacts" ? (
          <Contacts />
        ) : panel === "case" ? (
          <Case project={p} zoom={zoom} />
        ) : panel === "zoom" ? (
          <Gallery project={p} index={index} select={select} />
        ) : null}
      </dialog>
    </div>
  );
}
