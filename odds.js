const WIN_FLOOR = 0.03;
const WIN_CAP = 0.7;
const FINALS_CAP = 0.85;

function blank(value) {
  return value == null || String(value).trim() === "";
}

function whole(value) {
  if (blank(value)) return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return null;
  return Math.round(number);
}

function pct(fraction) {
  return Math.round(fraction * 100);
}

function tipFor(input, winRate, baseline) {
  if (input.coach === "no") {
    return "Run the piece for your coach once before the meet. A coached run is the part of this number you can still change.";
  }
  if (input.practice === "new") {
    return "Give it two full run-throughs out loud. Time on the piece moves the round more than a resume does.";
  }
  if (input.decorated === "several") {
    return "You cannot change their finals. You can make your opening the clearest one in the room.";
  }
  if (winRate != null && winRate < baseline) {
    return "A short record moves fast. One clean round changes these odds more than worrying about them will.";
  }
  return "Treat the percent as a sketch of the room. The next rep is still yours.";
}

export function estimateOdds(input) {
  const rawField = whole(input.field);
  if (rawField == null || rawField < 2) return null;

  const field = Math.min(rawField, 200);
  const baseline = 1 / field;
  const finalsBaseline = Math.min(0.8, Math.max(baseline, 3 / field));
  let factor = 1;
  const reasons = [];
  let winRate = null;

  if (field !== rawField) {
    reasons.push("I counted the field as 200 so one huge number cannot shrink the chance to nothing.");
  }

  const comps = whole(input.comps);
  if (comps != null && comps >= 1) {
    const weight = Math.min(1, comps / 5);
    let wins = whole(input.wins);
    if (wins != null) {
      const capped = wins > comps;
      if (capped) wins = comps;
      winRate = wins / comps;
      const ratio = Math.min(2.2, Math.max(0.45, winRate / baseline));
      const pull = 1 + (ratio - 1) * weight * 0.5;
      factor *= pull;
      const won = capped
        ? `You listed more wins than competitions, so I used ${wins} of ${comps}.`
        : `You have won ${wins} of ${comps}.`;
      if (pull > 1.03) reasons.push(`${won} That win rate is stronger than 1 in ${field}, so the chance goes up.`);
      else if (pull < 0.97) reasons.push(`${won} That is thinner than an even 1 in ${field}, so the chance goes down.`);
      else reasons.push(`${won} That is close to an even split in this field, so the record barely moves the number.`);
    }

    const finals = whole(input.finals);
    if (finals != null) {
      const rate = Math.min(finals, comps) / comps;
      const delta = Math.min(0.1, Math.max(-0.1, (rate - 0.35) * 0.3)) * weight;
      factor *= 1 + delta;
      if (delta >= 0.02) reasons.push("Making finals often enough nudges this up.");
      else if (delta <= -0.02) reasons.push("Finals have been rare in your rounds, which nudges this down.");
    }

    const top3 = whole(input.top3);
    if (top3 != null) {
      const rate = Math.min(top3, comps) / comps;
      const delta = Math.min(0.08, Math.max(-0.08, (rate - 0.2) * 0.25)) * weight;
      factor *= 1 + delta;
      if (delta >= 0.015) reasons.push("Top-3 finishes add a little more.");
      else if (delta <= -0.015) reasons.push("Few top-3 finishes take a little off.");
    }
  } else if (whole(input.wins) != null || whole(input.finals) != null || whole(input.top3) != null) {
    reasons.push("Placings need a competition count, so I left the record out until that line is filled.");
  }

  const others = {
    fewer: [1.12, "The others have done fewer competitions than you, which raises it."],
    same: [1, ""],
    more: [0.88, "The others have done more competitions than you, which lowers it."],
  };
  if (others[input.others]) {
    factor *= others[input.others][0];
    if (others[input.others][1]) reasons.push(others[input.others][1]);
  }

  const decorated = {
    none: [1.08, "No past finalists or state qualifiers that you know of, so the room is a bit kinder."],
    some: [0.92, "One or two past finalists or state qualifiers pull it down."],
    several: [0.78, "Several past finalists or state qualifiers pull it down further."],
  };
  if (decorated[input.decorated]) {
    factor *= decorated[input.decorated][0];
    if (decorated[input.decorated][1]) reasons.push(decorated[input.decorated][1]);
  }

  const practice = {
    new: [0.9, "The piece is just started, so I took a little off."],
    weeks: [1, ""],
    month: [1.06, "A month or more with the piece adds a little."],
    season: [1.1, "A full season with the piece adds a little more."],
  };
  if (practice[input.practice]) {
    factor *= practice[input.practice][0];
    if (practice[input.practice][1]) reasons.push(practice[input.practice][1]);
  }

  const coach = {
    no: [0.92, "It has not been performed for a coach yet, which lowers it a bit."],
    once: [1.02, "One coach run adds a small bump."],
    few: [1.08, "A few coach runs add a bump."],
  };
  if (coach[input.coach]) {
    factor *= coach[input.coach][0];
    if (coach[input.coach][1]) reasons.push(coach[input.coach][1]);
  }

  const rawWin = baseline * factor;
  const rawFinals = finalsBaseline * factor;
  const win = Math.min(WIN_CAP, Math.max(WIN_FLOOR, rawWin));
  const finals = Math.min(FINALS_CAP, Math.max(win, rawFinals));
  if (win !== rawWin || finals !== rawFinals) {
    reasons.push("I kept the result between 3% and 70% for a win, and no higher than 85% for a top 3, so the guess cannot pretend to be certain.");
  }

  const moved = reasons.some((line) => !line.startsWith("I counted the field") && !line.startsWith("I kept the result"));
  if (!moved) reasons.push("The other lines are blank or neutral, so this stays at an even split.");

  return {
    field,
    baselineWin: baseline,
    baselineFinals: finalsBaseline,
    baselineFinalsPct: pct(finalsBaseline),
    win,
    finals,
    winPct: pct(win),
    finalsPct: Math.max(pct(win), pct(finals)),
    baselinePct: pct(baseline),
    reasons,
    tip: tipFor(input, winRate, baseline),
  };
}
