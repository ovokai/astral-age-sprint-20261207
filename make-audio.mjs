// make-audio.mjs — writes audio.wav: 40.5 s of ORIGINAL synth-pad music.
//
// Everything here is synthesised from scratch with plain oscillators:
// a slow four-chord pad (Cmaj9 -> Am9 -> Fmaj9 -> G6, one chord per
// 10.125 s), a soft high bell arpeggio, and a gentle filtered-noise
// shimmer. No samples, no borrowed audio, no external files.
// Output: 44.1 kHz, 16-bit, stereo PCM WAV, written next to this script.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "audio.wav");

const SR = 44100; // sample rate
const DURATION = 40.5; // seconds, matches the 8-shot video (8 x 5.5 - 7 x 0.5)
const N = Math.floor(SR * DURATION);

// Note frequencies (Hz), equal temperament, A4 = 440.
const F = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0,
  A3: 220.0, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63,
  F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25,
  D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51,
};

// One chord per quarter of the piece. Each chord is a list of pad tones
// (root position, warm low register) plus the bell notes it may draw on.
const CHORDS = [
  { start: 0.0, pad: [F.C3, F.E3, F.G3, F.B3, F.D4], bells: [F.E5, F.G5, F.B5, F.D6, F.C6] },
  { start: 10.125, pad: [F.A3, F.C4, F.E4, F.G4, F.B4], bells: [F.A5, F.C6, F.E6, F.G5, F.B5] },
  { start: 20.25, pad: [F.F3, F.A3, F.C4, F.E4, F.G4], bells: [F.F4 + F.A5, F.C6, F.E6, F.A5, F.G5] },
  { start: 30.375, pad: [F.G3, F.B3, F.D4, F.E4, F.A4], bells: [F.G5, F.B5, F.D6, F.E6, F.A5] },
];
const CHORD_LEN = 10.125;

// Deterministic pseudo-random source (LCG) so the shimmer is identical
// on every run — the same script always writes the same WAV.
let seed = 123456789;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296 - 0.5;
}

// Smoothstep helper for slow fades.
function smoothstep(x) {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
}

// Pad envelope for a chord: 2.5 s attack, full body, 2.5 s release that
// overlaps the next chord's attack, so the harmony glides, never cuts.
function padGain(t, chord) {
  const local = t - chord.start;
  if (local < 0 || local > CHORD_LEN + 2.5) return 0;
  const attack = smoothstep(local / 2.5);
  const release = 1 - smoothstep((local - CHORD_LEN) / 2.5);
  return attack * release;
}

// Bell arpeggio: one soft bell every 1.35 s, cycling the chord's bell
// notes, each bell a sine with a fast attack and a ~2.8 s exponential
// decay, plus a faint octave shimmer.
function bellSample(t) {
  let s = 0;
  const step = 1.35;
  const first = Math.max(0, Math.floor(t / step) - 3);
  const last = Math.floor(t / step);
  for (let k = first; k <= last; k++) {
    const onset = k * step + 0.35;
    const dt = t - onset;
    if (dt < 0 || dt > 3.0) continue;
    const chord = CHORDS[Math.min(3, Math.floor(onset / CHORD_LEN))];
    const freq = chord.bells[k % chord.bells.length];
    const env = Math.exp(-dt * 1.6);
    s += 0.16 * env * Math.sin(2 * Math.PI * freq * dt);
    s += 0.05 * env * Math.sin(2 * Math.PI * freq * 2 * dt);
  }
  return s;
}

// Master fade in/out so the track starts and ends in silence.
function masterGain(t) {
  return smoothstep(t / 1.5) * (1 - smoothstep((t - (DURATION - 2.5)) / 2.5));
}

// One-pole low-pass state for the noise shimmer.
let lpL = 0;
let lpR = 0;

const pcm = new Int16Array(N * 2);
for (let i = 0; i < N; i++) {
  const t = i / SR;
  let left = 0;
  let right = 0;

  // Pad: each tone is a sine plus a quiet triangle-ish third harmonic.
  // Left and right channels get a slow, opposite detune shimmer.
  for (const chord of CHORDS) {
    const g = padGain(t, chord);
    if (g === 0) continue;
    for (const freq of chord.pad) {
      const wobble = 0.0015 * Math.sin(2 * Math.PI * 0.07 * t + freq);
      left += (0.055 * g * Math.sin(2 * Math.PI * freq * (1 + wobble) * t)) / chord.pad.length;
      right += (0.055 * g * Math.sin(2 * Math.PI * freq * (1 - wobble) * t)) / chord.pad.length;
      left += (0.018 * g * Math.sin(2 * Math.PI * freq * 3 * t)) / chord.pad.length;
      right += (0.018 * g * Math.sin(2 * Math.PI * freq * 3 * t + 0.4)) / chord.pad.length;
    }
  }

  // Bells, slightly brighter on the right.
  const bell = bellSample(t);
  left += bell * 0.85;
  right += bell * 1.0;

  // Filtered-noise shimmer: white noise through a slow one-pole
  // low-pass whose cutoff breathes with a 0.05 Hz LFO. Very quiet.
  const cutoff = 0.02 + 0.012 * Math.sin(2 * Math.PI * 0.05 * t);
  lpL += cutoff * (rand() - lpL);
  lpR += cutoff * (rand() - lpR);
  left += 0.045 * lpL;
  right += 0.045 * lpR;

  const m = masterGain(t);
  const l = Math.max(-1, Math.min(1, left * m));
  const r = Math.max(-1, Math.min(1, right * m));
  pcm[i * 2] = Math.round(l * 32767);
  pcm[i * 2 + 1] = Math.round(r * 32767);
}

// Minimal WAV writer: 44-byte RIFF header + interleaved 16-bit PCM.
const dataBytes = pcm.length * 2;
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + dataBytes, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16); // PCM chunk size
header.writeUInt16LE(1, 20); // PCM format
header.writeUInt16LE(2, 22); // stereo
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 4, 28); // byte rate
header.writeUInt16LE(4, 32); // block align
header.writeUInt16LE(16, 34); // bits per sample
header.write("data", 36);
header.writeUInt32LE(dataBytes, 40);

writeFileSync(OUT, Buffer.concat([header, Buffer.from(pcm.buffer)]));
console.log(`wrote ${OUT} (${DURATION}s, ${SR} Hz stereo 16-bit, ${dataBytes} bytes of PCM)`);
