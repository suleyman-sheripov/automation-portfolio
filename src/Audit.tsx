import { useState } from "react";
import records from "./audit-data.json";
import "./audit.css";
const sections = Array.from(new Set(records.map((r) => r[0])));
const unique = new Set(records.map((r) => r[3])).size;
const errors = records.filter((r) => r[4] !== "200");
const issues = new Set(errors.map((r) => r[3])).size;
const filters = ["Все записи", "Ошибки", "Уточнённые URL"];
export default function Audit() {
  const [filter, setFilter] = useState(0),
    [section, choose] = useState(""),
    [search, type] = useState("");
  const rows = records.filter(
    (r) =>
      (!section || r[0] === section) &&
      (!filter || (filter === 1 ? r[4] !== "200" : r[5] === "1")) &&
      r
        .slice(0, 4)
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
  );
  function download() {
    const data = [
      ["Раздел", "Группа", "Категория", "Адрес", "HTTP"],
      ...rows.map((r) => r.slice(0, 5)),
    ]
      .map((row) =>
        row.map((cell) => '"' + cell.replaceAll('"', '""') + '"').join(";"),
      )
      .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["\ufeff" + data], { type: "text/csv;charset=utf-8" }),
    );
    a.download = "catalog-report.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <div className="audit">
      <div className="auditTop">
        <b>
          <span>◩</span> LinkScope
        </b>
        <a href="./">Портфолио ↗</a>
      </div>
      <div className="paper">
        <div className="date">GOODSPORTS　 /　 СНИМОК ОТ 14.12.2026</div>
        <h1>Сверка каталога</h1>
        <div className="stats">
          <div className="total">
            <span>Доступность ссылок</span>
            <strong>
              {(((unique - issues) / unique) * 100)
                .toFixed(1)
                .replace(".", ",")}{" "}
              %
            </strong>
            <svg aria-hidden="true" className="ring" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="41"
                fill="none"
                stroke="#fff9"
                strokeWidth="15"
              />
              <circle
                cx="50"
                cy="50"
                r="41"
                pathLength="100"
                fill="none"
                stroke="#222"
                strokeWidth="15"
                strokeDasharray={(100 * (unique - issues)) / unique + " 100"}
                transform="rotate(-90 50 50)"
              />
            </svg>
          </div>
          {[
            [records.length, "Категорий"],
            [unique, "Уникальных URL"],
            [issues, "Ошибка 404"],
          ].map(([value, label]) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
        <div className="filters">
          {filters.map((f, i) => (
            <button
              key={f}
              type="button"
              aria-pressed={i === filter}
              onClick={() => setFilter(i)}
            >
              {f}　
              {
                [
                  records.length,
                  errors.length,
                  records.filter((r) => r[5] === "1").length,
                ][i]
              }
            </button>
          ))}
          <button className="csv" disabled={!rows.length} onClick={download}>
            Скачать CSV ↓
          </button>
        </div>
        <div className="search">
          <input
            type="search"
            placeholder="Поиск по названию или адресу"
            value={search}
            aria-label="Поиск"
            onChange={(e) => type(e.target.value)}
          />
          <select
            aria-label="Раздел"
            value={section}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">Все разделы</option>
            {sections.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <small>Найдено　{rows.length}</small>
        </div>
        {filter === 1 && (
          <p className="alert">
            Один адрес вернул ошибку 404 в двух разделах. В прототипе оба
            перехода отключены.
          </p>
        )}
        <div className="tableBox">
          <table>
            <thead>
              <tr>
                {["Раздел", "Группа", "Категория", "Адрес", "HTTP"].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  {r.slice(0, 3).map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                  <td>{r[3].replace("https://goodsports.by", "")}</td>
                  <td>
                    <span className={r[4] === "200" ? "ok" : "bad"}>
                      {r[4]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && (
            <p>
              Ничего не найдено. Измените запрос или выберите другой раздел.
            </p>
          )}
        </div>
        <p className="source">
          Статусы зафиксированы на дату сверки.{" "}
          <a
            href="https://github.com/suleyman-sheripov/goodsports-catalog/blob/main/reports/catalog-audit.csv"
            target="_blank"
            rel="noopener"
          >
            Исходная таблица ↗
          </a>
        </p>
      </div>
    </div>
  );
}
