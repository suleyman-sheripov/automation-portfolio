import hero from "./assets/team.webp";
// Local, original portfolio illustrations. No content from visitors or third-party scripts.
const rep = (n: number, f: (i: number) => string) =>
    Array.from({ length: n }, (_, i) => f(i)).join(""),
  rect = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    f: string,
    s = "none",
    sw = 1,
  ) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    r +
    '" fill="' +
    f +
    '" stroke="' +
    s +
    '" stroke-width="' +
    sw +
    '"/>',
  txt = (
    x: number,
    y: number,
    t: string | number,
    size: number,
    c = "#fff",
    b = 400,
    align = "start",
    ls = -0.45,
  ) =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-size="' +
    size +
    '" fill="' +
    c +
    '" text-anchor="' +
    align +
    '" font-weight="' +
    b +
    '" letter-spacing="' +
    ls +
    '">' +
    t +
    "</text>",
  g = (pos: string, children: string, attrs = "") =>
    '<g transform="' + pos + '" ' + attrs + ">" + children + "</g>",
  circ = (x: number, y: number, r: number, f: string) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>',
  path = (d: string, c: string, w = 1, f = "none") =>
    '<path d="' +
    d +
    '" fill="' +
    f +
    '" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" stroke-linejoin="round" stroke-linecap="round"/>',
  use = (n: string) => "url(#" + n + ")";
function grad(id: string, colors: string[], x = 0, y = 1) {
  return (
    '<linearGradient id="' +
    id +
    '" x2="' +
    x +
    '" y2="' +
    y +
    '">' +
    colors
      .map(
        (v, i) =>
          '<stop offset="' +
          (Array.isArray(v) ? v[0] : i / (colors.length - 1)) +
          '" stop-color="' +
          (Array.isArray(v) ? v[1] : v) +
          '"/>',
      )
      .join("") +
    "</linearGradient>"
  );
}
const metal =
  grad(
    "rim",
    [
      "#87878b",
      "#fafaff",
      "#666572",
      "#242430",
      "#aaa9bd",
      "#fcfcff",
      "#5e5b6a",
      "#f8faff",
      "#57545e",
    ],
    0.85,
    0.42,
  ) +
  grad("side", [
    "#2f3038",
    "#edeaff",
    "#858390",
    "#34323f",
    "#94939e",
    "#24242c",
    "#918fa7",
    "#fbfaff",
    "#676776",
    "#27272c",
  ]) +
  grad(
    "edge",
    [
      "#191920",
      "#555467",
      "#f8faff",
      "#9897a6",
      "#373646",
      "#cdcfdb",
      "#21222b",
      "#565669",
      "#eeedff",
      "#797a8a",
      "#20222e",
    ],
    1,
    0,
  ) +
  grad("light", ["#ffffff00", "#ffffff03", "#ffffff29", "#ffffff00"], 1, 0.28) +
  grad(
    "frame",
    ["#a5a7b7", "#303038", "#101014", "#393941", "#91909d", "#212127"],
    1,
    0,
  ) +
  grad(
    "deck",
    ["#464653", "#c8c9d3", "#9697a6", "#6b6b7a", "#3a3a45"],
    1,
    0.45,
  ) +
  grad("purple", ["#e0d7ff", "#b79bff", "#9981f9"], 1, 0.6) +
  grad("night", ["#272434", "#12111b", "#17151e"], 0.18, 1) +
  grad("glass", ["#ffffff13", "#ffffff02", "#ffffff00", "#b5b2ff0b"], 0.4, 1) +
  '<radialGradient id="bead" cx=".32" cy=".22" r=".82"><stop stop-color="#fff"/><stop offset=".12" stop-color="#c1bbd8"/><stop offset=".36" stop-color="#4a435d"/><stop offset=".64" stop-color="#101017"/><stop offset=".85" stop-color="#28243a"/><stop offset="1" stop-color="#b9a5ff"/></radialGradient><filter id="shade" x="-60%" y="-50%" width="220%" height="220%"><feGaussianBlur stdDeviation="19"/></filter>';
