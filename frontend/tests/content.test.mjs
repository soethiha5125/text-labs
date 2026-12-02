import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { getVisibleHints, isSolutionVisible } from "../dist/content.js";
import { isChallengeList, isLessonList } from "../dist/models.js";

test("progressive hints reveal only the requested prefix", () => {
  assert.deepEqual(getVisibleHints(["first", "second", "third"], 2), ["first", "second"]);
});

test("progressive hint count is clamped to available hints", () => {
  assert.deepEqual(getVisibleHints(["first"], 8), ["first"]);
  assert.deepEqual(getVisibleHints(["first"], -1), []);
});

test("solution remains hidden until completion or an explicit request", () => {
  assert.equal(isSolutionVisible(false, false), false);
  assert.equal(isSolutionVisible(false, true), true);
  assert.equal(isSolutionVisible(true, false), true);
});

test("structured lesson and challenge files satisfy their typed contracts", async () => {
  const lessonData = JSON.parse(await readFile(new URL("../data/lessons.json", import.meta.url), "utf8"));
  const challengeData = JSON.parse(await readFile(new URL("../data/challenges.json", import.meta.url), "utf8"));

  assert.equal(isLessonList(lessonData), true);
  assert.equal(isChallengeList(challengeData), true);
  assert.equal(isLessonList([{}]), false);
  assert.equal(isChallengeList([{ solution: {} }]), false);
});
