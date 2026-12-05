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
    { mins: 15, label: "15m" },
    { mins: 25, label: "25m" },
    { mins: 5, label: "5m break" },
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
      className={`rounded-md border p-4 flex flex-col gap-3 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isRunning
          ? "border-light-primary/45 bg-light-surface-container-lowest shadow-sm"
          : "border-light-outline-variant bg-light-surface-container-lowest"
      }`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block w-2 h-2 rounded-full transition-colors duration-300 ${
              isRunning ? "bg-success animate-pulse" : "bg-light-primary"
            }`}
            aria-hidden="true"
          />
          <h2 className="font-headline text-title-md text-light-on-surface">
            Lock-In Timer
          </h2>
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Timer presets">
          {presets.map((p) => {
            const active = presetMinutes === p.mins;
            return (
              <button
                key={p.mins}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectPreset(p.mins)}
                className={`rounded-full px-2.5 py-1 font-body text-label-sm transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 cursor-pointer ${
                  active
                    ? "bg-light-on-surface text-light-surface-container-lowest"
                    : "bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="font-body text-body-md text-light-on-surface-variant truncate transition-colors duration-250">
        {activeTaskLabel || "Pick any task's Focus icon or press Start"}
      </p>

      {/* Smooth live progress bar */}
      <div
        className="h-1.5 w-full rounded-full bg-light-surface-container overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full bg-light-primary transition-[width] duration-700 ease-out"
          style={{ width: `${elapsedPct}%` }}
        />
      </div>

      <div className="flex items-center justify-between gap-3 pt-0.5">
        <div
          className="font-mono text-display-lg-mobile font-bold text-light-on-surface tabular-nums tracking-tight transition-colors duration-250"
          aria-live="off"
        >
          {formattedTime}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-body text-label-sm transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-light-primary-container hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-1 active:scale-95 cursor-pointer"
          >
            {isRunning ? "Pause" : "Start"}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center rounded-full bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant px-3.5 py-2 font-body text-label-sm transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>
    </aside>
  );
}
