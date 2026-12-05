import { estimateOdds, summarizeLog } from "./odds.js";
import { GROUPS, publicCategories } from "./lib/categories.js";
import { buildAdvice } from "./lib/coach.js";
import { publicGrades } from "./lib/grades.js";

const STORE_KEY = "foryou-experience-v1";
const gradeSelect = document.querySelector("#grade");
const gradeNote = document.querySelector("#grade-note");
const categorySelect = document.querySelector("#category");
const promptBox = document.querySelector("#prompt");
const form = document.querySelector("#coach-form");
const askButton = document.querySelector("#ask");
const sampleButton = document.querySelector("#sample");
const clearButton = document.querySelector("#clear");
const wordCount = document.querySelector("#word-count");
const alias = document.querySelector("#alias");
const facts = document.querySelector("#facts");
const pills = document.querySelector("#pills");
const blurb = document.querySelector("#blurb");
const hint = document.querySelector("#form-hint");
const empty = document.querySelector("#empty");
const log = document.querySelector("#log");
const oddsLive = document.querySelector("#odds-live");
const logSummary = document.querySelector("#log-summary");
const compList = document.querySelector("#comp-list");
const compEditor = document.querySelector("#comp-editor");
const editorTitle = document.querySelector("#editor-title");
const compName = document.querySelector("#comp-name");
const compDate = document.querySelector("#comp-date");
const compEvent = document.querySelector("#comp-event");
const compField = document.querySelector("#comp-field");
const roundRows = document.querySelector("#round-rows");
const compFinals = document.querySelector("#comp-finals");
const placeLabel = document.querySelector("#place-label");
const compPlace = document.querySelector("#comp-place");
const compError = document.querySelector("#comp-error");
const totalsNote = document.querySelector("#totals-note");
const recordFields = ["comps", "wins", "finals", "top3", "field", "others", "decorated", "practice", "coach"];
const recordInputs = Object.fromEntries(recordFields.map((id) => [id, document.querySelector(`#${id}`)]));

const state = {
  categories: [],
  grades: [],
  byId: new Map(),
  gradeById: new Map(),
  eventId: "",
  log: [],
  editingId: null,
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function wordsIn(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function updateWordCount() {
  const count = wordsIn(promptBox.value);
  wordCount.textContent = `${count} ${count === 1 ? "word" : "words"}`;
}

function selectedCategory() {
  return state.byId.get(categorySelect.value) || null;
}

function selectedGrade() {
  return state.gradeById.get(gradeSelect.value) || null;
}

function appliedWindow(category, grade) {
  if (!grade) return null;
  if (grade.timeLabel) return { timeLabel: grade.timeLabel, band: grade.band };
  if (!category) return null;
  return { timeLabel: category.timeLabel, band: grade.band };
}

function showGradeNote() {
  const grade = selectedGrade();
  if (!grade) {
    gradeNote.hidden = true;
    gradeNote.textContent = "";
    return;
  }
  gradeNote.hidden = false;
  if (grade.band === "6th–8th") {
    gradeNote.textContent = "6th, 7th, and 8th grade use 3:00–6:00 for every event.";
  } else if (grade.band === "9th") {
    gradeNote.textContent = "9th grade uses 3:00–7:00 for every event.";
  } else {
    gradeNote.textContent = "10th–12th grade keeps each event’s high school window.";
  }
}

function showCategory(category) {
  pills.replaceChildren();
  const grade = selectedGrade();
  const windowForGrade = appliedWindow(category, grade);
  if (!category) {
    facts.hidden = true;
    alias.hidden = true;
    promptBox.placeholder = "Choose an event, then paste the words you have so far.";
    return;
  }
  facts.hidden = false;
  promptBox.placeholder = category.placeholder;
  blurb.textContent = category.blurb;
  const timeLabel = windowForGrade ? windowForGrade.timeLabel : category.timeLabel;
  pills.append(el("span", "pill", timeLabel));
  if (grade) pills.append(el("span", "pill pill-hot", `${grade.label} grade`));
  for (const label of [category.performers, category.group]) {
    pills.append(el("span", "pill", label));
  }
  const highSchool = grade && !grade.timeLabel;
  if (category.nineTen && (!grade || highSchool || Number(grade.id) >= 9)) {
    pills.append(el("span", "pill pill-hot", "9/10 section this season"));
  }
  if (category.alsoCalled) {
    alias.hidden = false;
    alias.textContent = `You might hear this called ${category.alsoCalled}. The MIFA name is ${category.name}.`;
  } else {
    alias.hidden = true;
    alias.textContent = "";
  }
}

function addParagraphs(parent, body) {
  for (const part of String(body || "").split(/\n\n+/)) {
    const text = part.trim();
    if (text) parent.append(el("p", null, text));
  }
}

function renderUser(categoryName, prompt, meta) {
  const bubble = el("div", "user-bubble");
  const bits = [categoryName];
  if (meta?.gradeLabel) bits.push(`${meta.gradeLabel} grade`);
  if (meta?.wordCount != null) bits.push(`${meta.wordCount} words`);
  bubble.append(el("p", "kicker", bits.join(" · ")));
  const shown = prompt.length > 280 ? `${prompt.slice(0, 280).trimEnd()}…` : prompt;
  bubble.append(el("p", null, shown));
  return bubble;
}

function readStore() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
    return {
      events: parsed.events && typeof parsed.events === "object" ? parsed.events : {},
      round: parsed.round && typeof parsed.round === "object" ? parsed.round : {},
      log: Array.isArray(parsed.log) ? parsed.log : [],
    };
  } catch {
    return { events: {}, round: {}, log: [] };
  }
}

