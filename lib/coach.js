import { analyze } from "./analyze.js";
import { getCategory } from "./categories.js";
import { applyGrade } from "./grades.js";
import { clip, fmtMinutes } from "./text.js";

function focusLine(analysis) {
  const line = clip(analysis.sentences[0] || analysis.firstLine || analysis.raw, 120);
  return line.replace(/[.!?…]+$/g, "");
}

function editorialMissing(analysis) {
  return analysis.editorialHits === 0
    || /\b(still need|need(?:s|ed)? (?:an |the )?editorial|no editorial|without an editorial)\b/i.test(analysis.raw);
}

function measure(category, analysis) {
  const minutes = analysis.wordCount / category.wpm;
  const usable = analysis.wordCount >= 45 && !(category.prepInsideClock && analysis.mode !== "draft");
  let status = "na";
  if (usable) {
    if (minutes > category.maxMinutes + 0.2) status = "long";
    else if (!category.capOnly && minutes < category.minMinutes - 0.25) status = "short";
    else status = "ok";
  }
  return {
    minutes,
    usable,
    status,
    label: usable ? `about ${fmtMinutes(minutes)}` : null,
  };
}

function longestNote(analysis) {
  if (analysis.longest.words < 36) return "";
  return ` The longest sentence is ${analysis.longest.words} words, starting “${clip(analysis.longest.text, 80)}”. That is a likely place to cut or to breathe.`;
}

function clockBody(category, analysis, timing) {
  const parts = [category.essentials];
  const pace = `Pace guess for practice: about ${category.wpm} words a minute. That is not the judge’s stopwatch.`;

  if (!timing.usable) {
    if (category.id === "impromptu") {
      const included = category.capOnly
        ? "The six minutes include that thinking."
        : `Your ${category.timeLabel} window includes that thinking.`;
      parts.push(
        `What you typed is the prompt, not the speech. A useful split is about one minute to pick a position and two examples, then speak for most of what is left. ${included}`,
      );
    } else if (category.id === "broadcasting") {
      const words = category.capOnly
        ? `A five-minute broadcast is roughly ${Math.round(category.maxMinutes * category.wpm)} words`
        : `For this grade a broadcast is about ${Math.round(category.minMinutes * category.wpm)}–${Math.round(category.maxMinutes * category.wpm)} words (${category.timeLabel})`;
      parts.push(
        `This is a start, not a finished cast. ${words} at newscaster pace, and about a minute of that is the editorial. ${pace}`,
      );
    } else if (category.capOnly) {
      parts.push(`This reads as a prompt, not a full performance. The cap is ${category.timeLabel}. ${pace}`);
    } else {
      const low = Math.round(category.minMinutes * category.wpm);
      const high = Math.round(category.maxMinutes * category.wpm);
      parts.push(
        `This reads as a topic or a start, not a full performance. A finished ${category.name} is usually about ${low}–${high} spoken words (${category.timeLabel}). ${pace}`,
      );
    }
    return parts.join("\n\n");
  }

  const lead = analysis.mode === "outline"
    ? `If you performed only what is on the page, it is ${timing.label}.`
    : `Read aloud, this is ${timing.label}.`;

  let fit;
  if (timing.status === "long") {
    fit = `${lead} That is past ${category.timeLabel}. Trim into the window before you add anything. A judge may penalize time, and does not have to.`;
  } else if (timing.status === "short") {
    const gap = fmtMinutes(category.minMinutes - timing.minutes);
    fit = `${lead} That is about ${gap} under the low end of ${category.timeLabel}. Add one developed moment, not a pile of new claims.`;
  } else if (category.id === "broadcasting" && category.capOnly && timing.minutes < 4) {
    fit = `${lead} The cap is 5:00, and this much copy often shorts the editorial. You have room to give that editorial a full minute.`;
  } else if (category.id === "impromptu") {
    const clock = category.capOnly ? "the same six minutes" : `the ${category.timeLabel} window`;
    fit = `${lead} Prep is inside ${clock}, so your speaking time has to be shorter than this. If the draft is the speech, you still need a slice of the clock to think.`;
  } else {
    fit = `${lead} That sits inside ${category.timeLabel}. Keep the next edits on clarity. Length is not the problem.`;
  }

  parts.push(fit + longestNote(analysis));
  return parts.join("\n\n");
}

function names(analysis) {
  return analysis.characters.map(([name]) => name);
}