function sparkle(x: number, y: number, r: number, c: string) {
  return g(
    "translate(" + x + " " + y + ") scale(" + r / 20 + ")",
    path("M0 -20Q2 -2 20 0Q2 2 0 20Q-2 2 -20 0Q-2 -2 0 -20Z", "none", 0, c),
  );
}
const status = (col: string) =>
  txt(35, 32, "9:41", 14, col, 700) +
  rep(4, (i) => rect(231 + 4 * i, 29 - i * 2, 3, 3 + 2 * i, 1, col)) +
  path("M251 25q6 -6 12 0m-10 3q4 -4 8 0m-6 3q2 -2 4 0", col, 1.6) +
  rect(268, 22, 19, 10, 3, "none", col) +
  rect(270, 24, 15, 6, 1, col) +
  rect(289, 25, 1.5, 4, 1, col);
function helix() {
  return (
    '<g class="coil" fill="none" stroke="#341671" stroke-width="1.35" opacity=".85">' +
    rep(
      57,
      (i) =>
        '<ellipse cx="0" cy="0" rx="47" ry="21" transform="rotate(' +
        i * 6.316 +
        ") translate(39 0) rotate(" +
        i * 3.158 +
        ')"/>',
    ) +
    "</g>"
  );
}
const tick = (x: number, y: number, c = "#24202e") =>
  g("translate(" + x + " " + y + ")", path("M-5 0l3 3 7-7", c, 2));
