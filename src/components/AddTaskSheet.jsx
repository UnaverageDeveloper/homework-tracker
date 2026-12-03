import { useEffect, useRef, useState } from "react";
import { SUBJECTS } from "../subjects.js";
import { offsetDateStr, todayStr } from "../dates.js";

export default function AddTaskSheet({ onAdd, onClose }) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Maths");
  const [dueDate, setDueDate] = useState(todayStr());
  const [error, setError] = useState("");
  const titleRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => titleRef.current?.focus(), 150);
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter a task title.");
      titleRef.current?.focus();
      return;
    }
    if (!dueDate) {
      setError("Please pick a due date.");
      return;
    }
    onAdd(title.trim(), subject, dueDate);
    onClose();
  }

  const today = todayStr();
  const tomorrow = offsetDateStr(1);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-t-3xl shadow-2xl px-5 pt-3 pb-8 w-full max-w-md mx-auto animate-slide-up border-t border-slate-100">
        {/* Handle */}
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-200" />

        <div className="flex items-center justify-between mb-4">
          <h2 id="sheet-title" className="text-lg font-bold text-slate-900">
            Add Homework
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Title */}
          <div>
            <label
              htmlFor="task-title"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
            >
              Task <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            <input
              id="task-title"
              ref={titleRef}
              type="text"
              placeholder="e.g. Chapter 5 algebra exercises"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError("");
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
              maxLength={120}
              required
              autoComplete="off"
            />
          </div>

          {/* Subject pills */}
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Subject
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Subject">
              {SUBJECTS.map((s) => {
                const active = subject === s.name;
                return (
                  <button
                    key={s.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSubject(s.name)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                      active
                        ? `${s.chip} ring-2 ring-indigo-500/25 shadow-xs`
                        : "border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${s.dot}`}
                      aria-hidden="true"
                    />
                    {s.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Due date */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="task-due"
                className="text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Due date <span aria-hidden="true" className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDueDate(today);
                    setError("");
                  }}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                    dueDate === today
                      ? "bg-indigo-100 text-indigo-700"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDueDate(tomorrow);
                    setError("");
                  }}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                    dueDate === tomorrow
                      ? "bg-indigo-100 text-indigo-700"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  }`}
                >
                  Tomorrow
                </button>
              </div>
            </div>
            <input
              id="task-due"
              type="date"
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                setError("");
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
              required
            />
          </div>

          {/* Error */}
          {error && (
            <p role="alert" className="text-xs text-red-600 font-semibold">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 active:scale-[0.99] transition cursor-pointer"
            >
              Add Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
