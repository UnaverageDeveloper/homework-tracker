// Gentle Web Audio chime and reduced-motion-safe celebration burst

export function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + i * 0.14 + 0.45
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.45);
    });
  } catch {
    // Audio blocked or unsupported
  }
}

let activeRaf = null;

export function triggerConfettiBurst(canvas) {
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (activeRaf) cancelAnimationFrame(activeRaf);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.display = "block";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const COLORS = ["#CEFF00", "#1801C5", "#45FFEF", "#F8286A", "#FF861C"];
  const pieces = Array.from({ length: 65 }, () => ({
    x: w * (0.25 + Math.random() * 0.5),
    y: h * 0.45,
    vx: (Math.random() - 0.5) * 10,
    vy: -(Math.random() * 10 + 4.5),
    rot: Math.random() * Math.PI * 2,
    rv: (Math.random() - 0.5) * 0.16,
    pw: Math.random() * 7 + 4,
    ph: Math.random() * 5 + 3,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    alpha: 1,
  }));

  function draw() {
    ctx.clearRect(0, 0, w, h);
    let alive = false;
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.34;
      p.vx *= 0.99;
      p.rot += p.rv;
      if (p.y > h * 0.72) p.alpha -= 0.03;
      if (p.alpha <= 0) continue;
      alive = true;

      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillRect(-p.pw / 2, -p.ph / 2, p.pw, p.ph);
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    if (alive) {
      activeRaf = requestAnimationFrame(draw);
    } else {
      activeRaf = null;
      ctx.clearRect(0, 0, w, h);
      canvas.style.display = "none";
    }
  }

  activeRaf = requestAnimationFrame(draw);
}
