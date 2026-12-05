import { useEffect, useRef } from "react";

const MODES = [
  { key: "off", label: "OFF" },
  { key: "brown", label: "BROWN" },
  { key: "synth", label: "SYNTH" },
  { key: "rain", label: "RAIN" },
];

export default function FocusAudioCard({
  mode,
  volume,
  onChangeMode,
  onChangeVolume,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bars = 20;
    const heights = Array.from({ length: bars }, (_, i) =>
      mode === "off" ? 0.14 : 0.25 + ((i * 7) % 5) * 0.12
    );
    let raf = null;
    let t = 0;

    const drawFrame = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 260;
      const h = canvas.clientHeight || 40;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const gap = 3;
      const barW = Math.max(4, (w - gap * (bars - 1)) / bars);
      t += 0.075;

      for (let i = 0; i < bars; i++) {
        let target;
        if (mode === "off") {
          target = 0.12;
        } else if (reduced) {
          target = 0.35 + ((i % 4) * 0.14);
        } else {
          const wave1 = Math.sin(t * 1.4 + i * 0.55);
          const wave2 = Math.cos(t * 0.9 - i * 0.35);
          const speedBoost = mode === "synth" ? 0.28 : mode === "rain" ? 0.36 : 0.22;
          target = 0.24 + Math.abs(wave1 * 0.45 + wave2 * 0.35) * (0.5 + speedBoost);
        }
        heights[i] += (target - heights[i]) * 0.22;

        const barH = Math.max(4, Math.min(h - 4, heights[i] * (h - 4)));
        const x = i * (barW + gap);
        const y = h - barH;

        if (mode === "off") {
          ctx.fillStyle = "rgba(120, 125, 138, 0.35)";
        } else {
          ctx.fillStyle = i % 3 === 0 ? "#1801C5" : i % 2 === 0 ? "#CEFF00" : "#45FFEF";
        }
        ctx.fillRect(x, y, barW, barH);
      }

      if (mode !== "off" && !reduced) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [mode]);

  return (
    <aside
      aria-label="Study with ambient focus audio"
      className="rounded-md border-2 border-light-outline bg-light-surface-container-lowest hard-shadow overflow-hidden animate-panel-rise"
      style={{ "--panel-order": 2 }}
    >
      <div className="flex items-center justify-between gap-2 bg-[#0A0A0A] text-white px-3.5 py-2 border-b-2 border-light-outline">
        <span className="font-mono text-[10px] font-extrabold tracking-[0.12em] uppercase">
          Study With <span className="text-[#CEFF00]">Sound</span>
        </span>
        <span className="font-mono text-[10px] font-bold uppercase text-[#45FFEF]">
          {mode === "off" ? "MUTED" : `${mode} ON`}
        </span>
      </div>

      <div className="p-4 flex flex-col gap-3">
        {/* Live Canvas Audio Equalizer */}
        <div className="rounded-sm border-[1.5px] border-light-outline bg-[#0A0A0A] p-2">
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="w-full h-10 block"
          />
        </div>

        {/* Mode Selector Pills */}
        <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Soundscape mode">
          {MODES.map((m) => {
            const active = mode === m.key;
            return (
              <button
                key={m.key}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeMode(m.key)}
                className={`rounded-sm border-[1.5px] border-light-outline py-1.5 font-mono text-[11px] font-bold uppercase transition-all duration-150 focus-visible:outline-3 focus-visible:outline-brand-blue focus-visible:outline-offset-2 active:scale-95 cursor-pointer ${
                  active
                    ? m.key === "off"
                      ? "bg-[#0A0A0A] text-white"
                      : "bg-[#CEFF00] text-[#0A0A0A] hard-shadow-sm"
                    : "bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Volume Slider */}
        <div className="flex items-center gap-2.5">
          <label
            htmlFor="focus-audio-vol"
            className="font-mono text-[10px] font-bold uppercase text-light-on-surface-variant shrink-0"
          >
            VOL
          </label>
          <input
            id="focus-audio-vol"
            type="range"
            min="0.05"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => onChangeVolume(Number(e.target.value))}
            className="w-full accent-[#1801C5] cursor-pointer"
          />
          <span className="font-mono text-[10px] font-bold tabular-nums text-light-on-surface-variant w-8 text-right">
            {Math.round(volume * 100)}%
          </span>
        </div>
      </div>
    </aside>
  );
}