function characterNote(analysis) {
  const cast = names(analysis);
  if (cast.length === 0) return "";
  const [lead, leadLines] = analysis.characters[0];
  const total = analysis.characters.reduce((sum, [, count]) => sum + count, 0);
  let note = `I see script lines for ${cast.join(", ")}.`;
  if (cast.length >= 2 && leadLines / total >= 0.75) {
    note += ` ${lead} has most of them. Check whether the other voice is actually in the scene.`;
  }
  return note;
}

function evidenceNote(analysis) {
  if (analysis.mode === "topic" || analysis.mode === "verse") return "";
  if (analysis.citationHits >= 2) {
    return "You already point at evidence in a few places. Say each one in a single breath, and make sure a listener can tell which words are yours.";
  }
  return "I only see a light trail of evidence. A claim with no name, number, or place is easy for a judge to forget. You do not need a bibliography out loud. You do need credit.";
}

function introNote(analysis) {
  if (analysis.paragraphCount < 2 || analysis.introShare < 0.28) return "";
  return "The opening block is a large share of what you pasted. In interpretation the intro counts, and it has to stay smaller than the literature.";
}

const shapes = {
  informative(analysis, topic) {
    const bits = [
      `Informative has one job: the listener understands “${topic}”. Entertainment and argument can illustrate. They cannot become the point.`,
    ];
    if (analysis.pressureHits >= 3) {
      bits.push(
        "This keeps telling the audience what they must or should do. That pull belongs in oratory. Here, teach the mechanism, the history, or the mistake people make, and let understanding be the result.",
      );
    } else if (analysis.mode === "topic") {
      bits.push(
        "Before you draft, write the one sentence the judge should be able to explain to someone in the hall. Then three sections that each add a new piece of that sentence, not three ways of repeating it.",
      );
    } else {
      bits.push(
        "Check the middle. Each section should answer a question the last section created. If a paragraph only restates the topic, it is not informing yet.",
      );
    }
    if (analysis.hasVisual) {
      bits.push(
        "You mentioned a visual. MIFA’s informative ballot allows one easel or one display, with about two minutes to set up. The aid supplements the speech. It does not get to be the speech, and you still have to look at people.",
      );
    } else if (analysis.mode !== "topic") {
      bits.push(
        "A visual is optional. If you use one, the published ballot allows one easel or display and about two minutes of setup. Skip it if the words already carry the idea.",
      );
    }
    const evidence = evidenceNote(analysis);
    if (evidence) bits.push(evidence);
    return bits.join("\n\n");
  },

  oratory(analysis, topic) {
    const bits = [];
    if (analysis.eulogy) {
      bits.push(
        `This leans toward a eulogy. MIFA oratory can praise a person, warn the room, deepen a belief, or offer a solution. For “${topic}”, pick the value you want the audience to carry out the door, and let every story serve that value.`,
      );
    } else {
      bits.push(
        `Oratory is persuasive, so “${topic}” needs a thesis the judge can repeat after you sit down. A clean shape is: what is wrong, why it keeps happening, and what we should do. A warning or a values speech can use the same spine.`,
      );
    }
    if (analysis.mode === "topic") {
      bits.push("Write that thesis before any story. Stories are proof, not a substitute for the claim.");
    } else if (analysis.pressureHits === 0) {
      bits.push(
        "I do not hear a clear ask yet. Somewhere the speech has to want something from the room, even if the want is “remember this” or “stop treating this as normal.”",
      );
    } else {
      bits.push(
        "You are already pushing the audience. Make sure the push arrives after the reason, not before. A judge trusts a solution they watched you earn.",
      );
    }
    const evidence = evidenceNote(analysis);
    if (evidence) bits.push(evidence);
    return bits.join("\n\n");
  },

  sales(analysis, topic) {
    const bits = [
      `Sales is informative plus a real ask. “${topic}” has to name an actual product or service and a real kind of buyer. Inventing either one misses the event.`,
    ];
    if (analysis.inventedHits) {
      bits.push(
        "You described this as invented or fictional. Change that before you write another line. Pick a product a person can actually buy or use, and a customer who exists.",
      );
    } else if (analysis.productHits === 0 && analysis.mode !== "draft") {
      bits.push("I do not see a product or a service named yet. Put the real name in the first line of your notes.");
    }
    if (analysis.mode !== "topic" && analysis.askHits === 0) {
      bits.push("I do not hear a price or an ask yet. The judge should know what you want them to do, and what it costs in money, time, or habit.");
    } else {
      bits.push("Build four beats: the buyer’s problem, the product, proof it works, and the ask. Proof is a fact, a demo, or a result, not another adjective.");
    }
    if (analysis.hasVisual) {
      bits.push(
        "You mentioned a visual. The sales ballot allows one easel or display and about two minutes of setup. Demonstrate if it helps, then get your eyes back to the buyer. No live animals, and be careful with anything the audience would eat or drink.",
      );
    }
    return bits.join("\n\n");
  },

  broadcasting(analysis, topic) {
    const bits = [
      `A broadcast is built news, read with authority, plus your own editorial. Around “${topic}”, plan an open, two or three stories, a spoken turn into the editorial, and a close. Weather, traffic, and your name are fine in the open or close. A commercial is not.`,
    ];
    if (analysis.mode !== "topic" && editorialMissing(analysis)) {
      bits.push(
        "I cannot find an editorial yet. Mark it out loud, something like “That story is not only news,” and give it about a minute of your own judgment. At MIFA rounds the editorial story is handed to you. You get 15 minutes, and you do not bring that editorial from home.",
      );
    } else if (analysis.mode === "topic") {
      bits.push(
        "Write the newscast ahead of the meet from sources you can document. Leave the editorial blank until you have a story in your hands. Transitions are your own sentences that tie one story to the next. The news itself is not original commentary.",
      );
    } else {
      bits.push(
        "Keep the editorial on the story you were given, not on a favorite topic you wished you had drawn. The judge has that copy.",
      );
    }
    bits.push("Have the manuscript available. A judge can ask for it. Look up at the ends of sentences. Broadcasting is judged in part on visual communication, even though you are reading.");
    return bits.join("\n\n");
  },

  "duo-commentary"(analysis, topic) {
    const bits = [
      `Duo commentary is a seated conversation with a point of view. Restate “${topic}” as one plain question you both will answer. Vague wording is normal. Spend the start of prep agreeing what is actually being asked.`,
    ];
    if (!analysis.partner && analysis.mode !== "topic") {
      bits.push(
        "This still reads like one voice. Give each partner a job: one frames the issue, one brings a concrete case, and somewhere you disagree for a moment. A host who only says “what do you think?” is the weaker round.",
      );
    } else {
      bits.push(
        "Keep both of you necessary in the first minute and the last. Trade in short turns. A two-minute monologue makes the other person furniture.",
      );
    }
    bits.push("You are seated the whole time. Notes are only what you wrote in the 30-minute prep. Analysis plus support beats a tour of definitions.");
    return bits.join("\n\n");
  },

  extemp(analysis, topic) {
    const bits = [];
    if (!analysis.hasQuestion) {
      bits.push(
        `MIFA extemp topics are questions. “${topic}” is not one yet. Rewrite it as the question you will answer in the first twenty seconds, then answer it in one sentence before you preview two reasons.`,
      );
    } else {
      bits.push(
        `You already have a question: “${topic}”. Answer it in one sentence before you preview the speech. A specific angle beats a tour of everything you know about the subject.`,
      );
    }
    bits.push(
      "In prep, a card with four lines is enough: your answer, two reasons, one fact or story you actually know, and why a person in the room should care. You may speak from those notes, an outline, or memory. You may not use research you did not put on the card during the 30 minutes.",
    );
    if (analysis.mode !== "topic") {
      const evidence = evidenceNote(analysis);
      if (evidence) bits.push(evidence);
    }
    return bits.join("\n\n");
  },

  impromptu(analysis, topic) {
    const bits = [
      `Everyone in the section gets this same prompt, so the rank is what you do with it. Take a position on “${topic}”. Two examples from school, sports, history, or a story you really know. Then touch the prompt again in the last line.`,
    ];
    if (analysis.wordCount > 120) {
      bits.push(
        "This prompt is long. State editorial copy is kept short, around 150 words, and you might still draw a paragraph. Do not summarize all of it. Choose the one claim you can argue.",
      );
    } else if (analysis.hasQuestion) {
      bits.push("It is already a question. Answer it. Do not spend a minute defining every word.");
    } else {
      bits.push("Say the idea in your own words first, then your position. A definition of every term is a way to hide that you have not picked a side.");
    }
    bits.push("Blank paper only. No prepared cards. The notes you jot after the prompt is in your hand are allowed, and so is speaking without them.");
    return bits.join("\n\n");
  },

  dramatic(analysis, topic) {
    const bits = [
      `Dramatic interpretation performs a scene, not a book report about one. For “${topic}”, the intro should give just enough: who, where, and the pressure. Then get out of the way.`,
      introNote(analysis),
    ];
    const cast = characterNote(analysis);
    if (cast) {
      bits.push(`${cast} Give each voice a posture you can hit instantly, and pop cleanly. The judge should know who is speaking before the sentence ends.`);
    } else if (analysis.mode !== "topic") {
      bits.push("Multiple characters are allowed. If this stays one voice, the turn in the scene has to be large enough to earn the whole time.");
    } else {
      bits.push("If you use more than one character, pop between them with body and voice, not with a costume or a prop. Neither is allowed.");
    }
    if (analysis.looksLikeVerse || (analysis.genres.poetry && !analysis.genres.drama)) {
      bits.push(
        "If this started as a poem or a story, it needs to be an adaptation made for stage, film, TV, or radio. Reading the poem straight belongs in Poetry Interpretation.",
      );
    }
    bits.push("Movement should come from the scene. A pattern of steps that could fit any cutting is choreography, and the rules ask you not to let that take over.");
    return bits.filter(Boolean).join("\n\n");
  },

  duo(analysis, topic, category) {
    const bits = [
      `Duo is one selection performed by both of you. “${topic}” needs a turn both partners cause. Each of you can play more than one person, and either of you can narrate.`,
      "Direct eye contact and touching are prohibited. Block the scene on a shared focus out toward the audience, as if the other character is just off the shoulder of the judge. An accidental look or bump that you fix immediately is not supposed to disqualify you. Do not plan either one.",
    ];
    const cast = characterNote(analysis);
    if (cast) bits.push(cast);
    if (analysis.eyeContact || analysis.touching) {
      bits.push("You mentioned looking at each other or touching. Take that out of the blocking. Find the emotional hit in the voice and the almost-reach.");
    }
    const intro = introNote(analysis);
    if (intro) bits.push(intro);
    else bits.push(`Keep the intro short enough that both performers are inside the literature well before the halfway mark of a ${category.timeLabel} piece.`);
    return bits.join("\n\n");
  },

  multiple(analysis, topic) {
    const bits = [
      `Multiple is a group performance for three to five people, built so the literature stays in front of the audience. “${topic}” needs a reason these voices share a stage. Your own words can tee it up. They cannot become the show.`,
      "Direct eye contact and touching are prohibited, same as duo. Picture the scene out front. Everyone should have a moment that is not just standing in a row.",
    ];
    if (analysis.musicalHits) {
      bits.push(
        "You mentioned musical material. That is allowed when the State Tournament is in an odd year and not in an even year. The 2026–27 state weekend on themifa.org falls in 2027, an odd year, so a musical can be legal at that state tournament. Confirm your invitational before you choreograph a song. Singing has to serve the piece either way.",
      );
    } else {
      bits.push(
        "If you are tempted by a musical, check the year rule first. Odd-year state tournaments allow musical theater and musical film. Even-year state tournaments do not. 2027 is an odd year.",
      );
    }
    const cast = characterNote(analysis);
    if (cast) bits.push(cast);
    const intro = introNote(analysis);
    if (intro) bits.push(intro);
    return bits.join("\n\n");
  },

  poetry(analysis, topic) {
    const bits = [
      `Poetry is one poem or a set of poems with a reason to stand together. “${topic}” needs that reason in the intro, in a sentence or two, and then the poems have to do the rest.`,
    ];
    if (/\bpoems\b|compilation/i.test(analysis.raw)) {
      bits.push("You are talking about more than one poem. The compilation still needs a single emotional line. If a poem does not change that line, it is a guest that overstayed.");
    }
    if (analysis.looksLikeVerse) {
      bits.push(
        `This looks like verse: ${analysis.lineCount} lines. Breathe where the meaning turns, not only at the punctuation. A line break is a piece of the performance.`,
      );
    } else if (analysis.mode === "draft" || analysis.mode === "outline") {
      bits.push(
        "On the page this looks more like prose. That is fine for a description of the piece. If the literature itself is a story in paragraphs, it belongs in Prose Interpretation, not here.",
      );
    } else {
      bits.push("When you have the text, mark three lift lines. Those are where you slow down and let the judge see you thinking.");
    }
    const intro = introNote(analysis);
    if (intro) bits.push(intro);
    return bits.join("\n\n");
  },

  poi(analysis, topic) {
    const bits = [
      `Program Oral Interpretation argues a theme with other people’s writing. Say the theme of “${topic}” in one sentence. Every piece either pressures that sentence or it goes.`,
    ];
    if (analysis.genreCount >= 2) {
      bits.push(
        "You already touch more than one genre. Good. That is the requirement: at least two pieces, from at least two of prose, poetry, and drama. Let the pieces answer each other. A transition that only says “next” is a missed argument.",
      );
    } else if (analysis.mode === "topic") {
      bits.push("You need at least two genres out of prose, poetry, and drama. Pick the second piece because it disagrees a little, not because it repeats the first.");
    } else {
      bits.push(
        "I can only hear one genre in this draft. POI needs a second, from a different shelf: prose, poetry, or drama. Two poems are a poetry compilation, not a program.",
      );
    }
    if (analysis.hasBinder) {
      bits.push("The binder is already in the plan. It stays in your hands. You can shift it, open it, and use it. You cannot set it down. Chairs and blocks stay out of this event.");
    } else {
      bits.push("Plan the binder from the first rehearsal. It is required, it stays in contact with you, and you do not use a chair.");
    }
    return bits.join("\n\n");
  },

  prose(analysis, topic) {
    const bits = [
      `Prose is a narrator taking us through a cutting. For “${topic}”, name three things before you polish sentences: who is telling it, what they want, and the moment that want changes.`,
    ];
    if (analysis.looksLikeVerse) {
      bits.push(
        "The line breaks make this look like a poem. If you mean to perform poetry, switch events. If this is prose, put it back into paragraphs so you are cutting a narrator, not a verse shape.",
      );
    } else if (analysis.characters.length >= 2) {
      bits.push(`${characterNote(analysis)} Keep the narrator’s voice in a different body from the people they quote. The narrator is the through-line.`);
    } else {
      bits.push("If characters speak, pop into them and come back. The judge should always know when the narrator has returned.");
    }
    const intro = introNote(analysis);
    if (intro) bits.push(intro);
    else bits.push("Cut toward one arc. A side story you love is the first thing to lose when the clock gets tight.");
    return bits.join("\n\n");
  },

  storytelling(analysis, topic) {
    const bits = [
      `Storytelling is a children’s story told, not read. “${topic}” has to come from children’s literature: a picture book, a chapter book, a myth, a legend, a fairy tale, a folktale. The judges are adults. Tell it as if a kid is in the third row anyway.`,
    ];
    if (analysis.adultHits && analysis.childHits === 0) {
      bits.push("This sounds like adult material. That cutting belongs in prose or drama. Storytelling will not stretch to fit it.");
    } else if (analysis.childHits) {
      bits.push("The children’s-literature requirement looks like a fit. Keep the plot easy to follow and the pictures big. One subplot is plenty.");
    } else if (analysis.mode !== "topic") {
      bits.push("I do not see a clear children’s source yet. If this was written for adults, move it to Prose Interpretation.");
    }
    bits.push("No book, no notes, no manuscript in the round. Learn it. A stool is allowed if sitting helps the tell. Props and costumes are not.");
    return bits.join("\n\n");
  },
};