function writeStore(data) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  } catch {
    /* This browser is not keeping the record. The estimate still works. */
  }
}

function readRecord() {
  const record = Object.fromEntries(recordFields.map((id) => [id, recordInputs[id].value]));
  record.log = state.log.filter((entry) => !state.eventId || entry.eventId === state.eventId);
  return record;
}

function eventSlice(record) {
  return {
    comps: record.comps,
    wins: record.wins,
    finals: record.finals,
    top3: record.top3,
    practice: record.practice,
    coach: record.coach,
  };
}

function roundSlice(record) {
  return { field: record.field, others: record.others, decorated: record.decorated };
}

function saveRecord(eventId = state.eventId) {
  const record = readRecord();
  const data = readStore();
  if (eventId) data.events[eventId] = eventSlice(record);
  data.round = roundSlice(record);
  writeStore(data);
}

function applySlice(slice) {
  for (const [key, value] of Object.entries(slice || {})) {
    if (recordInputs[key] && value != null) recordInputs[key].value = value;
  }
}

function loadRecord(eventId) {
  const data = readStore();
  const event = eventId ? data.events[eventId] || {} : {};
  for (const id of ["comps", "wins", "finals", "top3", "practice", "coach"]) {
    recordInputs[id].value = event[id] || "";
  }
  applySlice(data.round);
  state.eventId = eventId || "";
  refreshLog();
  showOdds();
}

function fillOdds(node, odds) {
  node.replaceChildren();
  node.hidden = false;
  node.append(el("p", "odds-kicker", "Rough estimate, not a prediction"));
  const score = el("p", "odds-score");
  score.append(`${odds.winPct}% to win`);
  score.append(el("span", "odds-sub", `${odds.finalsPct}% for a top-3 finish`));
  node.append(score);
  node.append(el("p", null, `An even chance to win a field of ${odds.field} is ${odds.baselinePct}% (1 ÷ ${odds.field}). A top-3 finish starts at ${odds.baselineFinalsPct}%, then moves with the same record. ${odds.reasons.join(" ")}`));
  node.append(el("p", null, odds.tip));
  node.append(el("p", "odds-note", "Based only on the lines you filled in."));
}

function placeWord(number) {
  const value = Number(number);
  if (value === 1) return "1st";
  if (value === 2) return "2nd";
  if (value === 3) return "3rd";
  return `${value}th`;
}

function entriesForEvent(eventId = state.eventId) {
  if (!eventId) return state.log.slice();
  return state.log.filter((entry) => entry.eventId === eventId);
}

function fillEventOptions() {
  const current = compEvent.value;
  compEvent.replaceChildren();
  const blank = el("option", null, "Choose an event");
  blank.value = "";
  compEvent.append(blank);
  for (const category of state.categories) {
    const option = el("option", null, category.name);
    option.value = category.id;
    compEvent.append(option);
  }
  if (current) compEvent.value = current;
}

