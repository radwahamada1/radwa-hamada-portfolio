/**
 * Paper page-flip sound (approved style C · thumb riffle), generated live with Web Audio.
 * A turn of N sections riffles N pages; the last page lands with a soft slap when the curl lands.
 * Scrolling into a new section plays one short, quieter flip. Nothing plays until the visitor
 * has clicked or pressed a key (browser rule), when muted, or with reduced motion.
 */
type Opts = { cut: number; crack: number; slap: number; rate: number; lpf: [number, number]; gain: number };
const RIFFLE: Opts = { cut: 1, crack: 1, slap: 1, rate: 1.04, lpf: [5200, 7600], gain: 0.22 };
const KEY = 'paper-sound';

let ac: AudioContext | null = null;
let out: GainNode | null = null;
let lastSoft = 0;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const reduce = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

function readMuted(): boolean {
  try { const v = localStorage.getItem(KEY); if (v) return v === 'off'; } catch { /* storage blocked */ }
  return !!reduce?.matches;
}
let muted = typeof window !== 'undefined' ? readMuted() : true;

/* the audio context may only start after a gesture */
function unlock() {
  if (!ac) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return;
    ac = new C(); out = ac.createGain(); out.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
}
if (typeof window !== 'undefined') {
  for (const ev of ['pointerdown', 'keydown', 'touchstart']) window.addEventListener(ev, unlock, { passive: true, capture: true });
}

/* one paper flip: crackle as the sheet bends, a moving filtered swish, and a slap when it lands */
function flip(dur: number, soft: boolean, o: Opts): AudioBuffer {
  const c = ac!, sr = c.sampleRate, n = Math.floor(sr * (dur + 0.12));
  const L = new Float32Array(n), R = new Float32Array(n);
  const pk = rnd(0.35, 0.55), air = soft ? 0.5 : 1;
  const crackRate = (soft ? 900 : rnd(1500, 2300)) * o.crack;
  const slapAt = Math.floor(sr * dur * rnd(0.9, 0.96)), slapLen = Math.floor(sr * rnd(0.035, 0.06));
  let b0 = 0, b1 = 0, lp = 0, hp = 0, hpPrev = 0, grain = 0, gAmp = 0;
  for (let i = 0; i < n; i++) {
    const u = Math.min(1, i / sr / dur);
    const env = u < 0.06 ? (u / 0.06) * 0.55
      : u < pk ? 0.55 + 0.45 * Math.sin(((u - 0.06) / (pk - 0.06)) * Math.PI / 2)
      : Math.max(0, Math.cos(((u - pk) / (1 - pk)) * Math.PI / 2));
    const w = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965;
    const pink = (b0 + b1 + w * 0.1848) * 0.35;
    const cut = o.cut * (0.08 + 0.32 * Math.sin(Math.min(1, u / pk) * Math.PI / 2) * (1 - 0.5 * Math.max(0, (u - pk) / (1 - pk))));
    lp += cut * (pink - lp);
    hp = 0.9 * (hp + lp - hpPrev); hpPrev = lp;
    let s = hp * env * 0.9 * air;
    const bend = u < 0.3 ? 1 - u / 0.3 : u > 0.82 ? (u - 0.82) / 0.18 : 0.25;
    if (grain <= 0 && Math.random() < (crackRate * (0.2 + bend)) / sr) { grain = Math.floor(sr * rnd(0.0008, 0.003)); gAmp = rnd(0.15, 0.6) * (soft ? 0.6 : 1); }
    if (grain > 0) { s += (Math.random() * 2 - 1) * gAmp * (grain / (sr * 0.003)); grain--; }
    if (!soft && o.slap && i >= slapAt && i < slapAt + slapLen) { const k = (i - slapAt) / slapLen; s += (Math.random() * 2 - 1) * 0.55 * o.slap * Math.exp(-k * 6) * (1 - Math.exp(-k * 60)); }
    const pan = 0.45 - 0.9 * u, gl = Math.sqrt((1 - pan) / 2), gr = Math.sqrt((1 + pan) / 2);   // right -> left, like the page
    L[i] = s * gl; R[i] = s * gr;
  }
  const buf = c.createBuffer(2, n, sr); buf.copyToChannel(L, 0); buf.copyToChannel(R, 1);
  return buf;
}
function play(buf: AudioBuffer, gain: number, rate: number, when: number, o: Opts) {
  const c = ac!, src = c.createBufferSource(); src.buffer = buf;
  src.playbackRate.value = rate * rnd(0.94, 1.06);
  const lpf = c.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = rnd(o.lpf[0], o.lpf[1]);
  const g = c.createGain(); g.gain.value = gain * rnd(0.85, 1.1);
  src.connect(lpf).connect(g).connect(out!); src.start(c.currentTime + when);
}
const ready = () => !muted && !!ac && ac.state === 'running';

export const paper = {
  /** A page turn across `pages` sections, lasting `total` seconds (the curl's length). */
  turn(pages: number, total: number) {
    if (!ready()) return;
    const o = RIFFLE, k = Math.max(1, Math.min(5, Math.round(pages)));
    if (k === 1) { play(flip(Math.max(0.3, total * 0.95), false, o), o.gain, 1, 0, o); return; }
    const gap = 0.085, lastDur = Math.max(0.34, total - gap * (k - 1));
    for (let i = 0; i < k; i++) {
      const last = i === k - 1;
      play(flip(last ? lastDur : rnd(0.12, 0.16), !last, o), o.gain * (last ? 0.9 : 0.5 + 0.1 * i), o.rate * (1 + 0.04 * i), i * gap, o);
    }
  },
  /** A short, quieter flip when scrolling crosses into another section (at most every 0.9 s). */
  soft() {
    if (!ready()) return;
    const now = performance.now(); if (now - lastSoft < 900) return; lastSoft = now;
    play(flip(rnd(0.24, 0.32), true, RIFFLE), RIFFLE.gain * 0.55, 1, 0, RIFFLE);
  },
  get muted() { return muted; },
  setMuted(m: boolean) { muted = m; try { localStorage.setItem(KEY, m ? 'off' : 'on'); } catch { /* storage blocked */ } },
};
