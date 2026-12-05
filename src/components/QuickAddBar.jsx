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
    { label: "TODAY", value: todayStr() },
    { label: "TOMORROW", value: offsetDateStr(1) },
    { label: "THIS FRI", value: nextFridayStr() },
  ];

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError("ENTER AN ASSIGNMENT TITLE TO ADD IT.");
      titleRef.current?.focus();
      return;
    }
    if (!dueDate) {
      setError("PICK A DUE DATE.");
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
      className="hidden md:block rounded-md border-2 border-light-outline bg-light-surface-container-lowest hard-shadow overflow-hidden transition-colors duration-250 animate-panel-rise"
    >
      {/* Terminal Header Bar */}
      <div className="flex items-center justify-between gap-2 bg-[#0A0A0A] text-[#CEFF00] px-4 py-2 border-b-2 border-light-outline">
        <h2
          id="quick-add-heading"
          className="font-mono text-[11px] font-extrabold tracking-[0.12em] uppercase"
        >
          Quick Drop // 5-Sec Entry
        </h2>
        <span className="font-mono text-[10px] text-white/75 uppercase">
          DESKTOP WORKBENCH
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="p-4 flex flex-col gap-3">
        <div className="grid grid-cols-[125px_1fr_168px] gap-2.5 items-end">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="qa-subject"
              className="font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-light-on-surface-variant"
            >
              Class
            </label>
            <select
              id="qa-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full h-[42px] rounded-none border-2 border-light-outline bg-light-surface px-2.5 font-mono text-xs font-bold text-light-on-surface transition-colors focus:outline-3 focus:outline-brand-blue focus:outline-offset-2"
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
              className="font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-light-on-surface-variant"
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
              className={`w-full h-[42px] rounded-none border-2 bg-light-surface px-3 font-mono text-sm font-medium text-light-on-surface placeholder:text-light-on-surface-variant/60 transition-colors focus:outline-3 focus:outline-offset-2 ${
                error && !title.trim()
                  ? "border-light-error focus:outline-light-error"
                  : "border-light-outline focus:outline-brand-blue"
              }`}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="qa-due"
              className="font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-light-on-surface-variant"
            >
              Due Date
            </label>
            <input
              id="qa-due"
              type="date"
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                if (error) setError("");
              }}
              className="w-full h-[42px] rounded-none border-2 border-light-outline bg-light-surface px-2.5 font-mono text-xs font-bold text-light-on-surface tabular-nums transition-colors focus:outline-3 focus:outline-brand-blue focus:outline-offset-2"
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
              placeholder="Optional specs, pages, or repo link..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full h-[40px] rounded-none border-2 border-light-outline bg-light-surface px-3 font-mono text-xs font-medium text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-3 focus:outline-brand-blue focus:outline-offset-2"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            {quickDates.map((d) => {
              const active = dueDate === d.value;
              return (
                <button
                  key={d.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDueDate(d.value)}
                  className={`rounded-sm border-[1.5px] border-light-outline px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-all duration-150 focus-visible:outline-3 focus-visible:outline-brand-blue focus-visible:outline-offset-2 active:scale-95 cursor-pointer ${
                    active
                      ? "bg-[#0A0A0A] text-[#CEFF00]"
                      : "bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
                  }`}
                >
                  {d.label}
                </button>
              );
            })}

            <span className="font-mono text-light-on-surface-variant mx-0.5" aria-hidden="true">
              //
            </span>

            {Object.entries(SIZE_INFO).map(([key, info]) => {
              const active = size === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSize(key)}
                  className={`rounded-sm border-[1.5px] border-light-outline px-2.5 py-1 font-mono text-[11px] font-bold transition-all duration-150 focus-visible:outline-3 focus-visible:outline-brand-blue focus-visible:outline-offset-2 active:scale-95 cursor-pointer ${
                    active
                      ? "bg-brand-blue text-white"
                      : "bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
                  }`}
                >
                  {info.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowNotes((v) => !v)}
              className="rounded-sm border-[1.5px] border-dashed border-light-outline px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              {showNotes ? "- Notes" : "+ Notes"}
            </button>
          </div>

          <button
            type="submit"
            className="hard-btn hard-btn-lime shrink-0 inline-flex items-center gap-1.5 rounded-sm px-4 py-2 font-mono text-label-sm uppercase cursor-pointer focus-visible:outline-3 focus-visible:outline-brand-blue focus-visible:outline-offset-2"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.8}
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
          <p role="alert" className="font-mono text-label-sm text-light-error animate-panel-in">
            ! {error}
          </p>
        )}
      </form>
    </section>
  );
}
