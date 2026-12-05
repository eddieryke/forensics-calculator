import assert from "node:assert/strict";
import test from "node:test";
import { estimateOdds } from "../odds.js";

test("baseline is one divided by the field", () => {
  const odds = estimateOdds({ field: 6 });
  assert.equal(odds.baselinePct, 17);
  assert.equal(odds.winPct, 17);
  assert.ok(odds.finalsPct > odds.winPct);
  assert.match(odds.reasons.join(" "), /even split|blank or neutral/i);
});

test("a stronger record raises the chance and a tougher room lowers it", () => {
  const base = estimateOdds({ field: 8 });
  const strong = estimateOdds({ field: 8, comps: 8, wins: 4, finals: 6, top3: 4 });
  const tough = estimateOdds({
    field: 8,
    comps: 8,
    wins: 0,
    finals: 0,
    top3: 0,
    others: "more",
    decorated: "several",
  });
  assert.ok(strong.win > base.win);
  assert.ok(tough.win < base.win);
  assert.match(strong.reasons.join(" "), /stronger/);
  assert.match(tough.reasons.join(" "), /thinner|more competitions|Several/);
});

test("results stay inside a modest range", () => {
  const hot = estimateOdds({
    field: 2,
    comps: 10,
    wins: 10,
    finals: 10,
    top3: 10,
    others: "fewer",
    decorated: "none",
    practice: "season",
    coach: "few",
  });
  const cold = estimateOdds({
    field: 40,
    comps: 12,
    wins: 0,
    finals: 0,
    top3: 0,
    others: "more",
    decorated: "several",
    practice: "new",
    coach: "no",
  });
  assert.ok(hot.winPct <= 70);
  assert.ok(hot.finalsPct <= 85);
  assert.ok(hot.finalsPct >= hot.winPct);
  assert.ok(cold.winPct >= 3);
  assert.ok(cold.winPct <= 70);
});

test("blank optional answers do not invent a record", () => {
  const bare = estimateOdds({ field: 5 });
  const blanks = estimateOdds({
    field: 5,
    comps: "",
    wins: "",
    finals: "",
    top3: "",
    others: "",
    decorated: "",
    practice: "",
    coach: "",
  });
  assert.equal(bare.winPct, blanks.winPct);
  assert.equal(estimateOdds({ field: 1 }), null);
  assert.equal(estimateOdds({}), null);
});

test("wins cannot outnumber competitions", () => {
  const odds = estimateOdds({ field: 6, comps: 4, wins: 9 });
  assert.match(odds.reasons.join(" "), /more wins than competitions/);
});
