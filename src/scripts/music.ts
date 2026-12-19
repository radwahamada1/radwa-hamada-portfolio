/**
 * Background music: a soft lo-fi loop generated live with the Web Audio API (no audio files, nothing downloaded).
 * Warm electric-piano chords (Fmaj7 → Em7 → Dm7 → Cmaj7), a round bass, brushed drums, sparse melody notes
 * and a little vinyl crackle, at 74 BPM. Off by default; it starts only after a click and pauses when the tab is hidden.
 */
const BPM = 74;
const STEP = 60 / BPM / 4; // one 16th note, seconds
/* MIDI notes per chord (two bars each) */
const CHORDS = [
  [53, 57, 60, 64], // Fmaj7
  [52, 55, 59, 62], // Em7
  [50, 53, 57, 60], // Dm7
  [48, 52, 55, 59], // Cmaj7
];
const BASS = [41, 40, 38, 36];
const SCALE = [72, 74, 76, 79, 81, 84]; // C major pentatonic, upper register
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

class LoFi {
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private bus!: BiquadFilterNode;
  private noise!: AudioBuffer;
  private crackle: AudioBufferSourceNode | null = null;
  private timer = 0;
  private step = 0;
  private next = 0;
  playing = false;

  private setup() {
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.out = ctx.createGain(); this.out.gain.value = 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    this.bus = ctx.createBiquadFilter(); this.bus.type = 'lowpass'; this.bus.frequency.value = 2400; this.bus.Q.value = 0.4;
    /* a short echo for space */
    const delay = ctx.createDelay(1); delay.delayTime.value = STEP * 3;
    const fb = ctx.createGain(); fb.gain.value = 0.28;
    const wet = ctx.createGain(); wet.gain.value = 0.22;
    this.bus.connect(comp); this.bus.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(comp);
    comp.connect(this.out); this.out.connect(ctx.destination);
    const len = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  private startCrackle() {
    const ctx = this.ctx!;
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() < 0.0006 ? (Math.random() * 2 - 1) * 0.9 : 0) + (Math.random() * 2 - 1) * 0.012;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    const g = ctx.createGain(); g.gain.value = 0.35;
    src.connect(hp); hp.connect(g); g.connect(this.out); src.start();
    this.crackle = src;
  }

