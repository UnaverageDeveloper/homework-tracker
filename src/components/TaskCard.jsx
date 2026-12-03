import { useState } from "react";
import { subjectChip } from "../subjects.js";
import { dueLabel, formatDate } from "../dates.js";

export default function TaskCard({ task, onToggle, onDelete, group }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isOverdue = group === "overdue";
  const isCompleted = group === "completed";

  const cardBg = isOverdue
    ? "bg-red-50 border-red-200"
    : isCompleted
    ? "bg-slate-50 border-slate-200"
    : "bg-white border-slate-200";

  const titleClass = isCompleted
    ? "line-through text-slate-400"
    : isOverdue
    ? "text-red-900"
    : "text-slate-900";

  return (
    <div
      className={`rounded-2xl border-2 px-4 py-3.5 shadow-sm transition ${cardBg}`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(task.id)}
          aria-label={task.completed ? `Mark "${task.title}" as incomplete` : `Mark "${task.title}" as complete`}
          className="mt-0.5 flex-none"
        >
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition ${
              task.completed
                ? "border-indigo-500 bg-indigo-500"
                : isOverdue
                ? "border-red-400"
                : "border-slate-300 hover:border-indigo-400"
            }`}
            aria-hidden="true"
          >
            {task.completed && (
              <svg
                className="h-3.5 w-3.5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={3}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            )}
          </span>
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className={`font-semibold leading-snug break-words ${titleClass}`}>
            {task.title}
          </p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5">
            {/* Subject chip */}
            <span
              className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${subjectChip(
                task.subject
              )}`}
            >
              {task.subject}
            </span>

            {/* Due label */}
            {!isCompleted && (
              <span
                className={`text-xs font-medium ${
                  isOverdue ? "text-red-600" : "text-slate-500"
                }`}
              >
                {isOverdue ? "⚠ " : ""}
                {dueLabel(task.dueDate)}
              </span>
            )}

            {isCompleted && (
              <span className="text-xs text-slate-400">
                Was due {formatDate(task.dueDate)}
              </span>
            )}
          </div>
        </div>

        {/* Delete */}
        {!confirmDelete ? (
          <button
            onClick={() => setConfirmDelete(true)}
            aria-label={`Delete "${task.title}"`}
            className="flex-none mt-0.5 text-slate-300 hover:text-red-500 transition"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        ) : (
          <div className="flex flex-col items-end gap-1 flex-none">
            <button
              onClick={() => onDelete(task.id)}
              className="text-xs font-semibold text-red-600 hover:text-red-800 transition"
            >
              Delete
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="text-xs text-slate-400 hover:text-slate-600 transition"
            >
              Keep
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
