import { useCallback, useEffect, useRef, useState } from "react";
import { SUBJECTS } from "../subjects.js";
import { SIZE_INFO } from "../useTasks.js";
import { nextMondayStr, offsetDateStr, todayStr } from "../dates.js";

export default function AddTaskSheet({ onAdd, onClose }) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [subject, setSubject] = useState("Math");
  const [dueDate, setDueDate] = useState(todayStr());
  const [size, setSize] = useState("normal");
  const [error, setError] = useState("");
  const [closing, setClosing] = useState(false);
  const titleRef = useRef(null);
  const closeTimerRef = useRef(null);

  const requestClose = useCallback(() => {
    if (closing) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      onClose();
      return;
    }
    setClosing(true);
    closeTimerRef.current = setTimeout(onClose, 180);
  }, [closing, onClose]);

  useEffect(() => {
    const t = setTimeout(() => titleRef.current?.focus(), 140);
    const onKeyDown = (e) => {
      if (e.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(t);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [requestClose]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter an assignment title.");
      titleRef.current?.focus();
      return;
    }
    if (!dueDate) {
      setError("Please choose a due date.");
      return;
    }
    onAdd(title.trim(), subject, dueDate, notes.trim(), size);
    requestClose();
  }

  const quickDates = [
    { label: "Today", value: todayStr() },
    { label: "Tomorrow", value: offsetDateStr(1) },
    { label: "Next Mon", value: nextMondayStr() },
  ];

  return (
    <div
      className={`fixed inset-0 z-40 bg-light-on-surface/40 backdrop-blur-[3px] flex items-end md:items-center justify-center p-4 ${
        closing ? "animate-backdrop-out" : "animate-backdrop-in"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => e.target === e.currentTarget && requestClose()}
    >
      <div
        className={`w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4 shadow-xl max-h-[90dvh] overflow-y-auto ${
          closing ? "animate-sheet-down" : "animate-sheet-up"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="modal-title"
            className="font-headline text-headline-md text-light-on-surface"
          >
            Add homework
          </h2>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-light-surface-container hover:rotate-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-90 cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {/* Assignment Title */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="hw-title"
              className="font-body text-label-sm text-light-on-surface-variant"
            >
              Assignment title
            </label>
            <input
              id="hw-title"
              ref={titleRef}
              type="text"
              required
              aria-invalid={Boolean(error && !title.trim())}
              maxLength={120}
              autoComplete="off"
              placeholder="e.g., Biology Ch. 6 Reading Notes"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError("");
              }}
              className={`w-full rounded-md border bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-1 transition-all duration-200 ${
                error && !title.trim()
                  ? "border-light-error focus:border-light-error focus:ring-light-error"
                  : "border-light-outline-variant focus:border-light-primary focus:ring-light-primary"
              }`}
            />
          </div>

          {/* Subject Picker */}
          <div className="flex flex-col gap-2">
            <span className="font-body text-label-sm text-light-on-surface-variant">
              Subject
            </span>
            <div
              className="flex flex-wrap gap-2"
              role="radiogroup"
              aria-label="Choose subject"
            >
              {SUBJECTS.map((s) => {
                const isSelected = subject === s.name;
                return (
                  <button
                    key={s.name}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSubject(s.name)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 font-body text-label-sm transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-1 active:scale-95 cursor-pointer ${
                      s.chip
                    } ${
                      isSelected
                        ? `ring-2 ${s.ring} scale-[1.02]`
                        : "opacity-80 hover:opacity-100"
                    }`}
                  >
                    {isSelected && (
                      <svg
                        className="w-3.5 h-3.5 shrink-0 animate-check-pop"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                    <span>{s.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Due Date */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="hw-date"
              className="font-body text-label-sm text-light-on-surface-variant"
            >
              Due date
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {quickDates.map((chip) => {
                const isSelected = dueDate === chip.value;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setDueDate(chip.value);
                      if (error) setError("");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-body text-label-sm transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 cursor-pointer ${
                      isSelected
                        ? "bg-light-on-surface text-light-surface-container-lowest"
                        : "bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
            <div className="relative flex items-center">
              <svg
                className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <input
                id="hw-date"
                type="date"
                required
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  if (error) setError("");
                }}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-10 pr-3.5 py-2 font-mono text-mono-sm text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-all duration-200"
              />
            </div>
          </div>

          {/* Effort Size */}
          <div className="flex flex-col gap-2">
            <span className="font-body text-label-sm text-light-on-surface-variant">
              Estimated effort
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Estimated effort">
              {Object.entries(SIZE_INFO).map(([key, info]) => {
                const isSelected = size === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSize(key)}
                    className={`rounded-full px-3.5 py-1.5 font-body text-label-sm transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 cursor-pointer ${
                      isSelected
                        ? "bg-light-on-surface text-light-surface-container-lowest"
                        : "bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container"
                    }`}
                  >
                    {info.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes (optional) */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="hw-notes"
              className="font-body text-label-sm text-light-on-surface-variant"
            >
              Notes (optional)
            </label>
            <input
              id="hw-notes"
              type="text"
              maxLength={160}
              autoComplete="off"
              placeholder="Pages, problem numbers, or link"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-all duration-200"
            />
          </div>

          {error && (
            <p role="alert" className="font-body text-label-sm text-light-error animate-panel-in">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-body text-label-lg transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-light-primary-container hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-[0.97] cursor-pointer"
          >
            Save assignment
          </button>
        </form>
      </div>
    </div>
  );
}