const judges = {
  informative() {
    return [
      "Judges are listening for an idea they understand better at the end than at the start, organized so each part earns the next. On the critique, public address is physical performance, vocal performance, total effect, plus the quality of the topic and how it is organized.",
      "Delivery wants to sound like a person who likes this subject, not like a lecture being endured. Plant your feet, then gesture because a step in the explanation needs it. Look at the judge when the hard idea lands. Ranks are 1, 2, 3, and then 4s, with a unique percentage from 100 down.",
    ].join("\n\n");
  },
  oratory() {
    return [
      "A judge is asking whether they believe you, and whether the speech is built. Oratory rewards a clear persuasive purpose, support that is credited, and an ending that answers the opening. The critique looks at body, voice, total effect, the topic, and the organization.",
      "Sincerity beats a performance of confidence. If you memorize, and most strong oratories are delivered as if there is no script, keep the manuscript anyway. A judge can ask for it. Vary the pace: the story can move, the thesis should slow down.",
    ].join("\n\n");
  },
  sales() {
    return [
      "The judge is a stand-in buyer. They rank the speaker who makes a real person want a real thing, with reasons, not the speaker with the most energy. Organization, proof, and the ask all show up in that decision. Ballot areas match the other public address events: body, voice, total effect, topic, organization.",
      "Enthusiasm is useful and it is easy to overdo. Talk to one buyer, not to a crowd you are trying to hype. If you demo the product, the demo is a sentence with an object, then your eyes come back. Setup is limited, about two minutes, on top of thinking about the speech clock.",
    ].join("\n\n");
  },
  broadcasting() {
    return [
      "Judges want a factual newscast, organized on purpose, read so the room trusts you, and an editorial that shows you understood the story and made a judgment. Announcing technique and that editorial are the heart of the ballot, along with voice, body, and whether you connect.",
      "Broadcast pace is quicker than oratory and it still has to be clear. Punch names and numbers. Smile with your voice on the open, then let the editorial sound like a person with a view, not like a second news story. Eye contact at the ends of lines is the visual half of this event.",
    ].join("\n\n");
  },
  "duo-commentary"() {
    return [
      "The judge is comparing how well the pair thinks, together, under the wording of the prompt. Balance matters. So does whether you used the half hour to find a real argument instead of splitting a Wikipedia page in two. You stay seated. Notes are a glance.",
      "Listen to each other in the round. A response that uses the partner’s last sentence will outrank two speeches that happen to share a table. Keep your voice conversational. You are not on a stage. You are on a desk, and the desk is the point.",
    ].join("\n\n");
  },
  extemp() {
    return [
      "Judges want an answer, a structure they can follow without a script, and facts you handle honestly. A unique approach to the question is part of the event description, not a decoration. You may use notes. You still need to talk to the judge.",
      "Signpost lightly: “the first reason” is enough. Do not apologize for prep. If you do not know a number, do not invent one. Fabricated evidence is a serious problem in extemp, and MIFA’s finals language treats it as grounds to pull an award. Confident and specific beats fast.",
    ].join("\n\n");
  },
  impromptu() {
    return [
      "The judge has heard this prompt several times in a row. What separates a 1 from a 4 is a position, a shape, and examples that sound like yours. Organization is named in the rules for a reason. Voice, body, and total effect are on the critique with the topic and the structure.",
      "You can speak from the card you just wrote. Do not read it. One look per point is plenty. Stand still enough that the ideas move, not your shoes. A speech that argues will beat one that just circles until the time is gone.",
    ].join("\n\n");
  },
  dramatic() {
    return [
      "Interp judges write about physical performance, vocal performance, total effect, and whether the literature was worth the room’s time. Good literature, matched to you, is scored. A cutting with nothing to discover will fight you all season.",
      "Be the character from the first word after the intro. Pops should be clean and motivated. Street clothes can suggest the world. A costume, a prop, or a staged accent you copied from a movie will not help, and imitation of a screen performance is discouraged. Bring the script or a copy if you are asked to prove the source.",
    ].join("\n\n");
  },
  duo() {
    return [
      "Judges are watching the relationship. Two performers who share a focus, match energy, and let the literature turn will outrank two soloists standing near each other. Literary merit matters here too. So does whether the intro serves the scene.",
      "Balance the performance, not necessarily the line count. The quieter partner still has to be alive in the body while the other speaks. Offstage focus takes practice: pick a point and keep the other character there. No touching, even on the emotional line. Especially on the emotional line.",
    ].join("\n\n");
  },
  multiple() {
    return [
      "A multiple is judged as one performance. The critique still cares about literature, voice, body, and total effect, and also about whether five people made one idea. A moment of unison that means something will beat a moment of unison that is only impressive.",
      "Keep faces available to the audience. When someone is not speaking, they are still in the picture. React small. A group that freezes like furniture makes the speaker look stranded. Pace the build across the whole window. Do not save the point for the last seconds.",
    ].join("\n\n");
  },
  poetry() {
    return [
      "Judges want to hear the poem, not a speech about how sad or funny the poem is. Literary quality is part of the interp critique. So is whether your voice makes the lines mean more than they do on the page.",
      "Let line length change your pace. Short lines can be slower than you think. Look up on the images, not on a schedule. If you hold a manuscript, it should feel like the poem lives there, not like you are hiding in it. Eye contact is a choice in interp. Use it when the poem is talking to us.",
    ].join("\n\n");
  },
  poi() {
    return [
      "The judge is tracking an argument made out of literature. They want a theme they could name, pieces that belong together, and transitions that think. The binder is part of the performance and part of the rules. Quality of literature counts.",
      "Use the binder with intention: a shift can be a transition. Do not let it become a fidget. Your feet stay in a world without chairs, so the binder and your body do the staging. Differentiate genres with voice more than with volume. A poem, a narrator, and a character should not all sound like the same announcement.",
    ].join("\n\n");
  },
  prose() {
    return [
      "Prose is rewarded when the narrator feels like a person and the cutting feels like it had to be this length. Judges note literary merit, how you use your body, how you use your voice, and whether the whole effect earns the rank.",
      "The narrator can be stiller than a drama character and still be specific: a posture, a tempo, a way of landing the joke or the blow. Pop characters far enough that we miss the narrator, then bring that narrator back cleanly. Manuscript or not, the story should sound spoken.",
    ].join("\n\n");
  },
  storytelling() {
    return [
      "Judges want a story a child could follow and a teller who seems glad to be the one telling it. Literary choice still matters: a thin joke book will not hide behind a big voice. The critique covers literature, body, voice, and total effect.",
      "Eyes do a lot of the staging, because your hands are empty. See the mitten, the door, the animal, and the audience will see them. Your voice can be bigger than in prose. Keep it kind. You are talking to kids even when you are being funny. Then time it. A story that rushes the ending feels like it ran out of memory.",
    ].join("\n\n");
  },
};

