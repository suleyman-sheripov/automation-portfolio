import { test } from "node:test";
import assert from "node:assert/strict";
import { Box3, Vector3 } from "three";
import { model, pose, chassis } from "../src/model.ts";
test("lid and deck share a hinge and matching outer dimensions", () => {
  for (const i of [1, 2, 3]) {
    const group = model(i);
    const lid = group.getObjectByName("lid"),
      deck = group.getObjectByName("deck");
    assert.equal(lid.parent, deck.parent);
    for (const item of [lid, deck]) {
      const g = item.children[0].geometry;
      g.computeBoundingBox();
      const { x, y } = g.boundingBox.getSize(new Vector3());
      assert.ok(Math.abs(x - chassis.width) < 1e-6);
      assert.ok(Math.abs(y - chassis.length) < 1e-6);
    }
    pose(group, i, 0.9, 0.1);
    assert.ok(
      lid
        .getWorldPosition(new Vector3())
        .distanceTo(deck.getWorldPosition(new Vector3())) < 1e-6,
    );
  }
});
test("3D scenes remain inside camera range on rotation", () => {
  for (const i of [-1, 0, 1, 2, 3]) {
    const group = model(i);
    for (const yaw of [-Math.PI, -1, 0, 1, Math.PI]) {
      pose(group, i, yaw, 0.32);
      const box = new Box3().setFromObject(group);
      assert.ok(box.max.z < 9.4 && !box.isEmpty());
    }
  }
});

import { projects } from "../src/projects.ts";
import { existsSync } from "node:fs";
test("all fourteen gallery frames and device textures exist", () => {
  const frames = projects.flatMap((p) => p.screens.map(([s]) => s));
  assert.equal(new Set(frames).size, 14);
  for (const id of frames)
    assert.ok(existsSync("public/screens/" + id + ".webp"));
  projects.forEach((p, i) =>
    model(i).traverse((m) => {
      if (m.name === "screen")
        assert.ok(p.screens.some(([s]) => s === m.userData.map));
    }),
  );
});

import { readFileSync } from "node:fs";
import { projectLaptop, depth, width } from "../src/projection.ts";
test("projected panels share both ends of the hinge", () => {
  for (const view of [1, 2])
    for (const x of [-1, 0, 1]) {
      const { deck, lid } = projectLaptop(view, x, 0.5);
      const [a, b, c, d, e, f] = lid(),
        [g, h, , , i, j] = deck();
      for (const u of [0, width]) {
        assert.ok(Math.abs(a * u + c * depth + e - (g * u + i)) < 0.00001);
        assert.ok(Math.abs(b * u + d * depth + f - (h * u + j)) < 0.00001);
      }
    }
});
test("catalog snapshot has two paths to one unavailable URL", () => {
  const data = JSON.parse(readFileSync("src/audit-data.json", "utf8")),
    errors = data.filter((r) => r[4] === "404");
  assert.equal(data.length, 376);
  assert.equal(new Set(data.map((r) => r[3])).size, 203);
  assert.equal(errors.length, 2);
  assert.equal(new Set(errors.map((r) => r[3])).size, 1);
});

test("both GOODSPORTS prototypes remain on separate laptops in 3D", () => {
  const group = model(3);
  const names = [];
  group.traverse((m) => {
    if (m.name === "screen") names.push(m.userData.map);
  });
  assert.deepEqual(names.sort(), ["goods-home", "goods-team"]);
});

import { wheelGesture } from "../src/gesture.ts";
test("one trackpad gesture advances exactly one slide, even across sections", () => {
  const next = wheelGesture();
  assert.equal(next(20, 0), 0);
  assert.equal(next(20, 20), 1);
  for (let t = 40; t <= 2000; t += 20) assert.equal(next(60, t), 0);
  assert.equal(next(-100, 2300), -1);
  assert.equal(next(100, 2600), 0);
  assert.equal(next(100, 3300, true), 0);
  assert.equal(next(100, 3400), 0);
  assert.equal(next(100, 3700), 1);
});
