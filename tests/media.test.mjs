import { test } from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { projects } from "../src/projects.ts";
import { stageImages, screenURL, previewFits } from "../src/media.ts";

test("preloads match both visible screens, then only creative covers", () => {
  const covers = ["first.webp", "next.webp"];
  const images = (i) => stageImages(i, projects, covers, true);
  assert.deepEqual(images(-1), []);
  assert.deepEqual(images(0), [
    screenURL("taskbook-plan"),
    screenURL("taskbook-poll"),
  ]);
  assert.deepEqual(images(3), [
    screenURL("goods-team"),
    screenURL("goods-home", true),
  ]);
  assert.deepEqual(images(4), ["first.webp"]);
  assert.deepEqual(images(6), []);
  for (let i = 0; i < 4; i++)
    for (const src of images(i)) assert.ok(statSync("public/" + src).size > 0);
});
test("retina and large screens can request full resolution", () => {
  assert.equal(previewFits(1440, 900, 1), true);
  assert.equal(previewFits(1440, 900, 2), false);
  assert.equal(previewFits(390, 844, 3), true);
  assert.equal(previewFits(390, 844, 4), false);
  assert.equal(stageImages(3, projects, [], false)[1], screenURL("goods-home"));
});
test("product previews are separate and lighter, full gallery keeps the originals", () => {
  for (const id of ["goods-home", "goods-card"]) {
    const source = screenURL(id),
      thumb = screenURL(id, true);
    assert.equal(source, "./screens/" + id + ".webp");
    assert.ok(
      statSync("public/" + thumb).size <
        statSync("public/" + source).size * 0.6,
    );
  }
});