function roundRow(rank = "") {
  const row = el("div", "round-row");
  const select = document.createElement("select");
  select.setAttribute("aria-label", "Round rank");
  const empty = el("option", null, "Rank");
  empty.value = "";
  select.append(empty);
  for (const value of [1, 2, 3, 4]) {
    const option = el("option", null, placeWord(value));
    option.value = String(value);
    select.append(option);
  }
  if (rank) select.value = String(rank);
  const remove = el("button", "ghost tiny", "Remove");
  remove.type = "button";
  remove.addEventListener("click", () => row.remove());
  row.append(select, remove);
  return row;
}

function readRounds() {
  return [...roundRows.querySelectorAll("select")].map((select) => select.value).filter(Boolean);
}

function openEditor(entry) {
  state.editingId = entry?.id || null;
  editorTitle.textContent = entry ? "Edit competition" : "Add a competition";
  compName.value = entry?.name || "";
  compDate.value = entry?.date || "";
  compEvent.value = entry?.eventId || state.eventId || "";
  compField.value = entry?.field ? String(entry.field) : "";
  roundRows.replaceChildren();
  const rounds = entry?.rounds?.length ? entry.rounds : [""];
  for (const rank of rounds) roundRows.append(roundRow(rank));
  compFinals.checked = Boolean(entry?.madeFinals);
  compPlace.value = entry?.finalPlace ? String(entry.finalPlace) : "";
  placeLabel.hidden = !compFinals.checked;
  compError.textContent = "";
  compEditor.hidden = false;
  compEditor.scrollIntoView({ block: "nearest" });
}

function closeEditor() {
  state.editingId = null;
  compEditor.hidden = true;
  compError.textContent = "";
}

function persistLog() {
  const data = readStore();
  data.log = state.log;
  writeStore(data);
  refreshLog();
  showOdds();
}

function refreshLog() {
  const scoped = state.eventId ? entriesForEvent() : state.log.slice();
  const summary = summarizeLog(scoped);
  const locked = Boolean(state.eventId) && scoped.length > 0;
  for (const id of ["comps", "wins", "finals", "top3"]) {
    recordInputs[id].disabled = locked;
  }
  totalsNote.hidden = !locked;
  totalsNote.textContent = locked ? "These totals come from the log for this event." : "";
  if (locked) {
    recordInputs.comps.value = String(summary.comps);
    recordInputs.wins.value = String(summary.wins);
    recordInputs.finals.value = String(summary.finals);
    recordInputs.top3.value = String(summary.top3);
  }

  logSummary.replaceChildren();
  if (!summary.comps) {
    logSummary.append(el("span", null, state.eventId ? "No competitions logged for this event" : "No competitions logged yet"));
  } else {
    const stats = [
      `${summary.comps} entered`,
      `${summary.wins} ${summary.wins === 1 ? "win" : "wins"}`,
      `${summary.finals} finals`,
      `${summary.top3} top 3`,
      `prelims ${summary.avgRank == null ? "—" : summary.avgRank.toFixed(1)}`,
      `fields ${summary.avgField == null ? "—" : summary.avgField.toFixed(0)}`,
    ];
    for (const stat of stats) logSummary.append(el("span", null, stat));
  }

  compList.replaceChildren();
  if (!scoped.length) return;
  const ordered = scoped.slice().sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  for (const entry of ordered) {
    const card = el("article", "comp-card");
    const eventName = state.byId.get(entry.eventId)?.name || "Event";
    const title = entry.name?.trim() || eventName;
    card.append(el("h3", null, title));
    const bits = [eventName];
    if (entry.date) bits.push(entry.date);
    if (entry.field) bits.push(`${entry.field} competitors`);
    card.append(el("p", null, bits.join(" · ")));
    const rounds = (entry.rounds || []).map((rank, index) => `Round ${index + 1}: ${placeWord(rank)}`);
    if (rounds.length) card.append(el("p", null, rounds.join(", ")));
    const finalLine = entry.madeFinals
      ? `Finals: ${entry.finalPlace ? placeWord(entry.finalPlace) : "place not set"}${Number(entry.finalPlace) === 1 ? " · won" : ""}`
      : "Did not make finals";
    card.append(el("p", null, finalLine));
    const actions = el("div", "comp-actions");
    const edit = el("button", "ghost tiny", "Edit");
    edit.type = "button";
    edit.addEventListener("click", () => openEditor(entry));
    const remove = el("button", "ghost tiny", "Delete");
    remove.type = "button";
    remove.addEventListener("click", () => {
      state.log = state.log.filter((item) => item.id !== entry.id);
      if (state.editingId === entry.id) closeEditor();
      persistLog();
    });
    actions.append(edit, remove);
    card.append(actions);
    compList.append(card);
  }
}

