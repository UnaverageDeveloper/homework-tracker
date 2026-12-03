import { useEffect, useRef, useState } from "react";
import { SUBJECTS } from "../subjects.js";
import { todayStr } from "../dates.js";

export default function AddTaskSheet({ onAdd, onClose }) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Maths");
  const [dueDate, setDueDate] = useState(todayStr());
  const [error, setError] = useState("");
  const titleRef = useRef(null);

  useEffect(() => {
    // Small delay so slide animation finishes before keyboard opens
    const t = setTimeout(() => titleRef.current?.focus(), 150);
    return () => clearTimeout(t);
  }, []);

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

  return (
    /* Full-screen overlay */
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end bg-black/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Sheet panel */}
      <div className="bg-white rounded-t-3xl shadow-2xl px-5 pt-5 pb-10 w-full max-w-lg mx-auto animate-slide-up">
        {/* Handle */}
        <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-slate-300" />

        <h2 id="sheet-title" className="text-xl font-bold text-slate-900 mb-5">
          Add Homework
        </h2>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Title */}
          <div>
            <label
              htmlFor="task-title"
              className="block text-sm font-semibold text-slate-700 mb-1"
            >
              Title <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            <input
              id="task-title"
              ref={titleRef}
              type="text"
              placeholder="e.g. Chapter 5 exercises"
              value={title}
              onChange={(e) => { setTitle(e.target.value); setError(""); }}
              className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none transition"
              maxLength={120}
              required
              autoComplete="off"
            />
          </div>

          {/* Subject */}
          <div>
            <label
              htmlFor="task-subject"
              className="block text-sm font-semibold text-slate-700 mb-1"
            >
              Subject
            </label>
            <select
              id="task-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-900 focus:border-indigo-500 focus:outline-none transition"
            >
              {SUBJECTS.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Due date */}
          <div>
            <label
              htmlFor="task-due"
              className="block text-sm font-semibold text-slate-700 mb-1"
            >
              Due date <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            <input
              id="task-due"
              type="date"
              value={dueDate}
              onChange={(e) => { setDueDate(e.target.value); setError(""); }}
              className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-slate-900 focus:border-indigo-500 focus:outline-none transition"
              required
            />
          </div>

          {/* Error */}
          {error && (
            <p role="alert" className="text-sm text-red-600 font-medium">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border-2 border-slate-200 py-3 font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-indigo-600 py-3 font-semibold text-white shadow hover:bg-indigo-700 active:bg-indigo-800 transition"
            >
              Add Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
