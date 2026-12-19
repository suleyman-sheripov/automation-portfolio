import { Mesh, Vector3, type Group } from "three";
import { rows, type Finish } from "./model";
type Pixels = { width: number; height: number; data: Uint32Array };
const maps = new Map<string, Pixels>();
const pack = (r: number, g: number, b: number) =>
  0xff000000 |
  (Math.min(255, b) << 16) |
  (Math.min(255, g) << 8) |
  Math.min(255, r);
function surface(
  width: number,
  height: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  paint(ctx);
  return {
    width,
    height,
    data: new Uint32Array(ctx.getImageData(0, 0, width, height).data.buffer),
  };
}
export async function texture(key: string) {
  if (maps.has(key)) return;
  if (key === "keys") {
    maps.set(
      key,
      surface(1400, 600, (ctx) => {
        ctx.fillStyle = "#202127";
        ctx.fillRect(0, 0, 1400, 600);
        ctx.fillStyle = "#ebeff8";
        ctx.textAlign = "center";
        rows.forEach((row, j) =>
          row.forEach((k, i) => {
            ctx.font = (k.length > 1 ? "13px" : "26px") + " Arial";
            ctx.fillText(k, 100 * i + 50, 100 * j + 52);
          }),
        );
      }),
    );
  } else if (key === "grill") {
    maps.set(
      key,
      surface(88, 608, (ctx) => {
        ctx.fillStyle = "#888891";
        ctx.fillRect(0, 0, 88, 608);
        for (let x = 0; x < 88; x += 4)
          for (let y = 0; y < 608; y += 4) {
            ctx.fillStyle = "#373940";
            ctx.fillRect(x, y, 3, 3);
          }
      }),
    );
  } else {
    const im = new Image();
    im.src = "./screens/" + key + ".webp";
    await im.decode();
    maps.set(
      key,
      surface(im.width, im.height, (c) => c.drawImage(im, 0, 0)),
    );
  }
}
// Studio light strips reflected by the eye-space normals, cached by finish.
function material(finish: Finish) {
  const cached = maps.get(finish);
  if (cached) return cached;
  const width = 384,
    data = new Uint32Array(width * width);
  const band = (x: number, w: number) => Math.exp(-(x * x) / (w * w));
  for (let i = 0; i < data.length; i++) {
    const x = ((i % width) / width) * 2 - 1,
      y = (Math.floor(i / width) / width) * 2 - 1;
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    const u = 2 * x * z,
      v = 2 * y * z,
      q = 2 * z * z - 1;
    const a = v - 0.37 * u + 0.16 * q,
      b = u + 0.31 * v;
    const key =
      band(a - 0.52, 0.205) * 196 +
      band(a - 0.34, 0.029) * 99 +
      band(a + 0.7, 0.082) * 133;
    const edge =
      band(b + 0.67, 0.12) * 128 +
      band(b - 0.88, 0.039) * 171 +
      band(b + 0.46, 0.024) * 100;
    const fill = band(a + 0.38, 0.26) * 74 + band(a - 0.87, 0.26) * 111;
    const rim = Math.pow(1 - z, 4) * 204;
    const light = 10 + key + edge + fill + rim;
    const violet =
      band(v - 0.17 * u + 0.24, 0.194) * (0.8 + 0.55 * u) + 0.35 * (1 - z);
    let r = light * 0.96 + violet * 74,
      g = light * 0.97 + violet * 47,
      l = light + violet * 157;
    if (finish === "alloy") {
      const base =
        44 +
        61 * Math.max(0, 0.22 * z + 0.93 * y - 0.48 * x) +
        0.42 * light +
        38 * band(x + 0.12, 0.19);
      r = base;
      g = base + 2;
      l = base + 9 + violet * 9;
    } else if (finish === "black" || finish === "glass") {
      const f = finish === "black" ? 0.046 : 0.19;
      r = r * f + 4;
      g = g * f + 5;
      l = l * f + 8;
    } else if (finish === "lilac") {
      r = r * 0.79 + 17;
      g = g * 0.71 + 13;
      l = l + 36;
    } else if (finish === "blue") {
      r = r * 0.16;
      g = g * 0.24;
      l = l * 0.41 + 15;
    }
    data[i] = pack(r, g, l);
  }
  const result = { width, height: width, data };
  maps.set(finish, result);
  return result;
}
// Perspective projection into a depth buffer. UVs are stored divided by
// camera distance and recovered per fragment, including at oblique angles.
export function raster(root: Group, canvas: HTMLCanvasElement, size: number) {
  const width = size,
    height = Math.round(size * 0.9),
    distance = 9.4;
  if (canvas.width !== width) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext("2d")!,
    frame = ctx.createImageData(width, height);
  const color = new Uint32Array(frame.data.buffer),
    depth = new Float32Array(width * height);
  const pos = new Vector3(),
    nor = new Vector3();
  let left = Infinity,
    right = -Infinity,
    top = Infinity,
    bottom = -Infinity;
  const objects: {
    buf: Float32Array;
    idx: ArrayLike<number>;
    tex: Pixels;
    mapped: boolean;
    screen: boolean;
  }[] = [];
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const geo = o.geometry,
      idx = geo.index.array,
      attr = geo.attributes;
    const tex = maps.get(o.userData.map),
      buf = new Float32Array(attr.position.count * 5);
    for (let i = 0, j = 0; i < attr.position.count; i++, j += 5) {
      pos.fromBufferAttribute(attr.position, i).applyMatrix4(o.matrixWorld);
      const w = 1 / (distance - pos.z);
      const x = pos.x * w,
        y = -pos.y * w;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      buf[j] = x;
      buf[j + 1] = y;
      buf[j + 2] = w;
      if (tex) {
        buf[j + 3] = attr.uv.getX(i) * w;
        buf[j + 4] = (1 - attr.uv.getY(i)) * w;
      } else {
        nor
          .fromBufferAttribute(attr.normal, i)
          .transformDirection(o.matrixWorld);
        // View vector changes across the face of a wide object.
        buf[j + 3] = 0.5 + 0.499 * (nor.x + x * nor.z);
        buf[j + 4] = 0.5 + 0.499 * (nor.y - y * nor.z);
      }
    }
    objects.push({
      buf,
      idx,
      tex: tex ?? material(o.name as Finish),
      mapped: !!tex,
      screen: o.name === "screen",
    });
  });
  const scale =
    0.935 * Math.min(width / (right - left), height / (bottom - top));
  for (const { buf: p, idx, tex, mapped, screen } of objects) {
    const tw = tex.width,
      th = tex.height;
    for (let j = 0; j < p.length; j += 5) {
      p[j] = (p[j] - (left + right) * 0.5) * scale + width * 0.5;
      p[j + 1] = (p[j + 1] - (top + bottom) * 0.5) * scale + height * 0.5;
    }
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i] * 5,
        b = idx[i + 1] * 5,
        c = idx[i + 2] * 5;
      const x = p[a],
        y = p[a + 1],
        bx = p[b] - x,
        by = p[b + 1] - y,
        cx = p[c] - x,
        cy = p[c + 1] - y;
      const det = bx * cy - by * cx;
      if (det >= -1e-6) continue;
      const x0 = Math.ceil(Math.min(x, p[b], p[c])),
        x1 = Math.floor(Math.max(x, p[b], p[c]));
      const y0 = Math.ceil(Math.min(y, p[b + 1], p[c + 1])),
        y1 = Math.floor(Math.max(y, p[b + 1], p[c + 1]));
      for (let py = y0; py <= y1; py++) {
        let s = ((x0 - x) * cy - (py - y) * cx) / det,
          t = ((py - y) * bx - (x0 - x) * by) / det;
        for (
          let px = x0, k = py * width + x0;
          px <= x1;
          px++, k++, s += cy / det, t -= by / det
        ) {
          const f = 1 - s - t;
          if (f < -0.000001 || s < -0.000001 || t < -0.000001) continue;
          const w = f * p[a + 2] + s * p[b + 2] + t * p[c + 2];
          if (depth[k] >= w) continue;
          depth[k] = w;
          const z = mapped ? 1 / w : 1;
          const u = z * (f * p[a + 3] + s * p[b + 3] + t * p[c + 3]),
            v = z * (f * p[a + 4] + s * p[b + 4] + t * p[c + 4]);
          let col =
            tex.data[
              Math.min(tw - 1, Math.max(0, (u * tw) | 0)) +
                Math.min(th - 1, Math.max(0, (v * th) | 0)) * tw
            ];
          if (screen) {
            const shine = Math.max(0, 1 - u * 1.6 - v) * 24;
            col = pack(
              (col & 255) + shine,
              ((col >> 8) & 255) + shine,
              ((col >> 16) & 255) + shine,
            );
          }
          color[k] = col;
        }
      }
    }
  }
  // Supersample resting poses. Downsample once so even thin highlights stay legible on low-DPI displays.
  ctx.putImageData(frame, 0, 0);
  if (size > 740) {
    const target = Math.round(
      Math.max(460, canvas.clientWidth * Math.min(2, window.devicePixelRatio)),
    );
    if (target < width * 0.9) {
      const temp = document.createElement("canvas");
      temp.width = target;
      temp.height = Math.round(target * 0.9);
      const tmp = temp.getContext("2d")!;
      tmp.imageSmoothingQuality = "high";
      tmp.drawImage(canvas, 0, 0, temp.width, temp.height);
      canvas.width = temp.width;
      canvas.height = temp.height;
      ctx.drawImage(temp, 0, 0);
    }
  }
}
