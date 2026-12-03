// Pastel subject pills inspired by modern productivity apps
export const SUBJECTS = [
  {
    name: "Maths",
    chip: "bg-blue-50 text-blue-700 border-blue-200/80",
    dot: "bg-blue-500",
  },
  {
    name: "Science",
    chip: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    dot: "bg-emerald-500",
  },
  {
    name: "English",
    chip: "bg-amber-50 text-amber-700 border-amber-200/80",
    dot: "bg-amber-500",
  },
  {
    name: "History",
    chip: "bg-orange-50 text-orange-700 border-orange-200/80",
    dot: "bg-orange-500",
  },
  {
    name: "Geography",
    chip: "bg-teal-50 text-teal-700 border-teal-200/80",
    dot: "bg-teal-500",
  },
  {
    name: "Languages",
    chip: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200/80",
    dot: "bg-fuchsia-500",
  },
  {
    name: "Computers",
    chip: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    dot: "bg-indigo-500",
  },
  {
    name: "Other",
    chip: "bg-slate-100 text-slate-600 border-slate-200/80",
    dot: "bg-slate-400",
  },
];

const DEFAULT_SUBJECT = SUBJECTS[SUBJECTS.length - 1];

export function subjectMeta(name) {
  if (name === "Math") return SUBJECTS[0];
  return SUBJECTS.find((s) => s.name === name) ?? DEFAULT_SUBJECT;
}

export function subjectChip(name) {
  return subjectMeta(name).chip;
}