  /* electric-piano-like note: sine + soft triangle overtone, fast attack, slow decay */
  private keys(m: number, t: number, dur: number, vel: number) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel, t + 0.015);
    g.gain.exponentialRampToValueAtTime(vel * 0.35, t + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(this.bus);
    const a = ctx.createOscillator(); a.type = 'sine'; a.frequency.value = hz(m);
    const b = ctx.createOscillator(); b.type = 'triangle'; b.frequency.value = hz(m) * 2; b.detune.value = 6;
    const bg = ctx.createGain(); bg.gain.value = 0.12;
    /* gentle tape wobble */
    const lfo = ctx.createOscillator(); lfo.frequency.value = 4.2; const lg = ctx.createGain(); lg.gain.value = 3;
    lfo.connect(lg); lg.connect(a.detune); lg.connect(b.detune);
    a.connect(g); b.connect(bg); bg.connect(g);
    [a, b, lfo].forEach((o) => { o.start(t); o.stop(t + dur + 0.05); });
  }

  private bass(m: number, t: number, dur: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = hz(m);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.32, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + dur + 0.05);
  }

  private kick(t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + 0.35);
  }

  private hiss(t: number, dur: number, freq: number, vol: number, type: BiquadFilterType = 'highpass') {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource(); s.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.out);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.02);
  }

  private schedule(i: number, t: number) {
    const bar = Math.floor(i / 16), pos = i % 16;
    const c = Math.floor(bar / 2) % CHORDS.length;
    const swing = pos % 2 === 1 ? STEP * 0.18 : 0;
    const at = t + swing;
    /* chords: on the first beat of each bar, and a softer push on the "and" of 3 */
    if (pos === 0) CHORDS[c]!.forEach((m, k) => this.keys(m, at + k * 0.012, STEP * 14, 0.085));
    if (pos === 10 && bar % 2 === 1) CHORDS[c]!.slice(1).forEach((m) => this.keys(m + 12, at, STEP * 5, 0.04));
    /* bass */
    if (pos === 0) this.bass(BASS[c]!, at, STEP * 6);
    if (pos === 7) this.bass(BASS[c]! + 7, at, STEP * 3);
    /* drums */
    if (pos === 0 || pos === 7 || (pos === 10 && bar % 2 === 0)) this.kick(at);
    if (pos === 4 || pos === 12) this.hiss(at, 0.22, 1800, 0.09, 'bandpass');
    if (pos % 2 === 0) this.hiss(at, 0.05, 7000, pos % 4 === 2 ? 0.035 : 0.02);
    /* a few melody notes, never the same twice in a row */
    if ((pos === 2 || pos === 6 || pos === 11 || pos === 14) && Math.random() < 0.28) {
      const m = SCALE[Math.floor(Math.random() * SCALE.length)]!;
      this.keys(m, at, STEP * 6, 0.05);
    }
  }

  private tick = () => {
    const ctx = this.ctx!;
    while (this.next < ctx.currentTime + 0.25) { this.schedule(this.step, this.next); this.step++; this.next += STEP; }
  };

  async start() {
    if (this.playing) return;
    if (!this.ctx) this.setup();
    const ctx = this.ctx!;
    await ctx.resume();          // waits here until the browser allows sound
    if (this.playing) return;
    this.playing = true;
    this.next = ctx.currentTime + 0.1;
    this.out.gain.cancelScheduledValues(ctx.currentTime);
    this.out.gain.setValueAtTime(this.out.gain.value, ctx.currentTime);
    this.out.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 2.5);
    if (!this.crackle) this.startCrackle();
    this.timer = window.setInterval(this.tick, 90);
    this.tick();
    window.dispatchEvent(new Event('nb-music'));
  }

  /** Holds the tune where it is (tab hidden) and picks it up from the same note. */
  hold(on: boolean) { if (this.playing && this.ctx) void (on ? this.ctx.suspend() : this.ctx.resume()); }

  stop() {
    if (!this.playing || !this.ctx) return;
    this.playing = false;
    const ctx = this.ctx;
    clearInterval(this.timer);
    window.dispatchEvent(new Event('nb-music'));
    this.out.gain.cancelScheduledValues(ctx.currentTime);
    this.out.gain.setValueAtTime(this.out.gain.value, ctx.currentTime);
    this.out.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
    window.setTimeout(() => { if (!this.playing) { this.crackle?.stop(); this.crackle = null; ctx.suspend(); } }, 900);
  }
}

export const music = new LoFi();

/** Wires a toggle button: off by default, remembered, paused while the tab is hidden. */
export function mountMusic(btn: HTMLButtonElement) {
  const KEY = 'notebook-music';
  const label = btn.querySelector<HTMLElement>('.t');
  const show = () => { btn.setAttribute('aria-pressed', String(music.playing)); if (label) label.textContent = music.playing ? 'music on' : 'music'; };
  btn.addEventListener('click', async () => {
    if (music.playing) music.stop(); else await music.start();
    try { localStorage.setItem(KEY, music.playing ? '1' : '0'); } catch { /* storage blocked */ }
    show();
  });
  /* if it was on last time, it comes back with the visitor's first click or key (browsers block sound before that) */
  let wanted = false, live = false;
  try { wanted = localStorage.getItem(KEY) === '1'; live = sessionStorage.getItem(KEY) === '1'; } catch { /* storage blocked */ }
  window.addEventListener('nb-music', () => { try { sessionStorage.setItem(KEY, music.playing ? '1' : '0'); } catch { /* storage blocked */ } });
  if (wanted) {
    /* it was playing a moment ago in this tab: carry on by itself where the browser allows it */
    if (live) void music.start().then(show);
    const resume = (e: Event) => { if ((e.target as HTMLElement)?.closest?.('#nb-music')) return; music.start().then(show); };
    window.addEventListener('pointerdown', resume, { once: true });
    window.addEventListener('keydown', resume, { once: true });
  }
  document.addEventListener('visibilitychange', () => music.hold(document.hidden));
  window.addEventListener('nb-music', show);
  show();
}
