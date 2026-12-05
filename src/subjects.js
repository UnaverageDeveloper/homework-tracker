// StudyFlow pastel subject coding tokens (adapt automatically in Paper & Night themes)
export const SUBJECTS = [
  {
    name: "Math",
    chip: "bg-subject-math text-on-subject-math",
    ring: "ring-on-subject-math",
  },
  {
    name: "Science",
    chip: "bg-subject-science text-on-subject-science",
    ring: "ring-on-subject-science",
  },
  {
    name: "English",
    chip: "bg-subject-english text-on-subject-english",
    ring: "ring-on-subject-english",
  },
  {
    name: "History",
    chip: "bg-subject-history text-on-subject-history",
    ring: "ring-on-subject-history",
  },
  {
    name: "Geography",
    chip: "bg-subject-geo text-on-subject-geo",
    ring: "ring-on-subject-geo",
  },
  {
    name: "Languages",
    chip: "bg-subject-lang text-on-subject-lang",
    ring: "ring-on-subject-lang",
  },
  {
    name: "Computers",
    chip: "bg-subject-cs text-on-subject-cs",
    ring: "ring-on-subject-cs",
  },
  {
    name: "Other",
    chip: "bg-light-surface-container text-light-on-surface-variant",
    ring: "ring-light-on-surface-variant",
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