function plan() {
  const c = "#171323",
    p = "#c1aaff";
  return (
    rect(0, 0, 320, 670, 0, use("night")) +
    status("#fff") +
    txt(21, 84, "Моя неделя", 29, "white", 700, "start", -1.7) +
    circ(280, 74, 17, "#393646") +
    txt(280, 79, "•••", 12, "#fff", 700, "middle") +
    rect(18, 106, 284, 143, 24, use("purple")) +
    g("translate(232 180) rotate(-24) scale(.71 .82)", helix()) +
    txt(35, 140, "Математика", 15, c, 700) +
    txt(34, 185, "9–13", 38, c, 700, "start", -2.6) +
    txt(36, 210, "ноября", 18, c) +
    txt(21, 286, "План занятий", 18, "white", 700) +
    txt(295, 286, "5 / 5", 14, p, 700, "end") +
    rep(5, (i) =>
      g(
        "translate(18 " + (302 + i * 56) + ")",
        rect(
          0,
          0,
          284,
          50,
          15,
          i === 0 ? "#38314d" : "#252430",
          i === 0 ? "#736092" : "none",
        ) +
          rect(7, 7, 36, 36, 11, i === 0 ? p : "#393744") +
          txt(
            25,
            30,
            ["Пн", "Вт", "Ср", "Чт", "Пт"][i],
            14,
            i === 0 ? c : "#e3e1ed",
            700,
            "middle",
          ) +
          txt(
            55,
            30,
            ["Уравнения", "Дроби", "Проценты", "Геометрия", "Повторение"][i],
            15,
            "#f1efff",
            400,
          ) +
          circ(260, 25, 9, p) +
          tick(260, 25),
      ),
    ) +
    rect(18, 597, 284, 43, 15, p) +
    txt(160, 624, "Утвердить неделю", 15, c, 700, "middle") +
    rect(105, 656, 110, 4, 2, "#eee")
  );
}
function task() {
  const c = "#151321",
    p = "#b7a0ff";
  return (
    rect(0, 0, 320, 670, 0, "#f3f2f9") +
    status(c) +
    path("M35 61l-7 7 7 7", c, 2) +
    txt(160, 74, "Редактор", 17, c, 700, "middle") +
    txt(284, 73, "•••", 11, c, 700, "middle") +
    txt(20, 126, "Понедельник", 29, c, 700, "start", -1.6) +
    txt(21, 151, "9 ноября   ·   Задание 1 из 5", 14, "#706c83") +
    rep(5, (i) => rect(20 + i * 57, 168, 52, 4, 2, i ? "#dcd9e8" : "#8861fa")) +
    rect(18, 194, 284, 141, 21, use("purple")) +
    rep(11, (i) =>
      path(
        "M" +
          (134 + 8 * i) +
          " 335Q" +
          (233 + 4 * i) +
          " " +
          (286 - 9 * i) +
          " 302 " +
          (281 - 7 * i),
        "#efe9ff65",
        1,
      ),
    ) +
    txt(37, 229, "Решите уравнение", 16, c, 700) +
    txt(36, 291, "3x + 5 = 20", 36, c, 700, "start", -1.7) +
    txt(20, 371, "Варианты ответа", 17, c, 700) +
    rep(4, (i) =>
      g(
        "translate(19 " + (386 + 45 * i) + ")",
        rect(
          0,
          0,
          282,
          39,
          13,
          i === 1 ? "#e5ddff" : "#fff",
          i === 1 ? "#9a78fc" : "#e6e5ed",
        ) +
          txt(16, 25, ["A", "B", "C", "D"][i], 14, "#68647c", 700) +
          txt(49, 26, [3, 5, 7, 15][i], 16, c, 700) +
          circ(257, 19.5, 10, i === 1 ? "#7a52e9" : "#efedf7") +
          (i === 1 ? tick(257, 20, "white") : ""),
      ),
    ) +
    rect(19, 590, 282, 48, 15, c) +
    sparkle(92, 614, 10, p) +
    txt(173, 620, "Правка с ИИ", 16, "white", 700, "middle") +
    rect(105, 656, 110, 4, 2, c)
  );
}
function screen(id: string, w: number, h: number, r: number, body: string) {
  return (
    '<clipPath id="' +
    id +
    '"><rect width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    r +
    '"/></clipPath><g clip-path="url(#' +
    id +
    ')">' +
    body +
    rect(0, 0, w, h, r, use("glass")) +
    '<g class="sheen">' +
    g("skewX(-22)", rect(0, 0, 211, h, 0, use("light"))) +
    "</g></g>"
  );
}
function phone(id: string, content: string) {
  let sides = rep(25, (i) =>
    g(
      "translate(" + (-18 + 0.75 * i) + " " + (8 - i / 3) + ")",
      rect(
        -13,
        -13,
        346,
        696,
        58,
        i === 0 || i === 24 ? use("rim") : use("side"),
      ),
    ),
  );
  const bottom = g(
    "matrix(1 0 -.65 .32 -14 683)",
    rect(55, -11, 261, 22, 10, use("edge")) +
      rect(151, -6, 49, 12, 6, "#17171c", "#adaab5", 1.6) +
      rep(10, (i) => circ(82 + i * 14 + (i >= 5 ? 61 : 0), 0, 3.8, "#08080d")),
  );
  return (
    sides +
    bottom +
    rep(3, (i) =>
      g(
        "matrix(.87 -.4 0 1 -34 " + [120, 182, 264][i] + ")",
        rect(0, 0, 10, i ? 65 : 36, 5, use("edge"), "#08090f", 1.5),
      ),
    ) +
    rep(2, (i) =>
      g(
        "matrix(1 -.42 0 1 -31 " + [80, 595][i] + ")",
        rect(0, 0, 18, 5, 0, "#30313b"),
      ),
    ) +
    rect(-12, -12, 344, 694, 57, "#09090b", use("rim"), 3.4) +
    rect(-8.7, -8.7, 337.4, 687.4, 54, "#030304", "#3a3a40", 1) +
    screen(id, 320, 670, 46, content) +
    rect(112, 10, 96, 28, 16, "#040405") +
    circ(192, 24, 7, "#12121b") +
    circ(192, 24, 4, "#101932") +
    circ(190, 22, 1.4, "#606b91") +
    rect(-1, -1, 322, 672, 47, "none", "#00000055", 1.4)
  );
}
const phonePose = (
  x: number,
  y: number,
  s: number,
  angle: number,
  skew: number,
) =>
  "translate(" +
  x +
  " " +
  y +
  ") rotate(" +
  angle +
  ") skewY(" +
  skew +
  ") scale(" +
  s * 0.916 +
  " " +
  s +
  ") translate(-160 -335)";
