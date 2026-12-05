import { getRankInfo } from "../useTasks.js";

export default function ProgressCard({ meta, counts }) {
  const { current, next } = getRankInfo(meta.xp);
  const pct = next
    ? Math.min(100, Math.round(((meta.xp - current.min) / (next.min - current.min)) * 100))
    : 100;

  return (
    <section
      aria-label="Study progress and urgency summary"
      className="rounded-md border-2 border-light-outline bg-light-surface-container-lowest hard-shadow overflow-hidden transition-colors duration-250 animate-panel-rise"
      style={{ "--panel-order": 0 }}
    >
      {/* Electric Blue Telemetry Header */}
      <div className="flex items-center justify-between gap-2 bg-[#1801C5] text-white px-3.5 py-2 border-b-2 border-light-outline">
        <span className="font-mono text-[10px] font-extrabold tracking-[0.12em] uppercase">
          Rank Telemetry // XP
        </span>
        <span className="font-mono text-[10px] font-bold text-[#CEFF00] tabular-nums uppercase">
          {meta.streak === 1 ? "1D STREAK" : `${meta.streak}D STREAK`}
        </span>
      </div>

      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center rounded-sm border-[1.5px] border-light-outline bg-[#CEFF00] text-[#0A0A0A] px-2.5 py-1 font-mono text-label-sm uppercase tabular-nums">
            {current.title} · {meta.xp} XP
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {next ? `${next.min - meta.xp} XP TO GO` : "MAX LEVEL"}
          </span>
        </div>

        {/* XP Progress */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-light-on-surface-variant uppercase">
            <span>{next ? `NEXT: ${next.title}` : "TOP LEVEL REACHED"}</span>
            <span className="tabular-nums">{pct}%</span>
          </div>
          <div
            className="h-2.5 w-full rounded-sm border-[1.5px] border-light-outline bg-light-surface-container-low overflow-hidden"
            role="progressbar"
            aria-label="XP progress to next level"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
          >
            <div
              className="h-full bg-[#1801C5] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Urgency Summary Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5" aria-live="polite">
          <span className="inline-flex items-center rounded-sm border-[1.5px] border-[#F8286A] bg-light-error-container text-light-on-error-container px-2 py-0.5 font-mono text-mono-sm uppercase tabular-nums">
            {counts.overdue} late
          </span>
          <span className="inline-flex items-center rounded-sm border-[1.5px] border-[#FF861C] bg-warning-container text-on-warning-container px-2 py-0.5 font-mono text-mono-sm uppercase tabular-nums">
            {counts.dueSoon} soon
          </span>
          <span className="inline-flex items-center rounded-sm border-[1.5px] border-light-outline bg-[#CEFF00] text-[#0A0A0A] px-2 py-0.5 font-mono text-mono-sm uppercase tabular-nums">
            {counts.completed} done
          </span>
        </div>
      </div>
    </section>
  );
}
