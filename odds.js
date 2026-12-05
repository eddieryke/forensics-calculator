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

function cleanLog(entries) {
  if (!Array.isArray(entries)) return [];
  return entries.map((entry) => {
    const field = whole(entry?.field);
    if (field == null || field < 2) return null;
    const rounds = Array.isArray(entry.rounds)
      ? entry.rounds.map(whole).filter((rank) => rank != null && rank >= 1 && rank <= 4)
      : [];
    const madeFinals = Boolean(entry.madeFinals);
    let place = madeFinals ? whole(entry.finalPlace) : null;
    if (place != null && place < 1) place = null;
    return {
      field: Math.min(field, 200),
      rounds,
      madeFinals,
      place,
      won: place === 1,
      top3: place != null && place <= 3,
    };
  }).filter(Boolean);
}

export function summarizeLog(entries) {
  const list = cleanLog(entries);
  const ranks = list.flatMap((entry) => entry.rounds);
  const people = list.reduce((sum, entry) => sum + entry.field, 0);
  return {
    comps: list.length,
    wins: list.filter((entry) => entry.won).length,
    finals: list.filter((entry) => entry.madeFinals).length,
    top3: list.filter((entry) => entry.top3).length,
    avgRank: ranks.length ? ranks.reduce((sum, rank) => sum + rank, 0) / ranks.length : null,
    avgField: list.length ? people / list.length : null,
  };
}

function applyLoggedRecord(list, reasons) {
  const comps = list.length;
  const weight = Math.min(1, comps / 5);
  const people = list.reduce((sum, entry) => sum + entry.field, 0);
  const wins = list.filter((entry) => entry.won).length;
  const winWeight = list.reduce((sum, entry) => sum + (entry.won ? entry.field : 0), 0);
  const weightedWinRate = winWeight / people;
  const expectedRate = comps / people;
  const advantage = Math.min(0.85, Math.max(-0.45, weightedWinRate - expectedRate));
  const pull = 1 + advantage * 0.75 * weight;
  const wonLine = wins === 0
    ? `No wins in ${comps} logged competitions, across ${people} competitors.`
    : `You won ${wins} of ${comps}. Those wins count for ${winWeight} of the ${people} competitors you faced, so a field of 20 counts for more than a field of 4.`;
  if (pull > 1.03) reasons.push(`${wonLine} That is better than an even shot in those fields, so the chance goes up.`);
  else if (pull < 0.97) reasons.push(`${wonLine} That is thinner than an even shot in those fields, so the chance goes down.`);
  else reasons.push(`${wonLine} That is close to an even shot in those fields, so wins barely move the number.`);

  let factor = pull;
  const finalsWeight = list.reduce((sum, entry) => sum + (entry.madeFinals ? entry.field : 0), 0) / people;
  const finalsDelta = Math.min(0.1, Math.max(-0.1, (finalsWeight - 0.35) * 0.3)) * weight;
  factor *= 1 + finalsDelta;
  if (finalsDelta >= 0.02) reasons.push("Making finals, with bigger fields counting more, nudges this up.");
  else if (finalsDelta <= -0.02) reasons.push("Finals have been rare next to the size of those fields, which nudges this down.");

  const topWeight = list.reduce((sum, entry) => sum + (entry.top3 ? entry.field : 0), 0) / people;
  const topDelta = Math.min(0.08, Math.max(-0.08, (topWeight - 0.2) * 0.25)) * weight;
  factor *= 1 + topDelta;
  if (topDelta >= 0.015) reasons.push("Top-3 finishes in those fields add a little more.");
  else if (topDelta <= -0.015) reasons.push("Few top-3 finishes take a little off.");

  const ranks = list.flatMap((entry) => entry.rounds);
  if (ranks.length) {
    const average = ranks.reduce((sum, rank) => sum + rank, 0) / ranks.length;
    const rankDelta = Math.min(0.12, Math.max(-0.12, (2.5 - average) * 0.08)) * weight;
    factor *= 1 + rankDelta;
    const shown = average.toFixed(1);
    if (rankDelta >= 0.015) reasons.push(`Preliminary ranks average ${shown} on the 1–4 ballot. Better than the middle, so this goes up.`);
    else if (rankDelta <= -0.015) reasons.push(`Preliminary ranks average ${shown} on the 1–4 ballot. Past the middle, so this goes down.`);
    else reasons.push(`Preliminary ranks average ${shown}, close to the middle of a 1–4 ballot, so they barely move it.`);
  }

  return { factor, winRate: wins / comps };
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

  const logged = cleanLog(input.log);
  if (logged.length) {
    const loggedRecord = applyLoggedRecord(logged, reasons);
    factor *= loggedRecord.factor;
    winRate = loggedRecord.winRate;
  } else if (whole(input.comps) != null && whole(input.comps) >= 1) {
    const comps = whole(input.comps);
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
