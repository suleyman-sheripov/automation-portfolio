import { previewFits, stageImages, warmImages, screenURL } from "./media";
import { useSyncExternalStore } from "react";
import {
  ArrowRight,
  ArrowLeft,
  ChevronUp,
  ChevronDown,
  CornerLeftUp,
} from "lucide-react";
import {
  Creative,
  creativeCount,
  creativeCovers,
  creativeTabs,
  creativeTabAt,
  openCreativeCase,
} from "./Creative";
import theme from "./style.css?inline";
const behance = "https://www.behance.net/suleymasheripov";
import {
  useCallback,
  useLayoutEffect,
  useState,
  useRef,
  useEffect,
  type CSSProperties,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import { Gallery, Strip } from "./Gallery";
import { Brand, OpeningMark } from "./Brand";
import { Stage } from "./Stage";
import { projects, root, type Project } from "./projects";
import { CaseButton } from "./CaseButton";
import { useNavigation } from "./useNavigation";

function sizesChanged(fn: () => void) {
  window.addEventListener("resize", fn);
  return () => window.removeEventListener("resize", fn);
}
function compactDisplay() {
  return previewFits(
    window.innerWidth,
    window.innerHeight,
    window.devicePixelRatio,
  );
}

type Panel = "case" | "zoom" | "contacts";
function Tag({ project }: { project: Project }) {
  return <div className="tag">{project.tag}</div>;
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
        Учусь в БГУ на прикладной информатике. Мой профиль —
        веб-программирование и компьютерный дизайн.
      </p>
      <br />
      <a href="mailto:suleyman.sheripov@icloud.com">
        suleyman.sheripov@icloud.com
      </a>
      <br />
      <a href={root} target="_blank" rel="noopener">
        GitHub ↗
      </a>
      <a href={behance} target="_blank" rel="noopener noreferrer">
        Behance ↗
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
      <h3 className="how">
        {project.title === "GOODSPORTS"
          ? "Как найти товар в каталоге"
          : "Как это работает"}
      </h3>
      <ol className="flow">
        {project.flow.map(([label, body, screen], i) => (
          <li key={label}>
            <button
              onClick={() => zoom(screen)}
              title={"Открыть экран · " + project.screens[screen][1]}
            >
              <span className="flow-step">0{i + 1}</span>
              <strong>{label}</strong>
              <span className="flow-copy">{body}</span>
            </button>
            {i < project.flow.length - 1 && (
              <ArrowRight size={20} aria-hidden="true" strokeWidth={1.6} />
            )}
          </li>
        ))}
      </ol>
      {project.title === "GOODSPORTS" && (
        <button className="team-flow" onClick={() => zoom(0)}>
          Для команд <span>Выбор формы → Заявка на комплект</span>
        </button>
      )}
      {project.title === "Taskbook" && (
        <p className="demo-caption">Экраны приложения и бота</p>
      )}
      <Strip project={project} select={zoom} />
      <details className="case-details">
        <summary>Подробнее о проекте и моей роли</summary>
        <div className="rows">
          {project.story.map((s, i) => (
            <section key={i}>
              <h3>{["Задача", "Решение", "Мой вклад", "Результат"][i]}</h3>
              <p>{s}</p>
            </section>
          ))}
        </div>
        <Stack items={[...project.stack, ...project.extra]} />
      </details>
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
function Tools({ contact }: { contact: () => void }) {
  return (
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
      <a
        href={behance}
        className="gh be"
        aria-label="Behance"
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg width="28" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M22.4 7H16V5.5h6.4zM8.2 5c2.4 0 4 1.2 4 3.5 0 1.5-.8 2.4-1.8 2.9 1.6.4 2.5 1.7 2.5 3.5 0 2.8-2.2 4.1-4.9 4.1H.3V5Zm-.6 5.7c1 0 1.6-.6 1.6-1.6s-.7-1.7-2-1.7H3.5v3.3ZM3.5 13v3.6h4c1.4 0 2.1-.6 2.1-1.8S8.9 13 7.5 13ZM24 14.6h-7.4c0 1.8 1 2.6 2.5 2.6 1.1 0 2-.6 2.2-1.3h2.5c-.6 2.3-2.4 3.4-4.8 3.4-3.3 0-5.3-2.2-5.3-5.4 0-3.1 2.1-5.5 5.3-5.5 3.5 0 5.2 2.8 5 6.2Zm-7.4-1.8h4.5c-.1-1.5-.9-2.3-2.2-2.3s-2.2.9-2.3 2.3Z" />
        </svg>
      </a>
      <button className="mail" onClick={contact} aria-label="Связаться">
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
  );
}
function Why() {
  return (
    <section className="why" id="why" aria-labelledby="why-title">
      <h2 id="why-title">Почему я?</h2>
      <div className="reasons">
        <section>
          <h3>Автоматизация с&nbsp;ИИ</h3>
          <p>
            Связываю сервисы, чтобы ИИ извлекал данные из&nbsp;файлов
            и&nbsp;готовил черновики для проверки.
          </p>
        </section>
        <section>
          <h3>UI/UX и&nbsp;разработка</h3>
          <p>
            Продумываю путь пользователя, проектирую экраны и&nbsp;сам пишу код
            приложения.
          </p>
        </section>
        <section>
          <h3>Графический дизайн</h3>
          <p>
            Создаю узнаваемый стиль бренда и&nbsp;переношу его на&nbsp;упаковку,
            в&nbsp;рекламу и&nbsp;соцсети.
          </p>
        </section>
        <section>
          <h3>Фильмы и&nbsp;реклама</h3>
          <p>
            Создаю фильмы, проморолики и&nbsp;рекламу. Продумываю сюжет,
            подбираю визуальный стиль и&nbsp;монтирую видео.
          </p>
        </section>
      </div>
    </section>
  );
}
export function App() {
  const reduced = useReducedMotion();
  const [opening, setOpening] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const finishOpening = useCallback(() => setOpening(false), []);
  const entering = opening && !reduced;
  const [opened, setOpen] = useState(false);
  // Keep consecutive wheel events in sync even before React paints.
  const cursor = useRef(0);
  const [active, setActive] = useState(0),
    [direction, setDirection] = useState(1);
  const [panel, setPanel] = useState<Panel | null>(null),
    modal = useRef<HTMLDialogElement>(null);
  const [index, select] = useState(-1);
  const compact = useSyncExternalStore(sizesChanged, compactDisplay);
  function prepare(i: number) {
    warmImages(stageImages(i, projects, creativeCovers, compact));
  }
  useEffect(() => {
    if (panel || opened) return;
    const next = active + (active === 0 ? 1 : direction);
    // First row is already requested by the document. Look ahead one more
    // row while the user is reading, without competing with rapid swipes.
    const first = setTimeout(() => prepare(next), active === 0 ? 250 : 60);
    const second = setTimeout(
      () => prepare(next + (active === 0 ? 1 : direction)),
      600,
    );
    return () => {
      clearTimeout(first);
      clearTimeout(second);
    };
  }, [active, direction, panel, opened, compact]);
  const creative = active >= projects.length;
  const folderIndex = active - projects.length;
  const tabs = creative
    ? creativeTabs
    : projects.map((project, index) => ({ label: project.title, index }));
  const current = creative ? creativeTabAt(folderIndex) : active;
  const pos = creative ? folderIndex : active;
  const total = creative ? creativeCount : projects.length;
  const last = creative && pos === total - 1;
  const p = projects[active] ?? projects[0];
  useEffect(() => {
    if (!panel || !modal.current) return;
    const el = modal.current;
    if (!el.open) el.showModal();
    el.scrollTop = 0;
    el.querySelector("button")?.focus({ preventScroll: true });
  }, [panel, index]);
  const deck = useRef<HTMLDivElement>(null);
  const destination = useRef<"home" | "deck" | null>(null);
  const behavior = reduced ? "instant" : "smooth";
  function toProjects() {
    finishOpening();
    deck.current?.focus({ preventScroll: true });
    deck.current?.scrollIntoView({ behavior, block: "start" });
  }
  // The profile, short bio and first case share a continuous page. When
  // switching back from later cases, restore the requested position before paint.
  useLayoutEffect(() => {
    if (destination.current === "deck")
      deck.current?.scrollIntoView({ block: "start", behavior: "instant" });
    if (destination.current === "home") window.scrollTo(0, 0);
    destination.current = null;
  }, [active]);
  function goHome() {
    if (cursor.current === 0) {
      window.scrollTo({ top: 0, behavior });
    } else {
      choose(0);
      destination.current = "home";
    }
  }
  function choose(next: number, d = Math.sign(next - cursor.current)) {
    if (
      next === cursor.current ||
      next < 0 ||
      next >= projects.length + creativeCount
    )
      return;
    finishOpening();
    cursor.current = next;
    setOpen(false);
    setDirection(d);
    setActive(next);
    if (active >= projects.length && next >= projects.length) {
      const folder = document.querySelector("article");
      const bounds = folder?.getBoundingClientRect();
      if (bounds && (bounds.bottom <= 0 || bounds.top >= innerHeight))
        folder?.scrollIntoView({ block: "nearest" });
    } else destination.current = "deck";
  }
  const swipe = useNavigation(panel !== null || opened, (step) => {
    if (
      cursor.current === 0 &&
      (deck.current?.getBoundingClientRect().top ?? 0) > 2
    ) {
      if (step > 0) toProjects();
      else goHome();
    } else if (cursor.current === 0 && step < 0) goHome();
    else choose(cursor.current + step);
  });
  function open(value: Panel) {
    setPanel(value);
  }
  function zoom(i = -1) {
    select(i);
    if (Date.now() - swipe.current > 100) open("zoom");
  }
  function warmStrip() {
    warmImages(p.screens.map(([id]) => screenURL(id, compact)));
  }
  return (
    <>
      <style>{theme}</style>
      {active === 0 && (
        <>
          <div
            id="landing"
            data-opening={entering || undefined}
            style={{ "--accent": projects[0].accent } as CSSProperties}
          >
            {entering && (
              <button className="skip-intro" onClick={finishOpening}>
                Пропустить
              </button>
            )}

            <header inert={entering}>
              <Tools contact={() => open("contacts")} />
            </header>
            <div className="profile-area">
              <div className="profile">
                <section className="intro" aria-labelledby="profile-name">
                  <h1 id="profile-name">Сулейман Шерипов</h1>
                  {entering ? (
                    <OpeningMark finish={finishOpening} />
                  ) : (
                    <div className="wordmark">
                      <Brand />
                    </div>
                  )}
                  <div className="role-line" lang="en">
                    AI Automation <span>&amp;</span> Creative Design
                  </div>
                  <p>
                    Автоматизирую рабочие процессы с&nbsp;помощью ИИ.
                    В&nbsp;приложениях отвечаю за&nbsp;UI/UX и&nbsp;код. Для
                    брендов создаю айдентику, виртуальные фотосессии
                    и&nbsp;видео.
                  </p>
                </section>
                <section className="experience" aria-label="Опыт">
                  <ol>
                    <li>
                      <h3>ЗАО «ТГТ»</h3>
                      <p>Специалист по работе с ИИ</p>
                    </li>
                    <li>
                      <h3>Pro IT</h3>
                      <p>Преподаватель ИИ и дизайна</p>
                    </li>
                    <li>
                      <h3>Фриланс</h3>
                      <p>Графический и UI/UX-дизайнер</p>
                    </li>
                  </ol>
                </section>
              </div>
            </div>
            <footer inert={entering}>
              <button className="jump" onClick={() => toProjects()}>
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
            </footer>
          </div>
          <Why />
        </>
      )}
      <div
        id="wrap"
        ref={deck}
        tabIndex={-1}
        data-i={creative ? "creative" : active}
        style={
          {
            "--accent": creative ? "#c0fa50" : p.accent,
            "--haze": creative ? "106,126,85" : p.haze,
          } as CSSProperties
        }
      >
        <header>
          <button
            className="home-link"
            onClick={() => (creative ? choose(projects.length - 1) : goHome())}
          >
            <ArrowLeft size={16} />
            {creative ? "К проектам" : "На главную"}
          </button>
          <button
            className="logo"
            aria-label="Вернуться на главную"
            title="На главную"
            onClick={goHome}
          >
            <Brand />
          </button>
          <Tools contact={() => open("contacts")} />
        </header>
        <main
          className={
            creative ? (opened ? "studio spread" : "studio") : undefined
          }
        >
          {creative ? (
            <Creative
              index={folderIndex}
              direction={direction}
              opened={opened}
              setOpen={setOpen}
            />
          ) : (
            <>
              <motion.article
                className="copy"
                aria-live="polite"
                key={active}
                initial={reduced ? false : { opacity: 0, y: direction * 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
              >
                <Tag project={p} />
                <h1>{p.title}</h1>
                <p className="desc">{p.desc}</p>
                <Stack items={p.stack} />
                <div
                  className="cta"
                  onPointerEnter={warmStrip}
                  onFocus={warmStrip}
                >
                  <CaseButton onClick={() => open("case")} />
                  <button className="browse" onClick={() => zoom()}>
                    Экраны <span>{p.screens.length}</span>
                  </button>
                </div>
                <div className="links">
                  <Link project={p} />
                </div>
              </motion.article>
              <Stage
                compact={compact}
                active={active}
                direction={direction}
                zoom={zoom}
              />
            </>
          )}
        </main>
        <footer inert={opened}>
          {" "}
          <div className="ticker">
            <nav aria-label={creative ? "Направления" : "Проекты"}>
              {tabs.map(({ label, index }, i) => {
                const target = creative ? projects.length + index : index;
                return (
                  <button
                    key={label}
                    onPointerEnter={() => prepare(target)}
                    onFocus={() => prepare(target)}
                    onClick={() =>
                      creative && current === i
                        ? openCreativeCase()
                        : choose(target)
                    }
                    aria-current={i === current}
                  >
                    {label}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="step">
            <span className="count">
              <b>{String(pos + 1).padStart(2, "0")}</b>
              <span className="meter">
                <i
                  style={{
                    width: 100 / total + "%",
                    transform: "translateX(" + pos * 100 + "%)",
                  }}
                />
              </span>
              <em>{String(total).padStart(2, "0")}</em>
            </span>
            <button
              className="round"
              onClick={() =>
                active === 0
                  ? document
                      .getElementById("why")
                      ?.scrollIntoView({ behavior, block: "center" })
                  : choose(active - 1, -1)
              }
              aria-label={
                active === 0
                  ? "Почему я?"
                  : creative
                    ? pos === 0
                      ? "К проектам"
                      : "Предыдущая папка"
                    : "Предыдущий проект"
              }
            >
              <ChevronUp strokeWidth={1.6} />
            </button>
            <button
              className="round"
              onClick={() => (last ? goHome() : choose(active + 1, 1))}
              aria-label={
                last
                  ? "Вернуться на главную"
                  : creative
                    ? "Следующая папка"
                    : active === projects.length - 1
                      ? "К креативным проектам"
                      : "Следующий проект"
              }
            >
              {last ? (
                <CornerLeftUp strokeWidth={1.6} />
              ) : (
                <ChevronDown strokeWidth={1.6} />
              )}
            </button>
          </div>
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
    </>
  );
}
