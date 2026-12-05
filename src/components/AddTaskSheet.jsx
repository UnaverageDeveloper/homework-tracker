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
    closeTimerRef.current = setTimeout(onClose, 160);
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
      setError("ENTER AN ASSIGNMENT TITLE.");
      titleRef.current?.focus();
      return;
    }
    if (!dueDate) {
      setError("CHOOSE A DUE DATE.");
      return;
    }
    onAdd(title.trim(), subject, dueDate, notes.trim(), size);
    requestClose();
  }

  const quickDates = [
    { label: "TODAY", value: todayStr() },
    { label: "TOMORROW", value: offsetDateStr(1) },
    { label: "NEXT MON", value: nextMondayStr() },
  ];

  return (
    <div
      className={`fixed inset-0 z-40 bg-[#0A0A0A]/55 backdrop-blur-[2px] flex items-end md:items-center justify-center p-3 sm:p-4 ${
        closing ? "animate-backdrop-out" : "animate-backdrop-in"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => e.target === e.currentTarget && requestClose()}
    >
      <div
        className={`w-full max-w-md rounded-md bg-light-surface-container-lowest border-2 border-light-outline hard-shadow-blue overflow-hidden max-h-[90dvh] flex flex-col ${
          closing ? "animate-sheet-down" : "animate-sheet-up"
        }`}
      >
        {/* Terminal Header Bar */}
        <div className="flex items-center justify-between gap-2 bg-[#0A0A0A] text-[#CEFF00] px-3.5 py-2 border-b-2 border-light-outline">
          <span className="font-mono text-[10px] font-extrabold tracking-[0.12em] uppercase">
            New Assignment // Queue
          </span>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close dialog"
            className="w-7 h-7 inline-flex items-center justify-center text-white hover:text-[#CEFF00] transition-colors cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex flex-col gap-4">
          <div>
            <h2
              id="modal-title"
              className="font-headline text-headline-md font-bold uppercase tracking-tight text-light-on-surface"
            >
              Add <mark className="bg-[#CEFF00] text-[#0A0A0A] px-1.5">Homework</mark>
            </h2>
            <p className="font-mono text-[11px] font-bold uppercase text-brand-blue mt-1">
              Log it before the bell rings.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
            {/* Assignment Title */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="hw-title"
                className="font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-light-on-surface"
              >
                Assignment Title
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
                className={`w-full h-[42px] rounded-none border-2 bg-light-surface px-3 font-mono text-sm font-medium text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-3 focus:outline-offset-2 ${
                  error && !title.trim()
                    ? "border-light-error focus:outline-light-error"
                    : "border-light-outline focus:outline-brand-blue"
                }`}
              />
            </div>

            {/* Subject Picker */}
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-light-on-surface">
                Class / Subject
              </span>
              <div
                className="flex flex-wrap gap-1.5"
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
                      className={`inline-flex items-center justify-center gap-1 rounded-sm px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-all duration-150 focus-visible:outline-3 focus-visible:outline-brand-blue focus-visible:outline-offset-2 active:scale-95 cursor-pointer ${
                        s.chip
                      } ${
                        isSelected
                          ? "ring-2 ring-brand-blue hard-shadow-sm"
                          : "opacity-80 hover:opacity-100"
                      }`}
                    >
                      {isSelected && (
                        <svg
                          className="w-3 h-3 shrink-0"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={3}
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
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="hw-date"
                className="font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-light-on-surface"
              >
                Due Date
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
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
                      className={`rounded-sm border-[1.5px] border-light-outline px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-all duration-150 focus-visible:outline-3 focus-visible:outline-brand-blue focus-visible:outline-offset-2 active:scale-95 cursor-pointer ${
                        isSelected
                          ? "bg-[#0A0A0A] text-[#CEFF00]"
                          : "bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
              <input
                id="hw-date"
                type="date"
                required
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  if (error) setError("");
                }}
                className="w-full h-[42px] rounded-none border-2 border-light-outline bg-light-surface px-3 font-mono text-sm font-bold text-light-on-surface tabular-nums focus:outline-3 focus:outline-brand-blue focus:outline-offset-2"
              />
            </div>

            {/* Effort Size */}
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-light-on-surface">
                Estimated Sprint
              </span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Estimated effort">
                {Object.entries(SIZE_INFO).map(([key, info]) => {
                  const isSelected = size === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSize(key)}
                      className={`rounded-sm border-[1.5px] border-light-outline px-2.5 py-1 font-mono text-[11px] font-bold transition-all duration-150 focus-visible:outline-3 focus-visible:outline-brand-blue focus-visible:outline-offset-2 active:scale-95 cursor-pointer ${
                        isSelected
                          ? "bg-brand-blue text-white"
                          : "bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
                      }`}
                    >
                      {info.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notes (optional) */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="hw-notes"
                className="font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-light-on-surface"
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
                className="w-full h-[42px] rounded-none border-2 border-light-outline bg-light-surface px-3 font-mono text-xs font-medium text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-3 focus:outline-brand-blue focus:outline-offset-2"
              />
            </div>

            {error && (
              <p role="alert" className="font-mono text-label-sm text-light-error animate-panel-in">
                ! {error}
              </p>
            )}

            <button
              type="submit"
              className="hard-btn hard-btn-lime w-full min-h-[46px] inline-flex items-center justify-center rounded-sm px-5 py-3 font-mono text-label-lg uppercase cursor-pointer focus-visible:outline-3 focus-visible:outline-brand-blue focus-visible:outline-offset-2"
            >
              Save Assignment
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
