// Compares a learner's recording with the reference recitation of the same word, entirely on the device.
// Method: both clips are reduced to MFCC feature sequences (per-clip mean/variance normalised, so voice colour and
// microphone matter less) and aligned with dynamic time warping. Vowel quality (fatha / kasra / damma) shows up in
// these features, which a plain speech-to-text transcript cannot see.

const SR = 16000;
const FRAME = 400;      // 25 ms
const HOP = 160;        // 10 ms
const NFFT = 512;
const NMEL = 26;
const NCEP = 13;

function hamming(n) { const w = new Float32Array(n); for (let i = 0; i < n; i++) w[i] = 0.54 - 0.46 * Math.cos(2 * Math.PI * i / (n - 1)); return w; }
const WINDOW = hamming(FRAME);

function fftPower(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2;
        const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}

const hz2mel = f => 2595 * Math.log10(1 + f / 700);
const mel2hz = m => 700 * (Math.pow(10, m / 2595) - 1);
const FILTERS = (() => {
  const lo = hz2mel(80), hi = hz2mel(SR / 2 - 200);
  const pts = Array.from({ length: NMEL + 2 }, (_, i) => mel2hz(lo + (hi - lo) * i / (NMEL + 1)));
  const bins = pts.map(f => Math.floor((NFFT + 1) * f / SR));
  return Array.from({ length: NMEL }, (_, m) => {
    const f = new Float32Array(NFFT / 2 + 1);
    for (let k = bins[m]; k < bins[m + 1]; k++) f[k] = (k - bins[m]) / Math.max(1, bins[m + 1] - bins[m]);
    for (let k = bins[m + 1]; k < bins[m + 2]; k++) f[k] = (bins[m + 2] - k) / Math.max(1, bins[m + 2] - bins[m + 1]);
    return f;
  });
})();
const DCT = Array.from({ length: NCEP }, (_, c) => Float32Array.from({ length: NMEL }, (_, m) => Math.cos(Math.PI * c * (m + 0.5) / NMEL)));

// Removes leading/trailing silence and scales to a common level.
export function trimAndNormalize(x) {
  let peak = 0;
  for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]));
  if (peak < 1e-4) return new Float32Array(0);
  const frames = [];
  for (let i = 0; i + HOP <= x.length; i += HOP) {
    let e = 0; for (let j = 0; j < HOP; j++) e += x[i + j] * x[i + j];
    frames.push(Math.sqrt(e / HOP));
  }
  const maxRms = Math.max(...frames);
  const thr = maxRms * 0.08;
  let a = frames.findIndex(v => v > thr), b = frames.length - 1;
  while (b > 0 && frames[b] <= thr) b--;
  if (a < 0 || b <= a) return new Float32Array(0);
  a = Math.max(0, a - 3); b = Math.min(frames.length - 1, b + 3);
  const out = x.slice(a * HOP, (b + 1) * HOP + (FRAME - HOP));
  for (let i = 0; i < out.length; i++) out[i] /= peak;
  return out;
}

export function mfcc(samples) {
  const feats = [];
  const re = new Float32Array(NFFT), im = new Float32Array(NFFT);
  for (let s = 0; s + FRAME <= samples.length; s += HOP) {
    re.fill(0); im.fill(0);
    for (let i = 0; i < FRAME; i++) {
      const prev = i ? samples[s + i - 1] : 0;
      re[i] = (samples[s + i] - 0.97 * prev) * WINDOW[i];
    }
    fftPower(re, im);
    const logMel = FILTERS.map(f => {
      let sum = 0; for (let k = 0; k < f.length; k++) if (f[k]) sum += f[k] * (re[k] * re[k] + im[k] * im[k]);
      return Math.log(sum + 1e-8);
    });
    feats.push(DCT.map(row => { let v = 0; for (let m = 0; m < NMEL; m++) v += row[m] * logMel[m]; return v; }).slice(1));
  }
  if (!feats.length) return feats;
  const d = feats[0].length;
  for (let c = 0; c < d; c++) {
    let mean = 0; for (const f of feats) mean += f[c]; mean /= feats.length;
    let v = 0; for (const f of feats) v += (f[c] - mean) ** 2; v = Math.sqrt(v / feats.length) || 1;
    for (const f of feats) f[c] = (f[c] - mean) / v;
  }
  return feats;
}

function dtw(a, b) {
  const n = a.length, m = b.length;
  if (!n || !m) return Infinity;
  const band = Math.max(Math.abs(n - m) + 10, Math.ceil(Math.max(n, m) * 0.35));
  const INF = 1e12;
  let prev = new Float64Array(m + 1).fill(INF), cur = new Float64Array(m + 1);
  prev[0] = 0;
  for (let i = 1; i <= n; i++) {
    cur.fill(INF);
    const center = Math.round(i * m / n);
    const lo = Math.max(1, center - band), hi = Math.min(m, center + band);
    for (let j = lo; j <= hi; j++) {
      let d = 0; const x = a[i - 1], y = b[j - 1];
      for (let c = 0; c < x.length; c++) { const t = x[c] - y[c]; d += t * t; }
      d = Math.sqrt(d);
      cur[j] = d + Math.min(prev[j], prev[j - 1], cur[j - 1]);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[m] / (n + m);
}

// Lower is closer. Returns {distance, ratio} or null when a clip has no speech.
export function distance(userSamples, refSamples) {
  const u = trimAndNormalize(userSamples), r = trimAndNormalize(refSamples);
  if (u.length < SR * 0.12 || r.length < SR * 0.12) return null;
  const fu = mfcc(u), fr = mfcc(r);
  return { distance: dtw(fu, fr), ratio: u.length / r.length };
}

// Distance at or under this counts as the same pronunciation. Tuned on synthetic voices; see compare() output.
export const PASS_DISTANCE = 1.0;

export function verdict(res) {
  if (!res) return { ok: false, score: 0, reason: 'silence' };
  const score = Math.max(0, Math.min(100, Math.round(100 * (1 - (res.distance - 0.4) / 1.2))));
  const lengthOk = res.ratio > 0.4 && res.ratio < 2.6;
  return { ok: lengthOk && res.distance <= PASS_DISTANCE, score, distance: res.distance, reason: lengthOk ? '' : 'length' };
}

// Browser helpers -------------------------------------------------------------------------------------------
export async function decodeTo16k(arrayBuffer) {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  try {
    const buf = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const length = Math.ceil(buf.duration * SR);
    const off = new OfflineAudioContext(1, length, SR);
    const src = off.createBufferSource();
    src.buffer = buf; src.connect(off.destination); src.start();
    return (await off.startRendering()).getChannelData(0);
  } finally { try { ctx.close(); } catch {} }
}

export function concatWithGap(parts) {
  const gap = Math.round(SR * 0.12);
  const total = parts.reduce((s, p) => s + p.length, 0) + gap * Math.max(0, parts.length - 1);
  const out = new Float32Array(total);
  let pos = 0;
  parts.forEach((p, i) => { out.set(p, pos); pos += p.length + (i < parts.length - 1 ? gap : 0); });
  return out;
}
