import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SAMPLE_RATE = 44100;
const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "christmas", "audio");
mkdirSync(outDir, { recursive: true });

function writeWav(filename, samples) {
  const dataSize = samples.length * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < samples.length; i += 1) {
    const clipped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clipped * 32767), 44 + i * 2);
  }

  writeFileSync(join(outDir, filename), buffer);
}

function env(t, attack, release, duration) {
  if (t < 0 || t > duration) return 0;
  if (t < attack) return t / attack;
  const remaining = duration - t;
  if (remaining < release) return remaining / release;
  return 1;
}

function noise() {
  return Math.random() * 2 - 1;
}

function makeBuffer(duration) {
  return new Float32Array(Math.floor(SAMPLE_RATE * duration));
}

function rattle(duration, seed, intensity) {
  const samples = makeBuffer(duration);
  let brown = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const t = i / SAMPLE_RATE;
    brown = (brown + (Math.random() * 2 - 1) * 0.04) * 0.98;
    const shake = Math.sin(2 * Math.PI * (9 + seed) * t) * 0.5 + 0.5;
    const grain = noise() * 0.22 * shake;
    const thump = Math.sin(2 * Math.PI * (140 + seed * 8) * t) * Math.exp(-t * 9) * 0.18;
    samples[i] = (brown * 0.7 + grain + thump) * env(t, 0.01, 0.12, duration) * intensity;
  }
  return samples;
}

function rustle(duration, brightness) {
  const samples = makeBuffer(duration);
  let last = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const t = i / SAMPLE_RATE;
    const n = noise();
    last = last * 0.6 + n * 0.4;
    const silk = last * brightness + n * 0.15;
    const flutter = 0.55 + 0.45 * Math.sin(2 * Math.PI * 18 * t);
    samples[i] = silk * flutter * env(t, 0.02, 0.18, duration) * 0.45;
  }
  return samples;
}

function lidLift() {
  const duration = 1.15;
  const samples = makeBuffer(duration);
  for (let i = 0; i < samples.length; i += 1) {
    const t = i / SAMPLE_RATE;
    const scrape = noise() * Math.exp(-t * 3.2) * 0.18;
    const wood = Math.sin(2 * Math.PI * 92 * t) * Math.exp(-t * 7) * 0.28;
    const air = Math.sin(2 * Math.PI * (220 + t * 80) * t) * Math.exp(-t * 4) * 0.06;
    samples[i] = (scrape + wood + air) * env(t, 0.008, 0.2, duration);
  }
  return samples;
}

function sparkle() {
  const duration = 1.4;
  const samples = makeBuffer(duration);
  const tones = [1318, 1760, 2093, 2637, 3136];
  for (let i = 0; i < samples.length; i += 1) {
    const t = i / SAMPLE_RATE;
    let value = 0;
    tones.forEach((freq, index) => {
      const start = index * 0.08;
      const local = t - start;
      if (local > 0) {
        value += Math.sin(2 * Math.PI * freq * local) * Math.exp(-local * 5.5) * 0.12;
      }
    });
    samples[i] = value * env(t, 0.01, 0.25, duration);
  }
  return samples;
}

function celebrate() {
  const duration = 1.8;
  const samples = makeBuffer(duration);
  const tones = [523.25, 659.25, 783.99, 1046.5];
  for (let i = 0; i < samples.length; i += 1) {
    const t = i / SAMPLE_RATE;
    let value = 0;
    tones.forEach((freq, index) => {
      const local = t - index * 0.09;
      if (local > 0) {
        value += Math.sin(2 * Math.PI * freq * local) * Math.exp(-local * 2.4) * 0.14;
      }
    });
    value += noise() * Math.exp(-t * 6) * 0.04;
    samples[i] = value * env(t, 0.01, 0.35, duration);
  }
  return samples;
}

writeWav("rattle-1.wav", rattle(0.42, 1.1, 0.9));
writeWav("rattle-2.wav", rattle(0.5, 2.4, 1));
writeWav("rattle-3.wav", rattle(0.36, 0.6, 0.8));
writeWav("bow.wav", rustle(0.7, 0.55));
writeWav("ribbon.wav", rustle(1.05, 0.7));
writeWav("lid.wav", lidLift());
writeWav("reveal.wav", sparkle());
writeWav("celebrate.wav", celebrate());

console.log("Wrote Christmas sound effects to", outDir);