function midpoint(category) {
  return fmtMinutes((category.minMinutes + category.maxMinutes) / 2);
}

function stepsFor(category, analysis, timing, topic) {
  const point = clip(topic, 80);
  const timeAim = category.capOnly
    ? `Finish inside ${category.timeLabel}.`
    : `Aim to finish inside ${category.timeLabel}, closer to ${midpoint(category)} than the edge.`;

  const lengthStep = timing.status === "long"
    ? `Read it aloud and stop at ${fmtMinutes(Math.max(category.maxMinutes - 0.5, category.minMinutes || 0))}. Cut whatever did not help before you add a word.`
    : timing.status === "short"
      ? "Add one scene, example, or step that the piece is missing. Do not add a second topic."
      : timeAim;

  switch (category.id) {
    case "informative":
      return [
        `Write the sentence a listener should be able to repeat about “${point}”.`,
        analysis.citationHits >= 2
          ? "Say each source in one breath and match it to the manuscript."
          : "Attach one real source to the step in the explanation that is still only your summary.",
        analysis.hasVisual
          ? "Rehearse the visual once, including setup, and cut it if you talk to the poster."
          : lengthStep,
      ];
    case "oratory":
      return [
        `Put the thesis in one sentence. If “${point}” is the point, it has to live in that sentence.`,
        analysis.citationHits >= 2
          ? "Check that every quoted idea is credited out loud and in the manuscript."
          : "Add one source you can say in a single sentence, next to the claim that is currently just yours.",
        lengthStep,
      ];
    case "sales":
      return [
        "Write the real product, the real buyer, and the price or the action at the top of the page.",
        analysis.askHits
          ? "Make the proof specific: one result, one demo, or one fact, then the ask."
          : "Add the ask. The judge should know what to do and what it costs.",
        lengthStep,
      ];
    case "broadcasting":
      return [
        "Order the stories on purpose, with a spoken transition between them and no commercial.",
        editorialMissing(analysis)
          ? "Write a one-minute editorial from the story only, with a spoken turn so the judge knows it started."
          : "Time the editorial alone. It should be about one minute, not counting the story that sets it up.",
        "Read the whole cast at broadcast pace and look up at the ends of sentences. Have the script ready if a judge asks.",
      ];
    case "duo-commentary":
      return [
        `Restate “${point}” as the question you are actually answering.`,
        "Split jobs: example, stake, and one place you disagree. Practice seated.",
        `Use only notes from a 30-minute prep, and land inside ${category.timeLabel}.`,
      ];
    case "extemp":
      return [
        analysis.hasQuestion
          ? "Answer your question in one spoken sentence before you give reasons."
          : "Rewrite the topic as a question, then answer that question in one sentence.",
        "Build a four-line card: answer, two reasons, one fact you really know, one reason it matters.",
        `Practice a ${midpoint(category)} version from that card. In a round you only get the notes you made in 30 minutes.`,
      ];
    case "impromptu":
      return [
        category.capOnly
          ? "Take about a minute. Write a position and two examples. Leave the rest of the six minutes for speaking."
          : `Take about a minute. Write a position and two examples. Leave the rest of the ${category.timeLabel} window for speaking.`,
        `Open with “${point}” in your own words, then the position. Skip a long definition.`,
        "Close on the prompt again. Stay in the room and listen. That is part of the event.",
      ];
    case "dramatic":
      return [
        "Write a two- or three-sentence intro: who, where, and the pressure. Then stop.",
        analysis.characters.length >= 2
          ? "Mark each character pop and give every voice a posture you can hit on the first word."
          : "Decide whether a second character would sharpen the turn. If not, make the single change in the scene big enough.",
        lengthStep,
      ];
    case "duo":
      return [
        "Block it on a shared offstage focus. No eye contact and no touching, including the biggest emotional line.",
        "Give each partner something only they can say in the first minute and in the last.",
        lengthStep,
      ];
    case "multiple":
      return [
        "Count the cast. Three to five, and every person needs a moment that is not waiting.",
        analysis.musicalHits
          ? "Confirm the musical-year rule for this meet before you keep the song."
          : "If a song is tempting, check the odd-year rule before you add it.",
        `Build a version that works around ${category.maxMinutes >= 10 ? "12 minutes" : midpoint(category)}, then decide what a longer cut truly adds.`,
      ];
    case "poetry":
      return [
        /\bpoems\b|compilation/i.test(analysis.raw)
          ? "Write the one line that connects the poems. Cut any poem that does not change it."
          : "Decide single poem or compilation. If it is more than one, name the through-line in the intro.",
        analysis.looksLikeVerse
          ? "Mark three lift lines and rehearse the breath at those breaks."
          : "Once the text is in hand, mark three lines where you will slow down and look up.",
        `Keep the intro short so the poetry has the clock. Time the whole piece inside ${category.timeLabel}.`,
      ];
    case "poi":
      return [
        "Write the theme in one sentence and cut any piece that does not serve it.",
        analysis.genreCount >= 2
          ? "Check that the genres are really different, then write transitions that argue."
          : "Add a second genre. Two pieces from the same shelf do not make a program.",
        "Rehearse with the binder in your hands the entire time. No chair.",
      ];
    case "prose":
      return [
        "Name the narrator, what they want, and the moment that want changes.",
        analysis.characters.length >= 2
          ? "Separate the narrator’s posture from each character you pop into."
          : "If anyone besides the narrator speaks, plan the pop and the return.",
        lengthStep,
      ];
    case "storytelling":
      return [
        "Confirm the source is children’s literature, then put the book away.",
        "Tell it once to an actual younger kid or to an empty chair you treat as one. Notice where they would get lost.",
        lengthStep,
      ];
    default:
      return [
        "Read the selection aloud once without stopping.",
        "Mark the moment the piece turns.",
        lengthStep,
      ];
  }
}

