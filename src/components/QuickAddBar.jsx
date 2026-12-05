import { useRef, useState } from "react";
import { SUBJECTS } from "../subjects.js";
import { SIZE_INFO } from "../useTasks.js";
import { nextFridayStr, offsetDateStr, todayStr } from "../dates.js";

export default function QuickAddBar({ onAdd }) {
  const [subject, setSubject] = useState("Math");
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState(offsetDateStr(1));
  const [size, setSize] = useState("normal");
  const [notes, setNotes] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [error, setError] = useState("");
  const titleRef = useRef(null);

  const quickDates = [
    { label: "Today", value: todayStr() },
    { label: "Tomorrow", value: offsetDateStr(1) },
    { label: "This Fri", value: nextFridayStr() },
  ];

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Enter an assignment title to add it.");
      titleRef.current?.focus();
      return;
    }
    if (!dueDate) {
      setError("Pick a due date.");
      return;
    }
    onAdd(title.trim(), subject, dueDate, notes.trim(), size);
    setTitle("");
    setNotes("");
    setShowNotes(false);
    setError("");
    titleRef.current?.focus();
  }

  return (
    <section
      aria-labelledby="quick-add-heading"
      className="hidden md:block rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2
          id="quick-add-heading"
          className="font-headline text-title-md text-light-on-surface"
        >
          Quick Add Assignment
        </h2>
        <span className="font-mono text-mono-sm text-light-outline">
          Desktop fast entry
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <div className="grid grid-cols-[125px_1fr_168px] gap-2.5 items-end">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="qa-subject"
              className="font-body text-label-sm text-light-on-surface-variant"
            >
              Class
            </label>
            <select
              id="qa-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-light-on-surface transition-colors duration-200 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              {SUBJECTS.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1 min-w-0">
            <label
              htmlFor="qa-title"
              className="font-body text-label-sm text-light-on-surface-variant"
            >
              Assignment
            </label>
            <input
              id="qa-title"
              ref={titleRef}
              type="text"
              maxLength={120}
              autoComplete="off"
              placeholder="e.g., Workbook p. 42 #1-12 or Lab notes"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError("");
              }}
              className={`w-full rounded-md border bg-light-surface px-3.5 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline transition-colors duration-200 focus:outline-none focus:ring-1 ${
                error && !title.trim()
                  ? "border-light-error focus:border-light-error focus:ring-light-error"
                  : "border-light-outline-variant focus:border-light-primary focus:ring-light-primary"
              }`}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="qa-due"
              className="font-body text-label-sm text-light-on-surface-variant"
            >
              Due date
            </label>
            <input
              id="qa-due"
              type="date"
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                if (error) setError("");
              }}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface px-2.5 py-2 font-mono text-mono-sm text-light-on-surface tabular-nums transition-colors duration-200 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>
        </div>

        {/* Smooth CSS Grid accordion reveal for optional notes */}
        <div className="accordion-grid" data-open={showNotes}>
          <div className="accordion-inner">
            <label htmlFor="qa-notes" className="sr-only">
              Notes (optional)
            </label>
            <input
              id="qa-notes"
              type="text"
              maxLength={160}
              autoComplete="off"
              tabIndex={showNotes ? 0 : -1}
              placeholder="Optional notes, pages, or link..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline transition-colors duration-200 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-1 flex-wrap min-w-0">
            {quickDates.map((d) => {
              const active = dueDate === d.value;
              return (
                <button
                  key={d.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDueDate(d.value)}
                  className={`rounded-full px-2.5 py-1 font-body text-label-sm transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 cursor-pointer ${
                    active
                      ? "bg-light-on-surface text-light-surface-container-lowest"
                      : "bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container"
                  }`}
                >
                  {d.label}
                </button>
              );
            })}

            <span className="text-light-outline-variant mx-0.5" aria-hidden="true">
              |
            </span>

            {Object.entries(SIZE_INFO).map(([key, info]) => {
              const active = size === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSize(key)}
                  className={`rounded-full px-2.5 py-1 font-body text-label-sm transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 cursor-pointer ${
                    active
                      ? "bg-light-on-surface text-light-surface-container-lowest"
                      : "bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container"
                  }`}
                >
                  {info.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowNotes((v) => !v)}
              className="rounded-full px-2.5 py-1 font-body text-label-sm text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-200 cursor-pointer"
            >
              {showNotes ? "Hide notes" : "+ Notes"}
            </button>
          </div>

          <button
            type="submit"
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-body text-label-sm transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-light-primary-container hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-1 active:scale-95 cursor-pointer"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Add Task</span>
          </button>
        </div>

        {error && (
          <p role="alert" className="font-body text-label-sm text-light-error animate-panel-in">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}
