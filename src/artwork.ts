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
      g(
        rear,
        phone(
          "back",
          '<image href="./screens/taskbook-poll.webp" x="-0.5" y="0" width="321" height="670" preserveAspectRatio="none"/>',
        ),
      ) +
      "</g>" +
      g(
        "translate(0 0)",
        g(
          front,
          rect(-24, 20, 350, 706, 60, "#020205a8"),
          'filter="url(#shade)"',
        ) +
          g(
            front,
            phone(
              "front",
              '<image href="./screens/taskbook-plan.webp" x="-0.5" y="0" width="321" height="670" preserveAspectRatio="none"/>',
            ),
          ),
        'class="float"',
      ),
  );
};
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
