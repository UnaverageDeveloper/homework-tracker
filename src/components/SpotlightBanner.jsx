import { dueLabel } from "../dates.js";
import { SIZE_INFO } from "../useTasks.js";

export default function SpotlightBanner({ task, onFocus }) {
  if (!task) return null;

  const sizeInfo = SIZE_INFO[task.size] ?? SIZE_INFO.normal;

  return (
    <section
      aria-label="Recommended assignment to tackle first"
      className="rounded-md border-2 border-light-outline bg-light-surface-container-lowest hard-shadow-blue px-4 py-3 flex items-center justify-between gap-3 flex-wrap animate-panel-rise"
    >
      <div className="min-w-0 flex-1 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <mark className="bg-[#CEFF00] text-[#0A0A0A] px-1.5 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-[0.1em]">
            PRIORITY // NEXT UP
          </mark>
          <span className="font-mono text-[11px] font-bold text-brand-blue uppercase">
            {sizeInfo.label}
          </span>
        </div>
        <p className="font-body text-title-md text-light-on-surface truncate">
          {task.subject}: {task.title}{" "}
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            ({dueLabel(task.dueDate, false)})
          </span>
        </p>
      </div>

      <button
        type="button"
        onClick={() => onFocus(task)}
        className="hard-btn hard-btn-lime shrink-0 inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 font-mono text-label-sm uppercase cursor-pointer focus-visible:outline-3 focus-visible:outline-brand-blue focus-visible:outline-offset-2"
      >
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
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
