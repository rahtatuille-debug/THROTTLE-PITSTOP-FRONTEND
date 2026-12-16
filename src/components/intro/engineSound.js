// Engine sound for the rev-to-enter intro, made with the Web Audio API.
//
// The sound is a half-second loop cut from a Honda CBR1000RR exhaust
// recording the shop has permission to use (public/sounds/engine-loop.wav,
// pitch-flattened and crossfaded so it loops without a seam). It plays on an
// AudioBufferSourceNode whose playbackRate, filter and GainNode follow the
// rpm. If the file can't be fetched or decoded, a synthesised loop of engine
// firing pulses is used instead, so the intro is never silent by accident.

const STORAGE_KEY = "throttle-sound";
const IDLE_RPM = 1100;
const MAX_RPM = 12000;
const SAMPLE_URL = "/sounds/engine-loop.wav";
// The loop's firing frequency is 72 Hz; an inline four fires twice a
// revolution, so it was recorded at 72 * 30 = 2,160 rpm.
const SAMPLE_RPM = 2160;

let sampleBytes = null;

// Fetch the recording ahead of the first press (no audio context needed), so
// decoding it then is near-instant.
export function preloadEngineSound() {
  if (!sampleBytes) {
    sampleBytes = fetch(SAMPLE_URL)
      .then((response) => (response.ok ? response.arrayBuffer() : null))
      .catch(() => null);
  }
  return sampleBytes;
}

function decode(ctx, bytes) {
  return new Promise((resolve, reject) => {
    // Callback form as well, for older Safari.
    const result = ctx.decodeAudioData(bytes.slice(0), resolve, reject);
    if (result && typeof result.catch === "function") result.catch(reject);
  });
}

// Shared with any later feature that makes sound (e.g. Night-ride mode).
export function isSoundMuted() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "off";
  } catch {
    return false;
  }
}

export function setSoundMuted(muted) {
  try {
    localStorage.setItem(STORAGE_KEY, muted ? "off" : "on");
  } catch {}
}

// Small seeded random generator so the loop sounds the same every visit.
function seeded(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildEngineLoop(ctx) {
  const rate = ctx.sampleRate;
  const period = Math.round(rate / 28); // ~28 firing pulses a second at idle
  const pulses = 28;
  const length = period * pulses;
  const base = rate / period; // exact, so whole cycles fit the loop
  const buffer = ctx.createBuffer(1, length, rate);
  const data = buffer.getChannelData(0);
  const random = seeded(7);
  const tail = Math.round(period * 2.5);

  // Each firing pulse: a decaying low "thump" plus a short burst of noise.
  // Tails wrap around the end of the buffer, so the loop has no seam.
  for (let p = 0; p < pulses; p += 1) {
    const start = p * period + Math.round((random() - 0.5) * period * 0.08);
    const amp = 0.7 + random() * 0.45;
    const pitch = base * (2.8 + random() * 0.4);
    for (let n = 0; n < tail; n += 1) {
      const t = n / rate;
      const body = Math.sin(2 * Math.PI * pitch * t) * Math.exp(-t * 46);
      const crack = (random() * 2 - 1) * Math.exp(-t * 230);
      const i = (((start + n) % length) + length) % length;
      data[i] += amp * (0.85 * body + 0.5 * crack);
    }
  }

  // A steady rumble underneath, in whole cycles of the loop.
  for (let n = 0; n < length; n += 1) {
    const t = n / rate;
    data[n] += 0.24 * Math.sin(2 * Math.PI * base * t) + 0.12 * Math.sin(2 * Math.PI * base * 2 * t + 1.3);
  }

  // Soften the noise with a circular one-pole low-pass, then normalise.
  let y = 0;
  for (let pass = 0; pass < 2; pass += 1) {
    for (let n = 0; n < length; n += 1) {
      y += 0.35 * (data[n] - y);
      if (pass === 1) data[n] = y;
    }
  }
  let peak = 0;
  for (let n = 0; n < length; n += 1) peak = Math.max(peak, Math.abs(data[n]));
  for (let n = 0; n < length; n += 1) data[n] = (data[n] / peak) * 0.9;
  return buffer;
}

function softClip(amount) {
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i += 1) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.tanh(amount * x) / Math.tanh(amount);
  }
  return curve;
}

