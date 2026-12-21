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

test("one strong scroll burst cannot skip past a project", () => {
  for (const delta of [53, 100, 120, 350, 920, -100]) {
    const next = wheelGesture();
    const steps = [0, 12, 30, 75, 118, 180, 244, 320].map((t) =>
      next(delta, t),
    );
    assert.deepEqual(steps, [Math.sign(delta), 0, 0, 0, 0, 0, 0, 0]);
  }
});
test("five quick separate gestures need no animation cooldown", () => {
  const next = wheelGesture();
  for (let n = 0; n < 5; n++) {
    assert.equal(next(100, 160 * n), 1);
    assert.equal(next(100, 160 * n + 18), 0);
  }
  assert.equal(next(-80, 690), -1);
});
test("a fresh swipe during a fading tail can advance immediately", () => {
  const next = wheelGesture();
  const burst = [7, 19, 44, 100, 120, 160, 119, 96, 60, 30, 12, 6, 3, 1];
  assert.equal(
    burst.reduce((sum, d, i) => sum + next(d, 16 * i), 0),
    1,
  );
  assert.equal(next(48, 240), 1);
  assert.equal(next(100, 258), 0);
});
test("small movements, discrete line wheels and native scrolling", () => {
  const next = wheelGesture();
  assert.equal(next(14, 0), 0);
  assert.equal(next(18, 20), 0);
  assert.equal(next(10, 36), 1);
  assert.equal(next(-1, 46), 0);
  assert.equal(next(18, 200, false, true), 1);
  assert.equal(next(18, 219, false, true), 0);
  assert.equal(next(100, 400, true), 0);
  assert.equal(next(100, 450), 0);
  assert.equal(next(100, 580), 1);
});
test("a short dip during one flick does not restart it", () => {
  const next = wheelGesture();
  assert.deepEqual(
    [100, 2, 100, 120].map((d, i) => next(d, 20 * i)),
    [1, 0, 0, 0],
  );
});

test("a second finger push can build up over several wheel samples", () => {
  const next = wheelGesture();
  const times = [0, 60, 120, 136, 168, 180, 210];
  assert.deepEqual(
    [100, 40, 15, 4, 11, 35, 80].map((d, i) => next(d, times[i])),
    [1, 0, 0, 0, 0, 1, 0],
  );
});
test("isolated dips, noise and direction bounce are not fresh gestures", () => {
  const next = wheelGesture();
  const times = [0, 30, 50, 150, 165, 185, 210, 220];
  assert.deepEqual(
    [100, 5, 28, 4, 50, -15, -10, 45].map((d, i) => next(d, times[i])),
    [1, 0, 0, 0, 0, 0, 0, 0],
  );
  assert.equal(next(-25, 240), 0);
  assert.equal(next(-18, 255), -1);
});
test("a slide's momentum does not scroll the next slide's content", () => {
  const next = wheelGesture();
  assert.equal(next(100, 0), 1);
  assert.equal(next(80, 16, true), 0);
  assert.equal(next.isPaging(), true);
  assert.equal(next(72, 200, true), 0);
  assert.equal(next.isPaging(), false);
  assert.equal(next(56, 220), 0);
});

test("two distinct quick wheel strokes advance twice, in either direction", () => {
  for (const gap of [80, 85, 90, 100, 110, 120])
    for (const dir of [1, -1]) {
      const next = wheelGesture();
      assert.deepEqual(
        [
          next(dir * 100, 0),
          next(dir * 100, 16),
          next(dir * 100, 16 + gap),
          next(dir * 100, 32 + gap),
        ],
        [dir, 0, dir, 0],
      );
    }
});
test("a second trackpad stroke can start before momentum drops to single digits", () => {
  for (const dir of [1, -1]) {
    const next = wheelGesture();
    assert.deepEqual(
      [60, 100, 81, 50, 27, 19, 23, 48, 69, 55, 18, 4].map((d, i) =>
        next(d * dir, i * 16),
      ),
      [dir, 0, 0, 0, 0, 0, 0, dir, 0, 0, 0, 0],
    );
  }
});
test("a fading tail across a delayed frame still belongs to the first gesture", () => {
  const next = wheelGesture();
  assert.deepEqual(
    [
      next(120, 0),
      next(56, 90),
      next(26, 180),
      next(18, 270),
      next(7, 360),
      next(80, 415),
    ],
    [1, 0, 0, 0, 0, 1],
  );
});
