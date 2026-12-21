import { projects } from "./projects.ts";
import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  SphereGeometry,
  TorusKnotGeometry,
} from "three";

export const chassis = { width: 3.041, length: 2.15, tilt: 0.225 };
export type Finish =
  | "chrome"
  | "alloy"
  | "black"
  | "glass"
  | "lilac"
  | "blue"
  | "keys"
  | "grill"
  | "screen";
function part(
  parent: Group,
  geo: BufferGeometry,
  finish: Finish,
  x = 0,
  y = 0,
  z = 0,
) {
  const m = new Mesh(geo);
  m.position.set(x, y, z);
  m.name = finish;
  parent.add(m);
  return m;
}
// Clockwise around the back, then up the rounded edge to the front face.
// The bevel never extends past the nominal outside dimensions.
function slab(
  w: number,
  h: number,
  d: number,
  r: number,
  b: number,
  segments = 7,
) {
  const p: number[] = [],
    n: number[] = [],
    uv: number[] = [],
    t: number[] = [];
  const ring = 4 * (segments + 1);
  const steps = b ? 4 : 1;
  const count = d ? 2 * steps + 2 : 1;
  for (let j = 0; j < count; j++) {
    const sign = j <= steps && d ? -1 : 1;
    const a =
      sign < 0
        ? ((steps - j) * Math.PI) / 2 / steps
        : ((d ? j - steps - 1 : steps) * Math.PI) / 2 / steps;
    const radius = r - b * (1 - Math.cos(a)),
      z = sign * (d / 2 - b + b * Math.sin(a));
    for (let i = 0; i < ring; i++) {
      const q = Math.floor(i / (segments + 1)),
        theta = ((q + (i % (segments + 1)) / segments) * Math.PI) / 2;
      const c = Math.cos(theta),
        s = Math.sin(theta);
      const x = (q === 0 || q === 3 ? 1 : -1) * (w / 2 - r) + radius * c,
        y = (q < 2 ? 1 : -1) * (h / 2 - r) + radius * s;
      p.push(x, y, z);
      n.push(c * Math.cos(a), s * Math.cos(a), sign * Math.sin(a));
      uv.push(0.5 + x / w, 0.5 + y / h);
      const k = j * ring + i,
        l = j * ring + ((i + 1) % ring);
      if (j) t.push(k - ring, l - ring, k, k, l - ring, l);
    }
  }
  const f = (count - 1) * ring;
  for (let i = 1; i < ring - 1; i++) {
    t.push(f, f + i, f + i + 1);
    if (d) t.push(0, i + 1, i);
  }
  const g = new BufferGeometry();
  g.setIndex(t);
  g.setAttribute("position", new Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new Float32BufferAttribute(n, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  return g;
}
function phone(root: Group, side: number, screen: string) {
  const body = new Group();
  body.position.set(side * 0.776, side * 0.219, -side * 0.22);
  body.rotation.set(
    -0.13,
    side === 1 ? -0.46 : -0.285,
    side === 1 ? -0.24 : 0.135,
  );
  root.add(body);
  part(
    body,
    slab(1.32, 2.74, 0.15, 0.214, 0.019, 11),
    side === 1 ? "chrome" : "lilac",
  );
  part(body, slab(1.307, 2.727, 0.018, 0.208, 0.008, 11), "black", 0, 0, 0.076);
  part(
    body,
    slab(1.232, 2.652, 0, 0.177, 0, 13),
    "screen",
    0,
    0,
    0.086,
  ).userData.map = screen;
  part(body, slab(0.354, 0.102, 0.005, 0.05, 0.002), "black", 0, 1.239, 0.087);
  part(body, new SphereGeometry(0.023, 16, 10), "blue", 0.127, 1.239, 0.074);
  for (const [x, y, l] of [
    [-0.663, 0.665, 0.133],
    [-0.663, 0.373, 0.237],
    [-0.663, 0.075, 0.237],
    [0.663, 0.24, 0.38],
  ]) {
    part(body, slab(0.025, l, 0.059, 0.012, 0.006), "alloy", x, y, 0);
  }
  part(body, slab(1.22, 2.64, 0.012, 0.17, 0.005), "glass", 0, 0, -0.074);
}
export const rows = [
  ["esc", "☀", "☼", "▤", "⌕", "◉", "☾", "◀", "▶", "▶▶", "×", "–", "+", "◯"],
  [..."`1234567890-=", "delete"],
  ["tab", ..."QWERTYUIOP[]", "\\"],
  ["caps lock", ..."ASDFGHJKL;'", "return"],
  ["shift", ..."ZXCVBNM,./", "shift"],
  ["fn", "⌃", "⌥", "⌘", " ", "⌘", "⌥", "◀", "▲", "▶"],
];
function laptop(root: Group, screen: string) {
  const { width: w, length: h, tilt } = chassis;
  const hinge = new Group(),
    lid = new Group(),
    deck = new Group();
  root.add(hinge);
  hinge.position.set(0, -0.96, -0.81);
  hinge.add(lid, deck);
  lid.rotation.x = -tilt;
  deck.rotation.x = -Math.PI / 2;
  lid.name = "lid";
  deck.name = "deck";
  part(lid, slab(w, h, 0.048, 0.089, 0.012), "alloy", 0, h / 2, -0.024);
  part(
    lid,
    slab(w - 0.017, h - 0.019, 0.009, 0.08, 0.004),
    "black",
    0,
    h / 2,
    0.001,
  );
  part(
    lid,
    slab(2.948, 1.8425, 0, 0.041, 0),
    "screen",
    0,
    1.159,
    0.007,
  ).userData.map = screen;
  part(lid, slab(0.285, 0.07, 0.008, 0.023, 0.003), "black", 0, 2.065, 0.011);
  part(lid, new SphereGeometry(0.012, 10, 8), "blue", 0, 2.058, 0.012);
  part(lid, slab(2.46, 0.09, 0.071, 0.033, 0.013), "glass", 0, 0.044, 0.005);
  part(deck, slab(w, h, 0.102, 0.094, 0.021), "alloy", 0, -h / 2, -0.051);
  part(deck, slab(2.572, 1.026, 0.006, 0.048, 0.002), "black", 0, -0.66, 0.002);
  part(deck, slab(1.302, 0.812, 0.005, 0.054, 0.002), "glass", 0, -1.65, 0.001);
  part(deck, slab(1.292, 0.802, 0.009, 0.05, 0.004), "alloy", 0, -1.65, 0.001);
  part(
    deck,
    slab(0.515, 0.033, 0.026, 0.015, 0.009),
    "glass",
    0,
    -h + 0.009,
    -0.013,
  );
  for (const s of [-1, 1]) {
    part(
      deck,
      slab(0.134, 0.923, 0, 0.012, 0),
      "grill",
      s * 1.392,
      -0.657,
      0.001,
    );
    for (const y of [-0.25, -0.425])
      part(
        deck,
        slab(0.024, 0.104, 0.038, 0.011, 0.008),
        "black",
        (s * w) / 2 - 0.01 * s,
        y,
        -0.05,
      );
  }
  rows.forEach((row, j) => {
    const weights: number[] = row.map((k) =>
      k === " "
        ? 5.15
        : k.length > 2 && j > 0
          ? j === 4
            ? 2.25
            : j === 3
              ? 1.77
              : 1.48
          : 1,
    );
    const unit = 2.512 / weights.reduce((a, b) => a + b);
    let x = -1.256;
    weights.forEach((weight, i) => {
      const width = weight * unit;
      const key = part(
        deck,
        slab(width - 0.015, j === 0 ? 0.085 : 0.148, 0.019, 0.018, 0.006, 2),
        "keys",
        x + width / 2,
        -(j === 0 ? 0.222 : 0.354 + 0.162 * (j - 1)),
        0.012,
      );
      key.userData.map = "keys";
      const uv = key.geometry.attributes.uv;
      for (let v = 0; v < uv.count; v++) {
        uv.setXY(v, (i + uv.getX(v)) / 14, 1 - (j + 1 - uv.getY(v)) / 6);
      }
      x += width;
    });
  });
}
export function model(active: number) {
  const root = new Group();
  if (active < 0) {
    part(
      root,
      new TorusKnotGeometry(1, 0.333, 240, 36, 2, 3),
      "chrome",
    ).rotation.set(0.4, 0.25, 0.54);
    for (const [x, y, z, r] of [
      [-1.42, 0.99, 0.56, 0.13],
      [1.45, -0.91, 0.4, 0.207],
      [-1.16, -1.18, -0.1, 0.08],
    ]) {
      part(root, new SphereGeometry(r, 32, 20), "lilac", x, y, z);
    }
  } else if (active === 0) {
    phone(root, -1, "taskbook-plan");
    phone(root, 1, "taskbook-poll");
  } else {
    for (const side of [-1, 1]) {
      const item = new Group();
      item.position.set(side * 1.63, side * 1.14, -side * 0.12);
      root.add(item);
      laptop(item, projects[active].screens[side === 1 ? 1 : 0][0]);
    }
  }
  return root;
}
export function pose(
  root: Group,
  active: number,
  turn: number,
  elevation: number,
) {
  if (active > 0) {
    root.children.forEach((g, i) =>
      g.rotation.set(
        (i === 0 ? 0.66 : 0.63) + elevation,
        (i === 0 ? -0.44 : 0.44) + turn,
        0,
        "XYZ",
      ),
    );
    root.updateMatrixWorld();
    return;
  }
  root.rotation.set(
    (active < 1 ? 0 : 0.54) + elevation,
    (active < 1 ? 0 : active === 1 ? 0.448 : -0.51) + turn,
    active < 1 ? 0 : active === 1 ? -0.034 : 0.028,
    "XYZ",
  );
  root.updateMatrixWorld();
}