const phones = () => {
  const rear = phonePose(646, 328, 0.8, 13, 6),
    front = phonePose(304, 455, 0.89, 13, 6);
  return g(
    "",
    '<g class="float b">' +
      g(rear, phone("back", task())) +
      "</g>" +
      g(
        "translate(0 0)",
        g(
          front,
          rect(-24, 20, 350, 706, 60, "#020205a8"),
          'filter="url(#shade)"',
        ) + g(front, phone("front", plan())),
        'class="float"',
      ),
  );
};
function classroom() {
  let s =
    rect(0, 0, 1000, 620, 0, "#eff4fb") +
    rect(0, 0, 1000, 65, 0, "#121d35") +
    rect(24, 17, 32, 30, 8, "#81c6ff") +
    path("M31 25h18v11H31zM40 36v4m-6 0h12", "#121d35", 2) +
    txt(68, 40, "ClassControl", 22, "white", 700) +
    txt(807, 38, "Кабинет 204", 16, "#ebf2ff") +
    circ(954, 32, 18, "#546889") +
    txt(954, 38, "СШ", 14, "white", 700, "middle") +
    txt(32, 124, "Компьютеры класса", 32, "#141b33", 700, "start", -1.4) +
    rect(760, 88, 207, 48, 13, "#2565e8") +
    txt(863, 118, "Показать экран", 18, "white", 700, "middle");
  s += rep(6, (i) =>
    g(
      "translate(" +
        (32 + (i % 3) * 317) +
        " " +
        (162 + Math.floor(i / 3) * 201) +
        ")",
      rect(0, 0, 300, 185, 14, "white", i === 1 ? "#226eff" : "#d7deef", 2) +
        rect(
          9,
          9,
          282,
          129,
          8,
          ["#142340", "#143851", "#232f69", "#172e66", "#264e72", "#1e2548"][i],
        ) +
        rep(18, (j) =>
          path(
            "M10 " +
              (76 + j * 3) +
              "Q65 " +
              (15 + j * 4) +
              " 125 " +
              (76 + j * 2) +
              "T290 " +
              (44 + j * 4),
            ["#80c5ff", "#63e1dc", "#9e94ed"][i % 3],
            1.45,
          ),
        ) +
        circ(24, 162, 5, "#11b189") +
        txt(41, 168, "Компьютер 0" + (i + 1), 17, "#1a2341", 700) +
        txt(261, 166, "•••", 14, "#444b69"),
    ),
  );
  return (
    s +
    txt(30, 596, "6 в сети", 16, "#41516a", 700) +
    txt(947, 596, "Доска       Чат       Файлы", 17, "#295bca", 700, "end")
  );
}
function sport() {
  return (
    rect(0, 0, 1000, 620, 0, "#101112") +
    '<image href="' +
    hero +
    '" x="0" y="64" width="1000" height="556" preserveAspectRatio="xMidYMid slice"/>' +
    grad("tint", ["#000000ab", "#00000000"], 0.8, 0) +
    rect(0, 64, 1000, 556, 0, use("tint")) +
    txt(30, 43, "GOODSPORTS", 25, "#d9ff37", 700, "start", -1.4) +
    txt(357, 40, "Каталог       Нанесение       Команды       Контакты", 15) +
    rect(838, 13, 135, 40, 20, "#d9ff37") +
    txt(905, 39, "Заявка", 15, "#101112", 700, "middle") +
    txt(35, 253, "Экипировка", 73, "white", 700, "start", -5) +
    txt(35, 325, "для команды.", 73, "white", 700, "start", -5) +
    txt(41, 381, "Оптовые поставки KELME и FN", 22) +
    txt(41, 411, "с нанесением герба, фамилий и номеров.", 22) +
    rect(40, 452, 253, 56, 30, "#d9ff37") +
    txt(166, 487, "Подобрать экипировку", 18, "#101112", 700, "middle")
  );
}
export function orbit() {
  return (
    '<svg class="orbit" viewBox="0 0 920 815" aria-hidden="true"><defs>' +
    metal.replaceAll('id="', 'id="o_') +
    '</defs><g transform="rotate(-29 466 410)"><ellipse cx="466" cy="410" rx="483" ry="216" stroke="var(--accent)" stroke-opacity=".22" stroke-width="1.1" fill="none"/>' +
    circ(-17, 410, 7, "var(--accent)") +
    circ(949, 410, 4, "#eee") +
    '</g><g class="float b">' +
    circ(179, 119, 25, use("o_bead")) +
    circ(824, 604, 12, use("o_bead")) +
    '</g><g class="float">' +
    sparkle(779, 694, 16, "var(--accent)") +
    sparkle(101, 324, 10, "#fff") +
    sparkle(828, 137, 10, "#fff") +
    "</g></svg>"
  );
}
export const studioLights = metal;
export const phonePair = phones();
export const phoneDetail =
  g("translate(36 28)", phone("pA", plan())) +
  g("translate(407 28)", phone("pB", task()));
export const mobilePhoneDetail =
  g("translate(48 40)", phone("pC", plan())) +
  g("translate(48 776)", phone("pD", task()));
export const displayContent = [phonePair, classroom(), sport()];
