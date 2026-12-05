export const GRADES = [
  { id: "6", label: "6th", band: "6th–8th", timeLabel: "3:00–6:00", minMinutes: 3, maxMinutes: 6 },
  { id: "7", label: "7th", band: "6th–8th", timeLabel: "3:00–6:00", minMinutes: 3, maxMinutes: 6 },
  { id: "8", label: "8th", band: "6th–8th", timeLabel: "3:00–6:00", minMinutes: 3, maxMinutes: 6 },
  { id: "9", label: "9th", band: "9th", timeLabel: "3:00–7:00", minMinutes: 3, maxMinutes: 7 },
  { id: "10", label: "10th", band: "10th–12th", timeLabel: null, minMinutes: null, maxMinutes: null },
  { id: "11", label: "11th", band: "10th–12th", timeLabel: null, minMinutes: null, maxMinutes: null },
  { id: "12", label: "12th", band: "10th–12th", timeLabel: null, minMinutes: null, maxMinutes: null },
];

export function getGrade(id) {
  return GRADES.find((grade) => grade.id === String(id || "")) || null;
}

export function publicGrades() {
  return GRADES.map((grade) => ({
    id: grade.id,
    label: grade.label,
    band: grade.band,
    timeLabel: grade.timeLabel,
  }));
}

function retimedEssentials(text, grade, timeLabel) {
  let next = text;
  next = next.replace(/Suggested time is [^.]+\./, `Suggested time for ${grade.label} grade is ${timeLabel}.`);
  next = next.replace(/Suggested speaking time is [^.]+\./, `Suggested speaking time for ${grade.label} grade is ${timeLabel}.`);
  next = next.replace(
    /The time limit is up to 5:00, including about one minute of editorial\./,
    `For ${grade.label} grade the window is ${timeLabel}, still including about one minute of editorial.`,
  );
  next = next.replace(
    /You have up to 6:00 total\. The clock starts when you receive the prompt, not when you start talking\. There is no minimum speaking time\./,
    `For ${grade.label} grade the window is ${timeLabel}, and that includes prep. The clock starts when you receive the prompt, not when you start talking.`,
  );
  return next;
}

export function applyGrade(category, gradeId) {
  const grade = getGrade(gradeId);
  if (!grade) {
    const error = new Error("Pick a grade from 6th through 12th.");
    error.status = 400;
    throw error;
  }
  const highSchool = grade.timeLabel == null;
  const timing = highSchool
    ? {
        minMinutes: category.minMinutes,
        maxMinutes: category.maxMinutes,
        timeLabel: category.timeLabel,
        capOnly: category.capOnly,
      }
    : {
        minMinutes: grade.minMinutes,
        maxMinutes: grade.maxMinutes,
        timeLabel: grade.timeLabel,
        capOnly: false,
      };
  return {
    ...category,
    ...timing,
    gradeId: grade.id,
    gradeLabel: grade.label,
    gradeBand: grade.band,
    highSchool,
    essentials: highSchool ? category.essentials : retimedEssentials(category.essentials, grade, timing.timeLabel),
  };
}
