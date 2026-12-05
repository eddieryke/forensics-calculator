import assert from "node:assert/strict";
import test from "node:test";
import { CATEGORIES } from "../lib/categories.js";
import { buildAdvice } from "../lib/coach.js";

test("the browser coach covers every event without a server", () => {
  assert.equal(CATEGORIES.length, 14);
  for (const category of CATEGORIES) {
    const advice = buildAdvice(category.id, category.sample, "11");
    assert.match(advice.greeting, new RegExp(category.name));
    assert.equal(advice.steps.length, 3);
    assert.match(advice.sections[0].body, new RegExp(category.timeLabel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
  const middle = buildAdvice("storytelling", "A picture book about a fox who loses a red mitten.", "7");
  assert.match(middle.sections[0].body, /3:00–6:00/);
  assert.match(middle.greeting, /7th grade/);
});
