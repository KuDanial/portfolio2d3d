// Every sound is synthesized here, so the site ships no audio files.
// Browsers only allow audio after a click, tap, or key press. Until then each call is a no-op.

const MUTE_KEY = "danny-portfolio-muted";
const listeners = new Set<() => void>();
const lastPlayed = new Map<string, number>();

type Engine = { context: AudioContext; output: GainNode; noise: AudioBuffer; wind: GainNode; windFilter: BiquadFilterNode };
let engine: Engine | null = null;
let muted: boolean | undefined;

export function isMuted() {
  if (muted === undefined) {
    try {
      muted = localStorage.getItem(MUTE_KEY) === "1";
    } catch {
      muted = false;
    }
  }
  return muted;
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function setMuted(next: boolean) {
  muted = next;
  try {
    localStorage.setItem(MUTE_KEY, next ? "1" : "0");
  } catch {
    // The choice still holds for this visit.
  }
  if (next) void engine?.context.suspend();
  else unlock();
  listeners.forEach((listener) => listener());
}

export function pauseAudio() {
  void engine?.context.suspend();
}

// Call from a user gesture.
export function unlock() {
  if (isMuted() || typeof AudioContext === "undefined") return;
  engine ??= createEngine();
  if (engine.context.state !== "running") void engine.context.resume();
}

function createEngine(): Engine {
  const context = new AudioContext();
  const output = context.createGain();
  output.gain.value = 0.55;
  output.connect(context.createDynamicsCompressor()).connect(context.destination);

  const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;

  const source = context.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  const windFilter = context.createBiquadFilter();
  windFilter.type = "bandpass";
  windFilter.frequency.value = 320;
  windFilter.Q.value = 0.7;
  const wind = context.createGain();
  wind.gain.value = 0;
  source.connect(windFilter).connect(wind).connect(output);
  source.start();
  return { context, output, noise, wind, windFilter };
}

function tone(from: number, to: number, length: number, volume: number, type: OscillatorType = "sine", delay = 0) {
  if (!engine) return;
  const { context, output } = engine;
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(gain).connect(output);
  oscillator.start(start);
  oscillator.stop(start + length + 0.02);
}

function hiss(from: number, to: number, length: number, volume: number, attack = 0.4, delay = 0) {
  if (!engine) return;
  const { context, output, noise } = engine;
  const start = context.currentTime + delay;
  const source = context.createBufferSource();
  source.buffer = noise;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + length);
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + length * attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(filter).connect(gain).connect(output);
  source.start(start, Math.random());
  source.stop(start + length + 0.02);
}

const sounds = {
  leave: () => { tone(760, 250, 0.7, 0.07); hiss(420, 1700, 0.7, 0.4); },
  flip: () => hiss(500, 2400, 0.55, 0.42, 0.55),
  thud: () => { tone(130, 42, 0.5, 0.95); hiss(900, 260, 0.28, 0.5, 0.04); },
  land: () => { tone(150, 40, 0.6, 1); hiss(1600, 320, 0.4, 0.75, 0.03); tone(420, 170, 0.1, 0.12, "sine", 0.1); tone(560, 220, 0.09, 0.1, "sine", 0.19); },
  tap: () => tone(520, 820, 0.07, 0.16),
  paper: () => hiss(2600, 4200, 0.13, 0.11, 0.25),
  open: () => { hiss(900, 3000, 0.3, 0.22); tone(360, 620, 0.16, 0.1); },
  close: () => { hiss(2800, 800, 0.24, 0.18); tone(560, 320, 0.14, 0.08); },
  yoyo: () => { hiss(700, 3200, 0.28, 0.16, 0.7); tone(240, 720, 0.24, 0.08, "triangle"); },
  jump: () => tone(300, 640, 0.13, 0.14, "square"),
  crash: () => { tone(220, 60, 0.3, 0.2, "sawtooth"); hiss(1200, 260, 0.25, 0.3, 0.05); },
};

export function play(name: keyof typeof sounds) {
  if (!ready(name, 70)) return;
  sounds[name]();
}

// One note per letter, on a scale where any order sounds fine.
const scale = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
export function playNote(index: number) {
  if (!ready(`note-${index}`, 220)) return;
  const pitch = scale[index % scale.length];
  tone(pitch, pitch, 0.5, 0.13, "triangle");
  tone(pitch * 2, pitch * 2, 0.3, 0.035);
}

function ready(key: string, interval: number) {
  if (isMuted() || engine?.context.state !== "running") return false;
  const now = performance.now();
  if (now - (lastPlayed.get(key) ?? -Infinity) < interval) return false;
  lastPlayed.set(key, now);
  return true;
}

// Level runs from 0 (still air) to 1 (full speed).
export function setWind(level: number) {
  if (!engine) return;
  const { context, wind, windFilter } = engine;
  wind.gain.setTargetAtTime(level * level * 0.5, context.currentTime, 0.12);
  windFilter.frequency.setTargetAtTime(280 + level * 900, context.currentTime, 0.12);
}
