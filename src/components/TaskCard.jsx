import { useEffect, useRef, useState } from "react";
import { SUBJECTS, subjectMeta } from "../subjects.js";
import { dueLabel } from "../dates.js";
import { SIZE_INFO } from "../useTasks.js";

export default function TaskCard({
  task,
  group,
  index = 0,
  showSubjectPill = true,
  onToggle,
  onDelete,
  onUpdate,
  onFocus,
}) {
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftSubject, setDraftSubject] = useState(task.subject);
  const [draftDue, setDraftDue] = useState(task.dueDate);
  const [draftSize, setDraftSize] = useState(task.size || "normal");
  const [draftNotes, setDraftNotes] = useState(task.notes || "");
  const titleRef = useRef(null);
  const deleteTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (deleteTimerRef.current) clearTimeout(deleteTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!editing) return;
    titleRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") setEditing(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editing]);

  const startEdit = () => {
    setDraftTitle(task.title);
    setDraftSubject(task.subject);
    setDraftDue(task.dueDate);
    setDraftSize(task.size || "normal");
    setDraftNotes(task.notes || "");
    setEditing(true);
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftDue) return;
    onUpdate(task.id, {
      title: draftTitle.trim(),
      subject: draftSubject,
      dueDate: draftDue,
      size: draftSize,
      notes: draftNotes.trim(),
    });
    setEditing(false);
  };

  const handleAnimatedDelete = () => {
    if (removing) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      onDelete(task.id);
      return;
    }
    setRemoving(true);
    deleteTimerRef.current = setTimeout(() => {
      onDelete(task.id);
    }, 180);
  };

  const isOverdue = group === "overdue";
  const isCompleted = group === "completed" || task.completed;
  const subject = subjectMeta(task.subject);
  const sizeInfo = SIZE_INFO[task.size] ?? SIZE_INFO.normal;

  const cardClass = isOverdue
    ? "bg-light-error-container border-[#F8286A] tg-shadow-hot"
    : isCompleted
    ? "bg-light-surface-container-low border-light-outline opacity-75"
    : "bg-light-surface-container-lowest border-light-outline tg-shadow";

  const titleClass = isCompleted
    ? "line-through text-light-on-surface-variant"
    : isOverdue
    ? "text-light-on-error-container"
    : "text-light-on-surface";

  if (editing) {
    return (
      <article className={`rounded-md border-2 p-4 animate-panel-in ${cardClass}`}>
        <form onSubmit={saveEdit} className="flex flex-col gap-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              ref={titleRef}
              type="text"
              required
              maxLength={120}
              aria-label="Edit assignment title"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              className="flex-1 rounded-none border-2 border-light-outline bg-light-surface px-3 py-1.5 font-mono text-sm font-semibold text-light-on-surface focus:outline-3 focus:outline-tg-blue focus:outline-offset-2"
            />
            <select
              aria-label="Edit subject"
              value={draftSubject}
              onChange={(e) => setDraftSubject(e.target.value)}
              className="rounded-none border-2 border-light-outline bg-light-surface px-2.5 py-1.5 font-mono text-xs font-bold text-light-on-surface focus:outline-3 focus:outline-tg-blue focus:outline-offset-2"
            >
              {SUBJECTS.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              maxLength={160}
              aria-label="Edit notes"
              placeholder="Notes (optional)"
              value={draftNotes}
              onChange={(e) => setDraftNotes(e.target.value)}
              className="flex-1 rounded-none border-2 border-light-outline bg-light-surface px-3 py-1.5 font-mono text-xs font-medium text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-3 focus:outline-tg-blue focus:outline-offset-2"
            />
            <input
              type="date"
              required
              aria-label="Edit due date"
              value={draftDue}
              onChange={(e) => setDraftDue(e.target.value)}
              className="rounded-none border-2 border-light-outline bg-light-surface px-2.5 py-1.5 font-mono text-xs font-bold text-light-on-surface tabular-nums focus:outline-3 focus:outline-tg-blue focus:outline-offset-2"
            />
            <select
              aria-label="Edit effort size"
              value={draftSize}
              onChange={(e) => setDraftSize(e.target.value)}
              className="rounded-none border-2 border-light-outline bg-light-surface px-2.5 py-1.5 font-mono text-xs font-bold text-light-on-surface focus:outline-3 focus:outline-tg-blue focus:outline-offset-2"
            >
              {Object.entries(SIZE_INFO).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="tg-btn rounded-sm bg-light-surface-container-low px-3.5 py-1.5 font-mono text-label-sm uppercase text-light-on-surface cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="tg-btn tg-btn-lime rounded-sm px-4 py-1.5 font-mono text-label-sm uppercase cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article
      style={{ "--stagger": index }}
      className={`group/card rounded-md border-2 p-4 flex items-start gap-3 animate-card-enter transition-[transform,background-color,border-color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${cardClass} ${
        removing
          ? "opacity-0 -translate-x-3 scale-[0.97] pointer-events-none"
          : isCompleted
          ? ""
          : "hover:-translate-x-[1px] hover:-translate-y-[1px]"
      }`}
    >
      {/* Crisp square hardware checkbox with 44x44 hit target */}
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        aria-label={
          task.completed
            ? `Mark "${task.title}" as incomplete`
            : `Mark "${task.title}" as complete`
        }
        className="group -mt-2.5 -mx-3 -mb-3 p-3 shrink-0 cursor-pointer focus-visible:outline-none"
      >
        <span
          aria-hidden="true"
          className={`flex h-5 w-5 items-center justify-center rounded-sm border-2 transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-active:scale-90 group-focus-visible:outline-3 group-focus-visible:outline-tg-blue group-focus-visible:outline-offset-2 ${
            task.completed
              ? "border-light-outline bg-[#CEFF00] text-[#0A0A0A] animate-check-pop"
              : isOverdue
              ? "border-[#F8286A] bg-light-surface group-hover:bg-[#F8286A]/15"
              : "border-light-outline bg-light-surface group-hover:border-tg-blue group-hover:bg-[#CEFF00]/30"
          }`}
        >
          {task.completed && (
            <svg
              className="h-3.5 w-3.5 animate-check-draw"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 13l4 4L19 7" />
            </svg>
          )}
        </span>
      </button>

      {/* Card Content */}
      <div className="min-w-0 flex-1 flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className={`font-body text-title-md text-pretty transition-colors ${titleClass}`}>
            {task.title}
          </h3>

          {/* Card Actions: Focus, Edit, Delete */}
          <div className="flex items-center gap-0.5 -mr-1.5 -mt-1 shrink-0 md:opacity-70 md:group-hover/card:opacity-100 md:focus-within:opacity-100 transition-opacity duration-150">
            {!isCompleted && onFocus && (
              <button
                type="button"
                onClick={() => onFocus(task)}
                title="Lock in focus timer"
                aria-label={`Start focus timer for "${task.title}"`}
                className="rounded-sm p-1.5 text-light-on-surface-variant hover:bg-[#CEFF00] hover:text-[#0A0A0A] transition-colors focus-visible:outline-3 focus-visible:outline-tg-blue focus-visible:outline-offset-2 active:scale-90 cursor-pointer"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.1}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <polyline points="12 7 12 12 15 14" />
                </svg>
              </button>
            )}

            <button
              type="button"
              onClick={startEdit}
              title="Edit assignment"
              aria-label={`Edit "${task.title}"`}
              className="rounded-sm p-1.5 text-light-on-surface-variant hover:bg-tg-blue hover:text-white transition-colors focus-visible:outline-3 focus-visible:outline-tg-blue focus-visible:outline-offset-2 active:scale-90 cursor-pointer"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.1}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={handleAnimatedDelete}
              title="Delete assignment"
              aria-label={`Delete "${task.title}"`}
              className="rounded-sm p-1.5 text-light-on-surface-variant hover:bg-[#F8286A] hover:text-white transition-colors focus-visible:outline-3 focus-visible:outline-tg-blue focus-visible:outline-offset-2 active:scale-90 cursor-pointer"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.1}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {task.notes && (
          <p
            className={`font-body text-body-md text-pretty ${
              isOverdue
                ? "text-light-on-error-container/85"
                : "text-light-on-surface-variant"
            }`}
          >
            {task.notes}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            {showSubjectPill && (
              <span
                className={`inline-flex items-center rounded-sm px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${subject.chip}`}
              >
                {task.subject}
              </span>
            )}
            {isOverdue && (
              <span className="inline-flex items-center rounded-sm bg-[#F8286A] text-white px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider">
                OVERDUE
              </span>
            )}
            <span className="inline-flex items-center rounded-sm bg-light-surface-container-low border border-light-outline px-2 py-0.5 font-mono text-[11px] font-semibold text-light-on-surface-variant">
              {sizeInfo.label}
            </span>
          </div>

          <span
            className={`font-mono text-mono-sm uppercase tabular-nums ${
              isOverdue
                ? "text-light-on-error-container font-extrabold"
                : "text-light-on-surface-variant"
            }`}
          >
            {dueLabel(task.dueDate, isCompleted)}
          </span>
        </div>
      </div>
    </article>
  );
}
