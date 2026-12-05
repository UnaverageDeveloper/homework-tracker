export default function FocusTimerCard({
  formattedTime,
  presetMinutes,
  totalSeconds,
  remainingSeconds,
  isRunning,
  activeTaskLabel,
  onSelectPreset,
  onToggle,
  onReset,
}) {
  const presets = [
    { mins: 15, label: "15M" },
    { mins: 25, label: "25M" },
    { mins: 5, label: "5M BRK" },
  ];

  const elapsedPct =
    totalSeconds > 0
      ? Math.min(
          100,
          Math.max(0, ((totalSeconds - remainingSeconds) / totalSeconds) * 100)
        )
      : 0;

  return (
    <aside
      aria-label="Lock-In focus timer"
      className={`rounded-md border-2 border-light-outline bg-light-surface-container-lowest overflow-hidden transition-all duration-250 animate-panel-rise ${
        isRunning ? "hard-shadow-blue" : "hard-shadow"
      }`}
      style={{ "--panel-order": 1 }}
    >
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between gap-2 bg-[#0A0A0A] text-[#CEFF00] px-3.5 py-2 border-b-2 border-light-outline">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block w-2 h-2 ${
              isRunning ? "bg-[#45FFEF] animate-pulse" : "bg-[#CEFF00]"
            }`}
            aria-hidden="true"
          />
          <span className="font-mono text-[10px] font-extrabold tracking-[0.12em] uppercase">
            Lock-In Timer // Sprint
          </span>
        </div>
        <span className="font-mono text-[10px] text-white/75 uppercase">
          {isRunning ? "ACTIVE" : "READY"}
        </span>
      </div>

      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Timer presets">
          {presets.map((p) => {
            const active = presetMinutes === p.mins;
            return (
              <button
                key={p.mins}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectPreset(p.mins)}
                className={`rounded-sm border-[1.5px] border-light-outline px-2.5 py-1 font-mono text-label-sm uppercase transition-all duration-150 focus-visible:outline-3 focus-visible:outline-brand-blue focus-visible:outline-offset-2 active:scale-95 cursor-pointer ${
                  active
                    ? "bg-brand-blue text-white hard-shadow-sm"
                    : "bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <p className="font-mono text-xs text-light-on-surface-variant truncate">
          {activeTaskLabel || "Select any task's timer icon or hit Start"}
        </p>

        {/* Crisp bordered progress track */}
        <div
          className="h-2.5 w-full rounded-sm border-[1.5px] border-light-outline bg-light-surface-container-low overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="h-full bg-[#CEFF00] transition-[width] duration-700 ease-out"
            style={{ width: `${elapsedPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div
            className="font-mono text-display-lg-mobile font-extrabold text-light-on-surface tabular-nums tracking-tight"
            aria-live="off"
          >
            {formattedTime}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggle}
              className="hard-btn hard-btn-lime rounded-sm px-4 py-2 font-mono text-label-sm uppercase cursor-pointer focus-visible:outline-3 focus-visible:outline-brand-blue focus-visible:outline-offset-2"
            >
              {isRunning ? "Pause" : "Start"}
            </button>
            <button
              type="button"
              onClick={onReset}
              className="hard-btn rounded-sm bg-light-surface-container-lowest text-light-on-surface px-3 py-2 font-mono text-label-sm uppercase cursor-pointer focus-visible:outline-3 focus-visible:outline-brand-blue focus-visible:outline-offset-2"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
