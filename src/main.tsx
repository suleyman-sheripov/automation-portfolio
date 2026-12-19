import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import { App } from "./App";
import "./style.css";
import { lazy, Suspense } from "react";
const Audit = lazy(() => import("./Audit"));
const audit = new URLSearchParams(location.search).has("audit");
if (audit) document.title = "LinkScope · Сверка каталога";
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      {audit ? (
        <Suspense fallback="Загрузка отчёта…">
          <Audit />
        </Suspense>
      ) : (
        <App />
      )}
    </MotionConfig>
  </StrictMode>,
);