function saveCompetition() {
  const eventId = compEvent.value;
  const field = Number(compField.value);
  const rounds = readRounds().map(Number);
  if (!eventId) {
    compError.textContent = "Choose the event for this competition.";
    return;
  }
  if (!Number.isFinite(field) || field < 2) {
    compError.textContent = "Add how many people were in the event. At least 2.";
    return;
  }
  if (compFinals.checked && !compPlace.value) {
    compError.textContent = "Add the final place, or turn off Made finals.";
    return;
  }
  const entry = {
    id: state.editingId || (crypto.randomUUID ? crypto.randomUUID() : `c${Date.now()}`),
    name: compName.value.trim().slice(0, 80),
    date: compDate.value,
    eventId,
    field: Math.min(200, Math.round(field)),
    rounds,
    madeFinals: compFinals.checked,
    finalPlace: compFinals.checked ? Math.round(Number(compPlace.value)) : null,
  };
  if (state.editingId) {
    state.log = state.log.map((item) => (item.id === entry.id ? entry : item));
  } else {
    state.log.push(entry);
  }
  closeEditor();
  if (!state.eventId) {
    categorySelect.value = eventId;
    state.eventId = eventId;
    showCategory(selectedCategory());
  }
  persistLog();
  saveRecord(entry.eventId);
}

function showOdds() {
  const odds = estimateOdds(readRecord());
  if (!odds) {
    oddsLive.hidden = true;
    oddsLive.replaceChildren();
    return null;
  }
  fillOdds(oddsLive, odds);
  return odds;
}

function renderBuddy(payload) {
  const advice = payload.advice;
  const bubble = el("article", "buddy-bubble");
  const who = el("div", "buddy-id");
  const face = document.createElement("img");
  face.src = "/buddy.svg";
  face.width = 32;
  face.height = 32;
  face.alt = "";
  who.append(face, el("span", null, "Buddy"));
  bubble.append(who);
  bubble.append(el("p", "greeting", advice.greeting));

  const chips = el("div", "chips");
  const meta = advice.meta || {};
  if (meta.mode) chips.append(el("span", "chip", meta.mode));
  if (meta.estimateLabel) chips.append(el("span", "chip", meta.estimateLabel));
  if (meta.gradeLabel) chips.append(el("span", "chip", `${meta.gradeLabel} grade`));
  if (meta.gradeBand) chips.append(el("span", "chip", `${meta.gradeBand} window`));
  if (meta.timeLabel) chips.append(el("span", "chip", meta.timeLabel));
  if (chips.childElementCount) bubble.append(chips);

  if (payload.odds) {
    const oddsNode = el("div", "odds");
    fillOdds(oddsNode, payload.odds);
    bubble.append(oddsNode);
  }

  for (const section of advice.sections || []) {
    const block = el("section", "section");
    block.append(el("h3", null, section.title));
    addParagraphs(block, section.body);
    bubble.append(block);
  }

  if (advice.steps?.length) {
    bubble.append(el("h3", "steps-title", "Next steps"));
    const list = el("ol", "steps");
    advice.steps.forEach((step, index) => {
      const item = el("li");
      item.append(el("span", "num", String(index + 1)), el("span", null, step));
      list.append(item);
    });
    bubble.append(list);
  }

  bubble.append(el("p", "caption", "Coached with Buddy’s built-in notes. No key required."));
  return bubble;
}

function pushExchange(userNode, buddyNode) {
  empty.hidden = true;
  const turn = el("div", "turn");
  turn.append(userNode, buddyNode);
  log.append(turn);
  const narrow = window.matchMedia("(max-width: 800px)").matches;
  turn.scrollIntoView({ behavior: "smooth", block: narrow ? "start" : "nearest" });
}

