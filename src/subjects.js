// Bright, high-contrast subject tags
export const SUBJECTS = [
  { name: "Maths", chip: "bg-blue-100 text-blue-800 border-blue-300" },
  { name: "Science", chip: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  { name: "English", chip: "bg-amber-100 text-amber-800 border-amber-300" },
  { name: "History", chip: "bg-orange-100 text-orange-800 border-orange-300" },
  { name: "Geography", chip: "bg-teal-100 text-teal-800 border-teal-300" },
  { name: "Languages", chip: "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300" },
  { name: "Computers", chip: "bg-indigo-100 text-indigo-800 border-indigo-300" },
  { name: "Other", chip: "bg-slate-200 text-slate-800 border-slate-400" },
];

export function subjectChip(name) {
  return (
    SUBJECTS.find((s) => s.name === name)?.chip ??
    "bg-slate-200 text-slate-800 border-slate-400"
  );
}
