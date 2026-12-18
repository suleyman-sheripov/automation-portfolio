import { Matrix4, Vector3, MathUtils } from "three";

export const width = 1030,
  depth = Math.round((width * 21.5) / 30.41);
export type View = 1 | 2;
type Point = { x: number; y: number };
export type Plane = [number, number, number, number, number, number];

function camera(view: View, x: number, y: number) {
  const yaw = MathUtils.degToRad((view === 1 ? -21 : 29) + x * 5);
  const pitch = MathUtils.degToRad((view === 1 ? 29 : 25) - y * 4);
  return new Matrix4()
    .makeRotationX(pitch)
    .multiply(new Matrix4().makeRotationY(yaw));
}

// World coordinates in model units. Both panels start at the same hinge.
function surfaces(rotation: Matrix4) {
  const tilt = MathUtils.degToRad(14);
  const project = (x: number, y: number, z: number) => {
    const p = new Vector3(x - width / 2, y, z).applyMatrix4(rotation);
    return { x: p.x, y: -p.y };
  };
  return {
    lid: (x: number, y: number, d = 0) =>
      project(
        x,
        (depth - y) * Math.cos(tilt) - d * Math.sin(tilt),
        -(depth - y) * Math.sin(tilt) - d * Math.cos(tilt),
      ),
    deck: (x: number, y: number, d = 0) => project(x, -d, y),
  };
}
function frame(view: View) {
  const { lid, deck } = surfaces(camera(view, 0, 0));
  const bounds = [lid, deck].flatMap((panel) => [
    panel(0, 0),
    panel(width, 0),
    panel(0, depth),
    panel(width, depth),
  ]);
  const xs = bounds.map((p) => p.x),
    ys = bounds.map((p) => p.y);
  const left = Math.min(...xs),
    right = Math.max(...xs),
    top = Math.min(...ys),
    bottom = Math.max(...ys);
  return {
    cx: (left + right) / 2,
    cy: (top + bottom) / 2,
    k: Math.min(868 / (right - left), 726 / (bottom - top)),
  };
}
const frames = { 1: frame(1), 2: frame(2) };
export function projectLaptop(view: View, x = 0, y = 0) {
  const { k, cx, cy } = frames[view];
  const { lid, deck } = surfaces(camera(view, x, y));
  function plane(
    panel: (x: number, y: number, d: number) => Point,
    d: number,
  ): Plane {
    const o = panel(0, 0, d),
      u = panel(1, 0, d),
      v = panel(0, 1, d);
    return [
      (u.x - o.x) * k,
      (u.y - o.y) * k,
      (v.x - o.x) * k,
      (v.y - o.y) * k,
      460 + (o.x - cx) * k,
      403 + (o.y - cy) * k,
    ];
  }
  return { lid: (d = 0) => plane(lid, d), deck: (d = 0) => plane(deck, d) };
}
export function matrix(plane: Plane) {
  return "matrix(" + plane.map((n) => n.toFixed(6)).join(" ") + ")";
}
