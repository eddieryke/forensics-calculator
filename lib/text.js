export function clip(text, max = 110) {
  const one = String(text || "").replace(/\s+/g, " ").trim();
  if (one.length <= max) return one;
  const cut = one.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  const base = space > 40 ? cut.slice(0, space) : cut;
  return `${base.trimEnd()}…`;
}

export function fmtMinutes(mins) {
  if (!Number.isFinite(mins) || mins < 0) return "0:00";
  const total = Math.max(0, Math.round(mins * 60));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function countMatches(text, re) {
  return (String(text || "").match(re) || []).length;
}
