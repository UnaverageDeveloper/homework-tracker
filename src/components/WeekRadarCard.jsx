import { useMemo } from "react";
import { offsetDateStr } from "../dates.js";

export default function WeekRadarCard({ tasks, selectedDate, onSelectDate }) {
  const days = useMemo(() => {
    const list = [];
    for (let i = 0; i < 7; i++) {
      const ymd = offsetDateStr(i);
      const [y, m, d] = ymd.split("-").map(Number);
      const dt = new Date(y, m - 1, d);
      const openCount = tasks.filter((t) => !t.completed && t.dueDate === ymd).length;
      const doneCount = tasks.filter((t) => t.completed && t.dueDate === ymd).length;
      list.push({
        ymd,
        label: i === 0 ? "TODAY" : dt.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase(),
        dayNum: String(d).padStart(2, "0"),
        openCount,
        doneCount,
      });
    }
    return list;
  }, [tasks]);

  return (
    <section
      aria-label="7-day due radar"
      className="rounded-md border-2 border-light-outline bg-light-surface-container-lowest hard-shadow overflow-hidden animate-panel-rise"
      style={{ "--panel-order": 1 }}
    >
      <div className="flex items-center justify-between gap-2 bg-light-surface-container-low px-3.5 py-2 border-b-2 border-light-outline">
        <span className="font-mono text-[10px] font-extrabold tracking-[0.12em] uppercase text-light-on-surface">
          7-Day Radar // Tap Day To Filter
        </span>
        {selectedDate && (
          <button
            type="button"
            onClick={() => onSelectDate(null)}
            className="rounded-sm bg-[#0A0A0A] text-[#CEFF00] px-2 py-0.5 font-mono text-[10px] font-bold uppercase hover:bg-brand-blue hover:text-white transition-colors cursor-pointer"
          >
            Clear Day ×
          </button>
        )}
      </div>

      <div className="p-2.5 grid grid-cols-7 gap-1.5">
        {days.map((d) => {
          const isSelected = selectedDate === d.ymd;
          const hasOpen = d.openCount > 0;
          return (
            <button
              key={d.ymd}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectDate(isSelected ? null : d.ymd)}
              className={`flex flex-col items-center justify-between gap-1 rounded-sm border-[1.5px] py-2 px-1 transition-all duration-150 ease-[cubic-bezier(0.22,1.24,0.36,1)] focus-visible:outline-3 focus-visible:outline-brand-blue focus-visible:outline-offset-2 active:scale-95 cursor-pointer ${
                isSelected
                  ? "border-light-outline bg-[#CEFF00] text-[#0A0A0A] -translate-y-0.5 hard-shadow-sm"
                  : hasOpen
                  ? "border-light-outline bg-light-surface hover:-translate-y-0.5 hover:border-brand-blue"
                  : "border-light-outline/35 bg-light-surface-container-low text-light-on-surface-variant hover:border-light-outline"
              }`}
            >
              <span className="font-mono text-[9px] font-bold tracking-wider">
                {d.label}
              </span>
              <span className="font-headline text-sm font-bold leading-none tabular-nums">
                {d.dayNum}
              </span>
              <span
                className={`inline-flex items-center justify-center min-w-[20px] px-1 py-0.5 rounded-sm font-mono text-[10px] font-extrabold tabular-nums ${
                  isSelected
                    ? "bg-[#0A0A0A] text-[#CEFF00]"
                    : hasOpen
                    ? "bg-brand-blue text-white"
                    : d.doneCount > 0
                    ? "bg-[#CEFF00] text-[#0A0A0A]"
                    : "text-light-on-surface-variant/60"
                }`}
              >
                {hasOpen ? d.openCount : d.doneCount > 0 ? "✓" : "0"}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
