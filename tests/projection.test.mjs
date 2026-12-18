import test from "node:test";
import assert from "node:assert/strict";
import { width, depth, projectLaptop } from "../src/projection.ts";
function point([a, b, c, d, e, f], x, y) {
  return [a * x + c * y + e, b * x + d * y + f];
}
test("body follows the 13-inch Air footprint", () =>
  assert.ok(Math.abs(width / depth - 30.41 / 21.5) < 0.001));
for (const view of [1, 2]) {
  test("hinge stays attached throughout pointer travel, view " + view, () => {
    for (const dx of [-1, 0, 1])
      for (const dy of [-1, 0, 1]) {
        const { lid, deck } = projectLaptop(view, dx, dy);
        for (const x of [0, width]) {
          const [a, b] = point(lid(), x, depth),
            [c, d] = point(deck(), x, 0);
          assert.ok(Math.hypot(a - c, b - d) < 1e-6);
          for (const plane of [lid(), deck(), deck(26)])
            for (const y of [0, depth]) {
              const [u, v] = point(plane, x, y);
              assert.ok(
                u > -25 && u < 945 && v > -12 && v < 838,
                JSON.stringify({ u, v }),
              );
            }
        }
      }
  });
}
