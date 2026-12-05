// Offline Web Audio API ambient study soundscape synthesizer

let ctx = null;
let masterGain = null;
let activeNodes = [];

function ensureContext() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.25;
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function stopSoundscape() {
  for (const node of activeNodes) {
    try {
      if (typeof node.stop === "function") node.stop();
      if (typeof node.disconnect === "function") node.disconnect();
    } catch {
      // Ignore already-stopped nodes
    }
  }
  activeNodes = [];
}

export function setSoundVolume(vol) {
  if (!masterGain || !ctx) return;
  const clamped = Math.min(1, Math.max(0, Number(vol) || 0));
  masterGain.gain.setTargetAtTime(clamped * 0.45, ctx.currentTime, 0.05);
}

function createNoiseBuffer(audioCtx, type) {
  const length = audioCtx.sampleRate * 2;
  const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  if (type === "brown") {
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.2;
    }
  } else {
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12;
    }
  }
  return buffer;
}

export function startSoundscape(mode, volume = 0.55) {
  stopSoundscape();
  if (!mode || mode === "off") return false;

  const audioCtx = ensureContext();
  if (!audioCtx) return false;
  setSoundVolume(volume);

  if (mode === "brown" || mode === "rain") {
    const src = audioCtx.createBufferSource();
    src.buffer = createNoiseBuffer(audioCtx, mode === "brown" ? "brown" : "pink");
    src.loop = true;

    const filter = audioCtx.createBiquadFilter();
    if (mode === "brown") {
      filter.type = "lowpass";
      filter.frequency.value = 340;
    } else {
      filter.type = "bandpass";
      filter.frequency.value = 1150;
      filter.Q.value = 0.65;
    }

    src.connect(filter);
    filter.connect(masterGain);
    src.start();
    activeNodes.push(src, filter);
    return true;
  }

  if (mode === "synth") {
    // Warm Dmaj9 ambient study pad
    const freqs = [146.83, 220.0, 277.18, 329.63];
    const padFilter = audioCtx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 620;

    const padGain = audioCtx.createGain();
    padGain.gain.value = 0.16;

    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    lfo.frequency.value = 0.16;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(padFilter.frequency);
    lfo.start();
    activeNodes.push(lfo, lfoGain);

    for (const f of freqs) {
      const osc = audioCtx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = f;
      osc.connect(padFilter);
      osc.start();
      activeNodes.push(osc);
    }

    padFilter.connect(padGain);
    padGain.connect(masterGain);
    activeNodes.push(padFilter, padGain);
    return true;
  }

  return false;
}
