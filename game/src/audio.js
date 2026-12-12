// Procedural WebAudio sound effects — no audio files, everything synthesized.
// Pitch is randomized ±10% per play so repeats never sound mechanical.
let ctx = null;
let muted = false;
let comboStep = 0;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
const jitter = () => 0.9 + Math.random() * 0.2;

function tone(freq, dur, { type = "sine", gain = 0.16, slideTo = null, delay = 0 } = {}) {
  const ac = ensureCtx(); if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq * jitter(), t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo * jitter()), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}
function noise(dur, { gain = 0.14, freq = 1200, delay = 0 } = {}) {
  const ac = ensureCtx(); if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = "bandpass";
  filter.frequency.value = freq * jitter(); filter.Q.value = 0.8;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click: () => tone(660, 0.07, { type: "triangle", gain: 0.08 }),
  card: () => { noise(0.12, { freq: 2400, gain: 0.07 }); tone(440, 0.09, { type: "triangle", gain: 0.06 }); },
  draw: () => noise(0.09, { freq: 3200, gain: 0.045 }),
  hit: () => { // pitch climbs a step with each hit in a combo
    comboStep = Math.min(comboStep + 1, 10);
    tone(180 + comboStep * 22, 0.16, { type: "square", gain: 0.1, slideTo: 70 });
    noise(0.14, { freq: 900, gain: 0.13 });
  },
  bigHit: () => { tone(120, 0.34, { type: "sawtooth", gain: 0.16, slideTo: 42 }); noise(0.3, { freq: 520, gain: 0.18 }); },
  block: () => { tone(320, 0.14, { type: "triangle", gain: 0.12 }); noise(0.08, { freq: 4200, gain: 0.05 }); },
  poison: () => tone(520, 0.3, { type: "sine", gain: 0.09, slideTo: 180 }),
  heal: () => { tone(523, 0.22, { gain: 0.1 }); tone(784, 0.3, { gain: 0.1, delay: 0.09 }); },
  gold: () => { tone(1318, 0.1, { type: "triangle", gain: 0.09 }); tone(1760, 0.16, { type: "triangle", gain: 0.09, delay: 0.06 }); },
  burst: () => { noise(0.55, { freq: 700, gain: 0.24 }); tone(90, 0.55, { type: "sawtooth", gain: 0.2, slideTo: 36 }); },
  power: () => { tone(392, 0.25, { gain: 0.1 }); tone(587, 0.25, { gain: 0.1, delay: 0.08 }); tone(880, 0.4, { gain: 0.1, delay: 0.16 }); },
  death: () => tone(300, 0.6, { type: "triangle", gain: 0.13, slideTo: 55 }),
  hurt: () => { tone(220, 0.2, { type: "sawtooth", gain: 0.12, slideTo: 110 }); noise(0.16, { freq: 700, gain: 0.1 }); },
  victory: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.42, { type: "triangle", gain: 0.13, delay: i * 0.13 })),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, { type: "triangle", gain: 0.12, delay: i * 0.17 })),
  endTurn: () => tone(392, 0.14, { type: "triangle", gain: 0.09, slideTo: 294 }),
  resetCombo: () => { comboStep = 0; },
};