/**
 * Starts the engine idling. Call it from inside a press or key handler, since
 * browsers only allow sound after the visitor interacts. Returns null when
 * Web Audio isn't available, so callers can carry on silently.
 */
export function createEngineSound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  let ctx;
  try {
    ctx = new AudioContextClass();
  } catch {
    return null;
  }

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 2500;
  filter.Q.value = 0.7;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  filter.connect(gain);
  gain.connect(ctx.destination);

  const last = { rpm: 0, rate: 0, cutoff: 0, level: 0 };
  let ended = false;
  let source = null;
  let recorded = false;

  function startLoop(buffer, isRecording) {
    if (ended || source) return;
    recorded = isRecording;
    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    if (isRecording) {
      source.connect(filter);
    } else {
      // The synthesised loop needs some grit to sound like an engine.
      const shaper = ctx.createWaveShaper();
      shaper.curve = softClip(2.2);
      shaper.oversample = "2x";
      source.connect(shaper);
      shaper.connect(filter);
    }
    source.playbackRate.value = rateFor(last.rpm || IDLE_RPM);
    source.start();
  }

  Promise.resolve(preloadEngineSound())
    .then((bytes) => (bytes ? decode(ctx, bytes) : null))
    .then((buffer) => startLoop(buffer || buildEngineLoop(ctx), Boolean(buffer)))
    .catch(() => startLoop(buildEngineLoop(ctx), false));

  function rateFor(rpm) {
    if (recorded) return Math.min(6, Math.max(0.45, rpm / SAMPLE_RPM));
    return Math.pow(Math.max(rpm, 500) / IDLE_RPM, 0.8);
  }


  const close = () => {
    if (ctx.state !== "closed") ctx.close().catch(() => {});
  };
  const glide = (param, value, time) => param.setTargetAtTime(value, ctx.currentTime, time);

  function fadeOut(seconds = 0.3) {
    if (ended) return;
    ended = true;
    const t = ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(last.level, t);
    gain.gain.linearRampToValueAtTime(0, t + seconds);
    window.setTimeout(close, seconds * 1000 + 150);
  }

  return {
    resume() {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
    },
    suspend() {
      if (ctx.state === "running") ctx.suspend().catch(() => {});
    },
    // rpm in revolutions per minute; load is true while the throttle is held.
    update(rpm, load) {
      if (ended) return;
      last.rpm = rpm;
      const rate = rateFor(rpm);
      const cutoff = recorded ? 2400 + rpm * 0.9 : 800 + rpm * 0.42;
      const level = 0.2 + 0.3 * Math.min(1, rpm / MAX_RPM) + (load ? 0.08 : 0);
      if (source && Math.abs(rate - last.rate) > 0.01) {
        glide(source.playbackRate, rate, 0.03);
        last.rate = rate;
      }
      if (Math.abs(cutoff - last.cutoff) > 20) {
        glide(filter.frequency, cutoff, 0.05);
        last.cutoff = cutoff;
      }
      if (Math.abs(level - last.level) > 0.005) {
        glide(gain.gain, level, 0.06);
        last.level = level;
      }
    },
    // Rev-limiter "bang-bang": two fuel cuts, then the engine dies away.
    limiter() {
      if (ended) return;
      ended = true;
      const t = ctx.currentTime;
      const level = Math.max(last.level, 0.45);
      const g = gain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(level, t);
      [0.06, 0.18].forEach((at) => {
        g.setValueAtTime(level * 0.1, t + at);
        g.setValueAtTime(level, t + at + 0.05);
      });
      g.setTargetAtTime(0, t + 0.42, 0.14);
      window.setTimeout(close, 1600);
    },
    fadeOut,
    stop() {
      fadeOut(0.15);
    },
  };
}
