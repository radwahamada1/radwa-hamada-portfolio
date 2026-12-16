/**
 * Rain / café ambience, generated live with Web Audio (no audio files).
 * Modes cycle off → rain → café. Pauses while the tab is hidden.
 * Shared by the top-edge switch (#nb-amb) and the radio on the opening desk.
 */
export type AmbMode = 0 | 1 | 2;
export const AMB_NAMES = ['off', 'rain', 'café'] as const;

let ctx: AudioContext | null = null;
let cur: { g: GainNode; src: AudioBufferSourceNode; iv: number } | null = null;
let mode: AmbMode = 0;

function audio(): AudioContext {
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  return ctx;
}
/* soft brown noise */
function noise(c: AudioContext, sec: number) {
  const b = c.createBuffer(1, c.sampleRate * sec, c.sampleRate), d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
  return b;
}
function stopCur() {
  if (!cur || !ctx) return;
  const a = cur, c = ctx; cur = null;
  a.g.gain.cancelScheduledValues(c.currentTime); a.g.gain.setValueAtTime(a.g.gain.value, c.currentTime);
  a.g.gain.linearRampToValueAtTime(0, c.currentTime + 0.6);
  clearInterval(a.iv);
  window.setTimeout(() => { try { a.src.stop(); } catch { /* already stopped */ } }, 700);
}
function startRain(c: AudioContext) {
  const g = c.createGain(); g.gain.value = 0; g.connect(c.destination); g.gain.linearRampToValueAtTime(0.42, c.currentTime + 1.2);
  const src = c.createBufferSource(); src.buffer = noise(c, 2); src.loop = true;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.4;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
  src.connect(bp).connect(lp).connect(g); src.start();
  const iv = window.setInterval(() => {         // single drops on the window
    for (let k = 0; k < 3; k++) {
      const t = c.currentTime + Math.random() * 0.2, o = c.createOscillator(), e = c.createGain();
      o.frequency.value = 2200 + Math.random() * 2500;
      e.gain.setValueAtTime(0.02, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      o.connect(e).connect(g); o.start(t); o.stop(t + 0.04);
    }
  }, 110);
  return { g, src, iv };
}
function startCafe(c: AudioContext) {
  const g = c.createGain(); g.gain.value = 0; g.connect(c.destination); g.gain.linearRampToValueAtTime(0.5, c.currentTime + 1.2);
  const src = c.createBufferSource(); src.buffer = noise(c, 3); src.loop = true;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
  const pk = c.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 300; pk.gain.value = 8;
  src.connect(lp).connect(pk).connect(g); src.start();
  const iv = window.setInterval(() => {         // the odd cup clink
    if (Math.random() > 0.35) return;
    const t = c.currentTime, o = c.createOscillator(), e = c.createGain();
    o.type = 'sine'; o.frequency.value = 2600 + Math.random() * 1800;
    e.gain.setValueAtTime(0.025, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    o.connect(e).connect(g); o.start(t); o.stop(t + 0.65);
  }, 900);
  return { g, src, iv };
}

function apply(m: AmbMode) {
  stopCur();
  if (m === 0) return;
  const c = audio(); void c.resume();
  cur = m === 1 ? startRain(c) : startCafe(c);
}

export function getAmbience(): AmbMode { return mode; }
export function setAmbience(m: AmbMode) {
  mode = m; apply(m);
  window.dispatchEvent(new CustomEvent('nb-amb', { detail: m }));
}
export function nextAmbience() { setAmbience(((mode + 1) % 3) as AmbMode); }

let hiddenStop = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode) { hiddenStop = true; stopCur(); }
  else if (!document.hidden && hiddenStop) { hiddenStop = false; apply(mode); }
});

/** Wires the top-edge switch. */
export function mountAmbience(btn: HTMLButtonElement) {
  const label = btn.querySelector<HTMLElement>('.t');
  const show = () => { btn.setAttribute('aria-pressed', String(mode !== 0)); if (label) label.textContent = mode ? AMB_NAMES[mode] : 'rain/café'; };
  btn.addEventListener('click', nextAmbience);
  window.addEventListener('nb-amb', show);
  show();
}