function loadCategories() {
  const data = {
    groups: GROUPS,
    grades: publicGrades(),
    categories: publicCategories(),
  };
  state.categories = data.categories;
  state.grades = data.grades;
  state.byId = new Map(data.categories.map((category) => [category.id, category]));
  state.gradeById = new Map(data.grades.map((grade) => [grade.id, grade]));
  const gradePlaceholder = gradeSelect.querySelector("option");
  gradeSelect.replaceChildren(gradePlaceholder);
  for (const grade of data.grades) {
    const option = el("option", null, grade.label);
    option.value = grade.id;
    gradeSelect.append(option);
  }
  const placeholder = categorySelect.querySelector("option");
  categorySelect.replaceChildren(placeholder);
  for (const group of data.groups) {
    const optgroup = document.createElement("optgroup");
    optgroup.label = group;
    for (const category of data.categories.filter((item) => item.group === group)) {
      const option = el("option", null, category.name);
      option.value = category.id;
      optgroup.append(option);
    }
    categorySelect.append(optgroup);
  }
  fillEventOptions();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  hint.textContent = "";
  const category = selectedCategory();
  const grade = selectedGrade();
  const prompt = promptBox.value.trim();
  if (!grade) {
    hint.textContent = "Choose a grade first.";
    gradeSelect.focus();
    return;
  }
  if (!category) {
    hint.textContent = "Choose an event first.";
    categorySelect.focus();
    return;
  }
  if (wordsIn(prompt) < 2) {
    hint.textContent = "Add a topic, question, piece, or draft.";
    promptBox.focus();
    return;
  }

  askButton.disabled = true;
  askButton.textContent = "Buddy is reading…";
  try {
    const advice = buildAdvice(category.id, prompt, grade.id);
    saveRecord(category.id);
    const data = { advice, odds: estimateOdds(readRecord()) };
    pushExchange(renderUser(category.name, prompt, data.advice.meta), renderBuddy(data));
  } catch (error) {
    const fail = el("article", "buddy-bubble");
    fail.append(el("p", "greeting", error.message || "Buddy could not answer. Try again."));
    pushExchange(renderUser(category.name, prompt), fail);
  } finally {
    askButton.disabled = false;
    askButton.textContent = "Ask Buddy";
  }
});

sampleButton.addEventListener("click", () => {
  const category = selectedCategory();
  if (!category) {
    hint.textContent = "Choose an event, then try a sample.";
    return;
  }
  if (promptBox.value.trim()) {
    hint.textContent = "Clear the box first if you want a sample.";
    return;
  }
  hint.textContent = "";
  promptBox.value = category.sample;
  updateWordCount();
  promptBox.focus();
});

clearButton.addEventListener("click", () => {
  promptBox.value = "";
  hint.textContent = "";
  updateWordCount();
  promptBox.focus();
});

categorySelect.addEventListener("change", () => {
  hint.textContent = "";
  const next = categorySelect.value;
  if (state.eventId && state.eventId !== next) saveRecord(state.eventId);
  if (!state.eventId && next) saveRecord(next);
  showCategory(selectedCategory());
  loadRecord(next);
});

gradeSelect.addEventListener("change", () => {
  hint.textContent = "";
  showGradeNote();
  showCategory(selectedCategory());
});

promptBox.addEventListener("input", updateWordCount);

for (const input of Object.values(recordInputs)) {
  input.addEventListener("input", () => {
    showOdds();
    saveRecord();
  });
  input.addEventListener("change", () => {
    showOdds();
    saveRecord();
  });
}

document.querySelector("#add-comp").addEventListener("click", () => openEditor(null));
document.querySelector("#add-round").addEventListener("click", () => roundRows.append(roundRow()));
document.querySelector("#cancel-comp").addEventListener("click", closeEditor);
document.querySelector("#save-comp").addEventListener("click", saveCompetition);
compFinals.addEventListener("change", () => {
  placeLabel.hidden = !compFinals.checked;
});

try {
  state.log = readStore().log;
  loadCategories();
  loadRecord("");
} catch (error) {
  hint.textContent = error.message;
}
