import { dueLabel } from "../dates.js";
import { SIZE_INFO } from "../useTasks.js";

export default function SpotlightBanner({ task, onFocus }) {
  if (!task) return null;

  const sizeInfo = SIZE_INFO[task.size] ?? SIZE_INFO.normal;

  return (
    <section
      aria-label="Recommended assignment to tackle first"
      className="rounded-md border border-warning-border bg-warning-container px-4 py-3 flex items-center justify-between gap-3 flex-wrap animate-panel-in transition-colors duration-300"
    >
      <div className="min-w-0 flex-1 flex flex-col gap-0.5">
        <span className="font-body text-label-sm text-on-warning-container">
          Start here first
        </span>
        <p className="font-body text-body-md font-semibold text-on-warning-container truncate">
          {task.subject}: {task.title} ·{" "}
          <span className="font-mono text-mono-sm font-normal">
            {dueLabel(task.dueDate, false)} · {sizeInfo.label}
          </span>
        </p>
      </div>

      <button
        type="button"
        onClick={() => onFocus(task)}
        className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-light-on-surface text-light-surface-container-lowest px-3.5 py-1.5 font-body text-label-sm transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-90 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 cursor-pointer"
      >
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15 14" />
        </svg>
        <span>Lock In</span>
      </button>
    </section>
  );
}
