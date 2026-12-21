import test from "node:test";
import assert from "node:assert/strict";
import {
  DRAW_MS,
  landingFrame,
  openingTransform,
  DOT_END,
} from "../src/introSim.ts";

test("the monogram opens before the letters and lands at the static SVG coordinates", () => {
  const start = landingFrame(0),
    mid = landingFrame(DRAW_MS * 0.415),
    end = landingFrame(DRAW_MS);
  assert.equal(start.stroke, 0);
  assert.equal(mid.stroke, 1);
  assert.equal(mid.hRight, 1);
  assert.ok(mid.letters.every((letter) => letter.opacity === 0));
  assert.equal(end.dotX, DOT_END);
  assert.equal(end.offset, 0);
  assert.ok(
    end.letters.every(
      (letter) =>
        letter.opacity === 1 &&
        letter.rotation === 0 &&
        letter.x === 0 &&
        letter.y === 0,
    ),
  );
  assert.deepEqual(end, landingFrame(DRAW_MS + 100));
});
test("the opening mark fits and starts at screen center on mobile and desktop", () => {
  for (const [w, h, left, top, width] of [
    [320, 568, 13, 91, 200],
    [390, 844, 18, 140, 255],
    [1440, 900, 228, 350, 374],
    [1920, 1080, 330, 430, 414],
  ]) {
    const height = (width * 616) / 4644.65951;
    const pose = openingTransform({ left, top, width, height }, w, h);
    assert.ok(Math.abs(left + width / 2 + pose.x - w / 2) < 0.01);
    assert.ok(Math.abs(top + height / 2 + pose.y - h / 2) < 0.01);
    assert.ok(width * pose.scale <= w * 0.77);
    assert.ok(height * pose.scale < h);
  }
});