function greeting(category, analysis, timing, topic) {
  const nine = category.nineTen && (category.highSchool || Number(category.gradeId) >= 9)
    ? ` For 2026–27, ${category.name} also has a 9/10 section for freshmen and sophomores, plus an open section.`
    : "";
  const who = `${category.name}, ${category.gradeLabel} grade.`;

  if (analysis.mode === "draft" || (analysis.mode === "outline" && timing.usable)) {
    const kind = analysis.mode === "draft" ? "a draft" : "an outline";
    return `${who} I read this as ${kind}: ${analysis.wordCount} words${timing.label ? `, ${timing.label} at a practice pace` : ""}. The line I am holding onto is “${topic}”.${nine}`;
  }
  if (analysis.mode === "verse") {
    return `${who} This looks like verse, ${analysis.lineCount} lines, not a finished timed performance yet. I am starting from “${topic}”.${nine}`;
  }
  return `${who} You are starting from a topic, not a finished piece: “${topic}”.${nine}`;
}

export function buildAdvice(categoryId, prompt, gradeId) {
  const found = getCategory(categoryId);
  if (!found) {
    const error = new Error("Pick a MIFA category from the list.");
    error.status = 400;
    throw error;
  }
  const category = applyGrade(found, gradeId);
  const analysis = analyze(prompt);
  if (analysis.wordCount < 2) {
    const error = new Error("Type a topic, question, piece, or draft first.");
    error.status = 400;
    throw error;
  }

  const timing = measure(category, analysis);
  const topic = focusLine(analysis);
  const shape = shapes[category.id];
  const judge = judges[category.id];
  if (!shape || !judge) {
    throw new Error(`No coach notes for ${category.id}`);
  }

  return {
    greeting: greeting(category, analysis, timing, topic),
    sections: [
      { title: "The clock", body: clockBody(category, analysis, timing) },
      { title: "How to build it", body: shape(analysis, topic, category) },
      { title: "What judges reward", body: judge(analysis, topic, category) },
    ],
    steps: stepsFor(category, analysis, timing, topic),
    meta: {
      wordCount: analysis.wordCount,
      mode: analysis.mode,
      estimateLabel: timing.label,
      timeLabel: category.timeLabel,
      gradeLabel: category.gradeLabel,
      gradeBand: category.gradeBand,
      status: timing.status,
    },
  };
}

export function adviceText(advice) {
  return [
    advice.greeting,
    ...advice.sections.map((section) => `${section.title}\n${section.body}`),
    ...advice.steps,
  ].join("\n");
}
