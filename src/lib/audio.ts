/**
 * Generative audio engine via Web Audio API.
 * BGM is non-repetitive: a slow ambient drone + an arpeggiator that picks
 * notes from a class-rooted pentatonic scale at randomized intervals.
 * No external audio assets.
 */
let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let bgmState: {
  pad: { osc: OscillatorNode[]; gain: GainNode; lfo: OscillatorNode } | null;
  arpTimer: number | null;
  rootHz: number;
  reverb: ConvolverNode | null;
  reverbGain: GainNode | null;
} | null = null;
let enabled = true;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.55;
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

/** Build a lightweight algorithmic reverb impulse for warmth. */
function makeReverb(c: AudioContext, seconds = 2.4, decay = 2.6): ConvolverNode {
  const sampleRate = c.sampleRate;
  const length = Math.floor(sampleRate * seconds);
  const impulse = c.createBuffer(2, length, sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  const conv = c.createConvolver();
  conv.buffer = impulse;
  return conv;
}

export function setAudioEnabled(on: boolean) {
  enabled = on;
  if (!on) stopBgm();
}

export function isAudioEnabled() {
  return enabled;
}

// ---------------- SFX ----------------
function envOsc(c: AudioContext, dest: AudioNode, freq: number, dur: number, type: OscillatorType, volume = 0.16, slideTo?: number) {
  const now = c.currentTime;
  const g = c.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(volume, now + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  g.connect(dest);
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, now);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  o.connect(g);
  o.start(now);
  o.stop(now + dur + 0.05);
}

/** Task complete shimmer — intensity 1..5 = bigger reward */
export function playShimmer(intensity = 2) {
  if (!enabled) return;
  const c = ac();
  if (!c || !masterGain) return;
  const dest = bgmState?.reverbGain ?? masterGain;
  const root = 392 + intensity * 30;
  // arpeggio up
  const notes = [root, root * 1.25, root * 1.5, root * 2];
  notes.forEach((f, i) => {
    setTimeout(() => envOsc(c, dest, f, 0.3 + intensity * 0.05, "triangle", 0.13, f * 1.4), i * 60);
  });
  // sparkle
  for (let i = 0; i < 3; i++) {
    setTimeout(() => envOsc(c, dest, 2200 + Math.random() * 1200, 0.15, "sine", 0.05), 200 + i * 70);
  }
}

export function playLevelUp() {
  if (!enabled) return;
  const c = ac();
  if (!c || !masterGain) return;
  const dest = bgmState?.reverbGain ?? masterGain;
  const notes = [261.6, 329.6, 392, 523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => {
    setTimeout(() => envOsc(c, dest, f, 0.55, "triangle", 0.18), i * 80);
  });
  // bass boom
  envOsc(c, dest, 110, 1.2, "sine", 0.22, 55);
}

export function playClick() {
  if (!enabled) return;
  const c = ac();
  if (!c || !masterGain) return;
  envOsc(c, masterGain, 1200, 0.06, "square", 0.08, 600);
}

export function playJournalChime() {
  if (!enabled) return;
  const c = ac();
  if (!c || !masterGain) return;
  const dest = bgmState?.reverbGain ?? masterGain;
  [523.25, 659.25, 783.99].forEach((f, i) => setTimeout(() => envOsc(c, dest, f, 0.7, "sine", 0.13), i * 90));
}

export function playPageFlip() {
  if (!enabled) return;
  const c = ac();
  if (!c || !masterGain) return;
  // noise burst
  const now = c.currentTime;
  const buffer = c.createBuffer(1, c.sampleRate * 0.25, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 2000;
  filter.Q.value = 0.8;
  const g = c.createGain();
  g.gain.value = 0.1;
  src.connect(filter).connect(g).connect(masterGain);
  src.start(now);
}

export function playRewardClaim() {
  if (!enabled) return;
  const c = ac();
  if (!c || !masterGain) return;
  const dest = bgmState?.reverbGain ?? masterGain;
  // coin shimmer + triumphant chord
  [659.25, 880, 1318.5].forEach((f, i) => setTimeout(() => envOsc(c, dest, f, 0.5, "triangle", 0.16), i * 50));
  // descending coin tinks
  for (let i = 0; i < 6; i++) {
    setTimeout(
      () => envOsc(c, dest, 1800 - i * 120 + Math.random() * 200, 0.1, "sine", 0.07),
      150 + i * 60,
    );
  }
}

export function playPurchase() {
  playRewardClaim();
}

export function playError() {
  if (!enabled) return;
  const c = ac();
  if (!c || !masterGain) return;
  envOsc(c, masterGain, 220, 0.25, "sawtooth", 0.12, 110);
}

// ---------------- BGM (generative) ----------------
const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19]; // intervals in semitones from root

function semitone(rootHz: number, semis: number) {
  return rootHz * Math.pow(2, semis / 12);
}

function scheduleArpNote() {
  if (!bgmState || !ctx || !masterGain) return;
  const c = ctx;
  const dest = bgmState.reverbGain ?? masterGain;
  const root = bgmState.rootHz * 2; // up an octave for arp
  // 70% chance to play, 30% rest — produces unpredictable phrasing
  if (Math.random() > 0.3) {
    const semis = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
    const f = semitone(root, semis);
    const dur = 0.6 + Math.random() * 0.9;
    const vol = 0.04 + Math.random() * 0.04;
    envOsc(c, dest, f, dur, Math.random() < 0.5 ? "triangle" : "sine", vol);
    // occasional harmony fifth
    if (Math.random() < 0.25) {
      envOsc(c, dest, semitone(f, 7), dur * 0.9, "sine", vol * 0.7);
    }
  }
  // unpredictable timing: 350..1400ms
  const wait = 350 + Math.random() * 1050;
  bgmState.arpTimer = window.setTimeout(scheduleArpNote, wait);
}

export function startBgm(rootHz: number) {
  if (!enabled) return;
  const c = ac();
  if (!c || !masterGain) return;
  stopBgm();

  // reverb send
  const reverb = makeReverb(c, 3.2, 2.8);
  const reverbGain = c.createGain();
  reverbGain.gain.value = 0.45;
  reverbGain.connect(reverb).connect(masterGain);

  // ambient pad (drone)
  const padGain = c.createGain();
  padGain.gain.value = 0;
  padGain.connect(masterGain);
  padGain.gain.linearRampToValueAtTime(0.05, c.currentTime + 2);

  const o1 = c.createOscillator();
  o1.type = "sine";
  o1.frequency.value = rootHz;
  const o2 = c.createOscillator();
  o2.type = "sine";
  o2.frequency.value = rootHz * 1.005; // detune
  const o3 = c.createOscillator();
  o3.type = "triangle";
  o3.frequency.value = rootHz * 1.5; // fifth
  const o3g = c.createGain();
  o3g.gain.value = 0.25;
  o3.connect(o3g).connect(padGain);
  o1.connect(padGain);
  o2.connect(padGain);
  // also feed reverb
  padGain.connect(reverb);

  // very slow LFO for swell
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(padGain.gain);

  o1.start();
  o2.start();
  o3.start();
  lfo.start();

  bgmState = {
    pad: { osc: [o1, o2, o3], gain: padGain, lfo },
    arpTimer: null,
    rootHz,
    reverb,
    reverbGain,
  };

  // start arp generator
  bgmState.arpTimer = window.setTimeout(scheduleArpNote, 800);
}

export function stopBgm() {
  if (!ctx || !bgmState) return;
  const c = ctx;
  if (bgmState.arpTimer) {
    clearTimeout(bgmState.arpTimer);
    bgmState.arpTimer = null;
  }
  if (bgmState.pad) {
    const { osc, gain, lfo } = bgmState.pad;
    const now = c.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.linearRampToValueAtTime(0, now + 0.6);
    setTimeout(() => {
      osc.forEach((o) => { try { o.stop(); o.disconnect(); } catch { /* ignore */ } });
      try { lfo.stop(); lfo.disconnect(); } catch { /* ignore */ }
      try { gain.disconnect(); } catch { /* ignore */ }
    }, 700);
  }
  if (bgmState.reverbGain) {
    try { bgmState.reverbGain.disconnect(); } catch { /* ignore */ }
  }
  bgmState = null;
}
