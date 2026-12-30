import assert from "node:assert/strict";
import { test } from "node:test";
import { GLOSSARY, isModuleId, MODULES } from "./curriculum.ts";
import { decodeProgress, moduleComplete, useProgress } from "./progress.ts";

test("the course has unique, routable lessons and answerable quizzes", () => {
  assert.equal(new Set(MODULES.map((m) => m.id)).size, 8);
  assert.equal(new Set(GLOSSARY.map((g) => g.term)).size, 36);
  assert.equal(isModuleId("constructor"), false);
  assert.equal(isModuleId("__proto__"), false);
  for (const [i, lesson] of MODULES.entries()) {
    assert.ok(isModuleId(lesson.id));
    assert.equal(lesson.number, String(i + 1).padStart(2, "0"));
    assert.ok(lesson.sections.length > 0);
    assert.equal(new Set(lesson.quiz.map((q) => q.id)).size, 4);
    for (const q of lesson.quiz) {
      assert.ok(q.choices[q.answer]?.trim(), q.id);
      assert.equal(new Set(q.choices).size, q.choices.length);
      assert.ok(q.why.trim());
    }
  }
});

test("older progress snapshots retain valid reads and scores only", () => {
  const snapshot = JSON.stringify({
    version: 0,
    state: {
      read: ["atom", "atom", "toString", "old"],
      quizBest: { atom: 50, radioactivity: 75, chain: "75", waste: 105, fission: -1, unknown: 100 },
    },
  });
  const { read, quizBest } = decodeProgress(snapshot);
  assert.deepEqual(read, ["atom"]);
  assert.deepEqual(quizBest, { atom: 50, radioactivity: 75 });
  assert.ok(moduleComplete("atom", read, quizBest));
  assert.ok(moduleComplete("radioactivity", read, quizBest));
  assert.ok(!moduleComplete("fission", read, quizBest));
  for (const raw of [null, "{", "null", '{"version":0,"state":true}']) {
    assert.deepEqual(decodeProgress(raw), { read: [], quizBest: {} });
  }
});

test("a lower retake never removes a pass, and reset clears both paths to completion", () => {
  const { setQuiz, markRead, reset } = useProgress.getState();
  setQuiz("atom", 50);
  assert.equal(moduleComplete("atom", [], useProgress.getState().quizBest), false);
  setQuiz("atom", 75);
  setQuiz("atom", 0);
  setQuiz("constructor", 100);
  markRead("radioactivity");
  markRead("radioactivity");
  assert.deepEqual(useProgress.getState().quizBest, { atom: 75 });
  assert.deepEqual(useProgress.getState().read, ["radioactivity"]);
  reset();
  assert.deepEqual(useProgress.getState().read, []);
  assert.deepEqual(useProgress.getState().quizBest, {});
});
