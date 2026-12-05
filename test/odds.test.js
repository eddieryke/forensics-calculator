import assert from "node:assert/strict";
import test from "node:test";
import { estimateOdds, summarizeLog } from "../odds.js";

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

test("a win in a larger field counts for more than a win in a small one", () => {
  const big = estimateOdds({ field: 8, log: [{ field: 20, madeFinals: true, finalPlace: 1, rounds: [1] }] });
  const small = estimateOdds({ field: 8, log: [{ field: 4, madeFinals: true, finalPlace: 1, rounds: [1] }] });
  assert.ok(big.win > small.win);
  assert.match(big.reasons.join(" "), /field of 20/);
});

test("better preliminary ranks raise the chance", () => {
  const high = estimateOdds({ field: 8, log: [{ field: 8, rounds: [1, 1], madeFinals: false }] });
  const low = estimateOdds({ field: 8, log: [{ field: 8, rounds: [4, 4], madeFinals: false }] });
  assert.ok(high.win > low.win);
  assert.match(high.reasons.join(" "), /Preliminary ranks/);
});

test("the log summary counts wins, finals, top 3, ranks, and field size", () => {
  const summary = summarizeLog([
    { field: 18, rounds: [2, 1], madeFinals: true, finalPlace: 1 },
    { field: 6, rounds: [3, 4], madeFinals: false },
    { field: 12, rounds: [1, 2, 1], madeFinals: true, finalPlace: 2 },
  ]);
  assert.equal(summary.comps, 3);
  assert.equal(summary.wins, 1);
  assert.equal(summary.finals, 2);
  assert.equal(summary.top3, 2);
  assert.ok(summary.avgRank > 1 && summary.avgRank < 3);
  assert.equal(Math.round(summary.avgField), 12);
});
