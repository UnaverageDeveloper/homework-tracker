import { useState } from "react";
import { subjectMeta } from "../subjects.js";
import { dueLabel, formatDate } from "../dates.js";

export default function TaskCard({ task, onToggle, onDelete, group }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isOverdue = group === "overdue";
  const isCompleted = group === "completed";
  const subject = subjectMeta(task.subject);

  const cardClass = isOverdue
    ? "bg-red-50/70 border-red-200 hover:border-red-300"
    : isCompleted
    ? "bg-slate-50/70 border-slate-100 opacity-75"
    : "bg-white border-slate-100 hover:border-slate-200";

  const titleClass = isCompleted
    ? "line-through text-slate-400 font-medium"
    : isOverdue
    ? "text-red-950 font-semibold"
    : "text-slate-900 font-semibold";

  return (
    <div
      className={`rounded-2xl border p-4 shadow-sm transition-all ${cardClass}`}
    >
      <div className="flex items-start gap-3.5">
        {/* Circular checkbox */}
        <button
          type="button"
          onClick={() => onToggle(task.id)}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as incomplete`
              : `Mark "${task.title}" as complete`
          }
          className="mt-0.5 flex-none cursor-pointer"
        >
          <span
            className={`flex h-[22px] w-[22px] items-center justify-center rounded-full border-[1.75px] transition-all ${
              task.completed
                ? "border-indigo-600 bg-indigo-600 shadow-xs"
                : isOverdue
                ? "border-red-400 bg-white/90 hover:border-red-500 hover:bg-red-100/60"
                : "border-slate-300 bg-white hover:border-indigo-500 hover:bg-indigo-50/60"
            }`}
            aria-hidden="true"
          >
            {task.completed && (
              <svg
                className="h-3 w-3 text-white"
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

        {/* Task content */}
        <div className="flex-1 min-w-0">
          <p className={`text-[15px] leading-snug break-words ${titleClass}`}>
            {task.title}
          </p>

          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            {/* Pastel subject pill */}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${subject.chip}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${subject.dot}`}
                aria-hidden="true"
              />
              {task.subject}
            </span>

            {/* Bold Overdue badge */}
            {isOverdue && (
              <span className="inline-flex items-center rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold tracking-wide text-white">
                Overdue
              </span>
            )}

            {/* Due label */}
            {!isCompleted ? (
              <span
                className={`text-xs font-medium ml-0.5 ${
                  isOverdue ? "text-red-600" : "text-slate-400"
                }`}
              >
                {dueLabel(task.dueDate)}
              </span>
            ) : (
              <span className="text-xs text-slate-400 ml-0.5">
                Was due {formatDate(task.dueDate)}
              </span>
            )}
          </div>
        </div>

        {/* Delete action */}
        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            aria-label={`Delete "${task.title}"`}
            className="flex-none -mr-1 -mt-0.5 rounded-lg p-1.5 text-slate-300 hover:bg-red-50 hover:text-red-500 transition cursor-pointer"
          >
            <svg
              className="h-4 w-4"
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
        ) : (
          <div className="flex items-center gap-1.5 flex-none">
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 transition cursor-pointer"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200 transition cursor-pointer"
            >
              Keep
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
