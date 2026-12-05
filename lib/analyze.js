import { countMatches } from "./text.js";

const IGNORE_NAMES = new Set([
  "INTRO",
  "INTRODUCTION",
  "TRANSITION",
  "TRANSITIONS",
  "TEASER",
  "TITLE",
  "AUTHOR",
  "NOTE",
  "NOTES",
  "STAGE",
]);

function characterCounts(raw) {
  const counts = new Map();
  for (const line of raw.split("\n")) {
    const match = line.match(/^\s*([A-Z][A-Za-z][A-Za-z .'-]{0,28}):\s+\S/);
    if (!match) continue;
    const name = match[1].trim().replace(/\s+/g, " ");
    if (IGNORE_NAMES.has(name.toUpperCase())) continue;
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

export function analyze(text) {
  const raw = String(text || "").replace(/\r\n/g, "\n").trim();
  const words = raw.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lines = raw.split("\n").map((line) => line.trim()).filter(Boolean);
  const paragraphs = raw.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
  const sentences = raw
    .replace(/\n+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.split(/\s+/).filter(Boolean).length >= 4);

  const longest = sentences.reduce(
    (best, sentence) => {
      const count = sentence.split(/\s+/).filter(Boolean).length;
      return count > best.words ? { words: count, text: sentence } : best;
    },
    { words: 0, text: "" },
  );

  const shortLines = lines.filter((line) => line.length > 0 && line.length < 55).length;
  const looksLikeVerse = lines.length >= 6 && wordCount >= 30 && shortLines / lines.length >= 0.62;

  const genres = {
    poetry: /\b(poems?|poetry|stanza|sonnet|verse)\b/i.test(raw),
    prose: /\b(novel|short story|memoir|chapter|prose|fiction)\b/i.test(raw),
    drama: /\b(plays?|scene|monologue|script|drama|dialogue)\b/i.test(raw) || /\bact\b/i.test(raw),
  };

  let mode = "topic";
  if (looksLikeVerse && wordCount >= 80) mode = "draft";
  else if (looksLikeVerse) mode = "verse";
  else if (wordCount >= 150) mode = "draft";
  else if (wordCount >= 45) mode = "outline";

  const firstParagraphWords = paragraphs[0] ? paragraphs[0].split(/\s+/).filter(Boolean).length : 0;

  return {
    raw,
    wordCount,
    lines,
    lineCount: lines.length,
    paragraphs,
    paragraphCount: paragraphs.length,
    sentences,
    longest,
    looksLikeVerse,
    hasQuestion: /\?/.test(raw),
    citationHits:
      countMatches(raw, /\b(according to|studies|study|researchers?|percent|journal|survey|reported|statistics)\b/gi) +
      countMatches(raw, /\b(?:19|20)\d{2}\b/g) +
      countMatches(raw, /%/g),
    pressureHits: countMatches(raw, /\b(must|should|need to|have to|ought to)\b/gi),
    askHits: countMatches(raw, /\b(buy|purchase|sign up|download|price|costs?)\b/gi) + countMatches(raw, /\$\d/),
    editorialHits: countMatches(raw, /\b(editorial|in my view|the real (?:issue|question))\b/gi),
    childHits: countMatches(raw, /\b(children|child|kid|kids|fairy|folktale|folk tale|legend|myth|once upon|picture book|chapter book|nursery)\b/gi),
    musicalHits: countMatches(raw, /\b(musical|broadway|showtune|show tune|song lyric)\b/gi),
    inventedHits: countMatches(raw, /\b(invented|fictional product|made-up product|imaginary (?:product|company|app)|fake product)\b/gi),
    adultHits: countMatches(raw, /\b(thriller|adult novel|horror novel|true crime)\b/gi),
    productHits: countMatches(raw, /\b(products?|services?|apps?|brands?|compan(?:y|ies)|stores?|customers?|buyers?|sell(?:ing)?|bottles?|shoes?)\b/gi),
    characters: characterCounts(raw),
    genres,
    genreCount: Object.values(genres).filter(Boolean).length,
    hasBinder: /\b(binder|black book)\b/i.test(raw),
    hasVisual: /\b(visual|slides?|poster|easel|powerpoint|google slides|demonstration|demo)\b/i.test(raw),
    hasAuthor: /\b(written by|author)\b/i.test(raw) || /\bby [A-Z][a-z]+\b/.test(raw),
    eyeContact: /\b(eye contact|look(?:s|ing)? (?:at )?(?:each other|my partner|him|her|them))\b/i.test(raw),
    touching: /\b(hug|kiss|hold hands|touch(?:es|ing)? (?:my |each |the )?(?:partner|other))\b/i.test(raw),
    eulogy: /\b(eulog|in memory of|passed away|legacy|funeral)\b/i.test(raw),
    partner: /\b(partner|we both|duo)\b/i.test(raw) || characterCounts(raw).length >= 2,
    mode,
    introShare: wordCount ? firstParagraphWords / wordCount : 0,
    firstLine: (lines[0] || "").slice(0, 160),
  };
}
