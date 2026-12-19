import { test } from "node:test";
import assert from "node:assert/strict";
import { Box3, Vector3 } from "three";
import { model, pose, chassis } from "../src/model.ts";
test("lid and deck share a hinge and matching outer dimensions", () => {
  for (const i of [1, 2]) {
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
  for (const i of [-1, 0, 1, 2]) {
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
test("all ten gallery frames and device textures exist", () => {
  const frames = projects.flatMap((p) => p.screens.map(([s]) => s));
  assert.equal(new Set(frames).size, 10);
  for (const id of frames)
    assert.ok(existsSync("public/screens/" + id + ".webp"));
  projects.forEach((p, i) =>
    model(i).traverse((m) => {
      if (m.name === "screen")
        assert.ok(p.screens.some(([s]) => s === m.userData.map));
    }),
  );
});
