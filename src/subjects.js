// StudyFlow high-contrast subject badge tokens
export const SUBJECTS = [
  {
    name: "Math",
    chip: "bg-subject-math text-on-subject-math border border-light-outline",
    ring: "ring-brand-blue",
  },
  {
    name: "Science",
    chip: "bg-subject-science text-on-subject-science border border-light-outline",
    ring: "ring-brand-blue",
  },
  {
    name: "English",
    chip: "bg-subject-english text-on-subject-english border border-light-outline",
    ring: "ring-brand-blue",
  },
  {
    name: "History",
    chip: "bg-subject-history text-on-subject-history border border-light-outline",
    ring: "ring-brand-blue",
  },
  {
    name: "Geography",
    chip: "bg-subject-geo text-on-subject-geo border border-light-outline",
    ring: "ring-brand-blue",
  },
  {
    name: "Languages",
    chip: "bg-subject-lang text-on-subject-lang border border-light-outline",
    ring: "ring-brand-blue",
  },
  {
    name: "Computers",
    chip: "bg-subject-cs text-on-subject-cs border border-light-outline",
    ring: "ring-brand-blue",
  },
  {
    name: "Other",
    chip: "bg-light-surface-container text-light-on-surface border border-light-outline",
    ring: "ring-brand-blue",
  },
];

const DEFAULT_SUBJECT = SUBJECTS[SUBJECTS.length - 1];

export function subjectMeta(name) {
  if (name === "Maths") return SUBJECTS[0];
  if (name === "ELA / English") return SUBJECTS[2];
  if (name === "Social Studies") return SUBJECTS[3];
  if (name === "World Languages") return SUBJECTS[5];
  if (name === "Computer Science") return SUBJECTS[6];
  return SUBJECTS.find((s) => s.name === name) ?? DEFAULT_SUBJECT;
}

export function subjectChip(name) {
  return subjectMeta(name).chip;
}
