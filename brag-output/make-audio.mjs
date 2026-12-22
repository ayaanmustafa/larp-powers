import fs from "fs";
import path from "path";

const SR = 22050;
const root = "C:/Users/DELL/larpathon/larp-powers/brag-output/composition/assets";
fs.mkdirSync(path.join(root, "music"), { recursive: true });
fs.mkdirSync(path.join(root, "sfx"), { recursive: true });

function wav(samples, file) {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
  fs.writeFileSync(file, buf);
}

function tone(freq, dur, type, vol) {
  const n = Math.floor(SR * dur);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const ph = (t * freq) % 1;
    let v;
    if (type === "square") v = ph < 0.5 ? 1 : -1;
    else if (type === "triangle") v = 4 * Math.abs(ph - 0.5) - 1;
    else v = 2 * ph - 1;
    const env = Math.pow(1 - i / n, 1.8);
    out[i] = v * vol * env;
  }
  return out;
}

function add(dst, src, offsetSec) {
  const off = Math.floor(offsetSec * SR);
  for (let i = 0; i < src.length && off + i < dst.length; i++) dst[off + i] += src[i];
}

// --- game theme: same note arrays as app.js, 280ms per step, 25s ---
const BASS = [110, 110, 146.83, 110, 130.81, 130.81, 98, 110];
const LEAD = [440, 523.25, 659.25, 523.25, 587.33, 493.88, 440, 392];
const dur = 25;
const music = new Float32Array(SR * dur);
const step = 0.28;
for (let s = 0; s * step < dur; s++) {
  const at = s * step;
  if (s % 4 === 0) add(music, tone(BASS[Math.floor(s / 4) % 8], 0.34, "triangle", 0.16), at);
  add(music, tone(LEAD[s % 8], 0.1, "square", 0.05), at);
}
wav(music, path.join(root, "music", "game-theme.wav"));

// --- sfx, matching the app's WebAudio presets ---
wav(tone(120, 0.16, "sawtooth", 0.5), path.join(root, "sfx", "hit.wav"));
wav(tone(440, 0.1, "triangle", 0.45), path.join(root, "sfx", "gain.wav"));
wav(tone(80, 0.22, "square", 0.5), path.join(root, "sfx", "fail.wav"));
wav(tone(523, 0.3, "square", 0.4), path.join(root, "sfx", "bell.wav"));
wav(tone(240, 0.05, "square", 0.35), path.join(root, "sfx", "key.wav"));
wav(tone(90, 0.12, "triangle", 0.6), path.join(root, "sfx", "stamp.wav"));
wav(tone(700, 0.06, "square", 0.35), path.join(root, "sfx", "card.wav"));
wav(tone(330, 0.12, "triangle", 0.35), path.join(root, "sfx", "boost.wav"));

console.log("wrote music + sfx to", root);
