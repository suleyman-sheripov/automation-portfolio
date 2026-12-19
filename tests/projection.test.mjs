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

test("each desktop project presents two different screens", () => {
  for (const i of [1, 2, 3]) {
    const names = [];
    model(i).traverse((m) => {
      if (m.name === "screen") names.push(m.userData.map);
    });
    assert.deepEqual(
      names,
      projects[i].screens.slice(0, 2).map(([id]) => id),
    );
    assert.equal(new Set(names).size, 2);
  }
});
test("all workflow steps link to an existing project screen", () => {
  for (const project of projects) {
    assert.ok(project.flow.length >= 3);
    for (const [label, body, i] of project.flow)
      assert.ok(label && body && project.screens[i]);
  }
});
import { wheelGesture } from "../src/gesture.ts";
test("five consecutive notches and rapid reversal have no cooldown", () => {
  const next = wheelGesture();
  for (let i = 0; i < 5; i++) assert.equal(next(100, 30 * i, false, true), 1);
  assert.equal(next(-100, 150, false, true), -1);
});
test("trackpad accepts sustained scrolling and quick new gestures", () => {
  const next = wheelGesture();
  assert.deepEqual(
    [0, 105, 210, 315, 420].map((t) => next(64, t)),
    [1, 1, 1, 1, 1],
  );
  assert.equal(next(-60, 440), -1);
  assert.equal(next(-60, 460), 0);
  assert.equal(next(-60, 480), 0);
  assert.equal(next(-90, 500), 0);
  assert.equal(next(-90, 520), -1);
});
test("ignore the tail of a flick and preserve native scrolling", () => {
  const next = wheelGesture();
  const flick = [
    8, 18, 34, 41, 39, 33, 30, 26, 22, 17, 14, 10, 7, 5, 4, 3, 2, 1,
  ];
  assert.equal(
    flick.map((d, i) => next(d, i * 15)).reduce((a, b) => a + b),
    1,
  );
  assert.equal(next(60, 400, true), 0);
  assert.equal(next(60, 430), 0);
  assert.equal(next(60, 540), 1);
});

test("repeated pixel wheel events need no long pause", () => {
  const next = wheelGesture();
  for (const t of [0, 45, 90, 135, 180]) assert.equal(next(53, t), 1);
});
