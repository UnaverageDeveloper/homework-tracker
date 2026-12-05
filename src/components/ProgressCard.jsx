import { getRankInfo } from "../useTasks.js";

export default function ProgressCard({ meta, counts }) {
  const { current, next } = getRankInfo(meta.xp);
  const pct = next
    ? Math.min(100, Math.round(((meta.xp - current.min) / (next.min - current.min)) * 100))
    : 100;

  return (
    <section
      aria-label="Study progress and urgency summary"
      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="inline-flex items-center rounded-full bg-success-container text-on-success-container px-3 py-1 font-body text-label-sm tabular-nums transition-colors duration-300">
          {current.title} · {meta.xp} XP
        </span>
        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums transition-colors duration-300">
          {meta.streak === 1 ? "1-day streak" : `${meta.streak}-day streak`}
        </span>
      </div>

      {/* XP Progress */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 font-body text-label-sm text-light-on-surface-variant">
          <span>{next ? `Next: ${next.title}` : "Top level reached"}</span>
          <span className="font-mono text-mono-sm tabular-nums">
            {next ? `${next.min - meta.xp} XP left` : "100%"}
          </span>
        </div>
        <div
          className="h-2 w-full rounded-full bg-light-surface-container overflow-hidden"
          role="progressbar"
          aria-label="XP progress to next level"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
        >
          <div
            className="h-full rounded-full bg-light-primary transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Urgency Summary Pills */}
      <div className="flex flex-wrap items-center gap-2 pt-0.5" aria-live="polite">
        <span className="inline-flex items-center rounded-full bg-light-error-container text-light-on-error-container border border-light-overdue-border px-2.5 py-0.5 font-mono text-mono-sm tabular-nums transition-colors duration-250">
          {counts.overdue} overdue
        </span>
        <span className="inline-flex items-center rounded-full bg-warning-container text-on-warning-container border border-warning-border px-2.5 py-0.5 font-mono text-mono-sm tabular-nums transition-colors duration-250">
          {counts.dueSoon} due soon
        </span>
        <span className="inline-flex items-center rounded-full bg-success-container text-on-success-container px-2.5 py-0.5 font-mono text-mono-sm tabular-nums transition-colors duration-250">
          {counts.completed} done
        </span>
      </div>
    </section>
  );
}
