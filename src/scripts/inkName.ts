/**
 * Living Canvas · the hero name drawn in ink dots.
 * Each dot obeys  x'' = -k (x - x0) - c x' + F_cursor,  integrated with a fixed step dt
 * (semi-implicit Euler), so the equation printed in the hero is exactly what runs,
 * at any screen refresh rate.
 */

interface Dot { x: number; y: number; vx: number; vy: number; tx: number; ty: number; r: number; tone: number }
interface Options { k: number; c: number; dt: number }

export function mountInkName(
  canvas: HTMLCanvasElement, area: HTMLElement, text: string, opts: Options,
  { announce = true }: { announce?: boolean } = {},
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const host = canvas.closest<HTMLElement>('[data-ink-host]') ?? area;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  let W = 0, H = 0;
  let dots: Dot[] = [];
  let mark = { x: 0, y: 0, w: 0, h: 0 };
  let colors = { ink: '#1B0F2E', pen: '#7928CA', sticky: '#FF75A8', marker: '#FFC928', night: false };
  const cursor = { x: -1e5, y: -1e5, active: false };
  let visible = true, running = false, last = 0, acc = 0;

  const readColors = () => {
    const cs = getComputedStyle(document.documentElement);
    colors = {
      ink: cs.getPropertyValue('--ink').trim() || colors.ink,
      pen: cs.getPropertyValue('--pen').trim() || colors.pen,
      sticky: cs.getPropertyValue('--sticky').trim() || colors.sticky,
      marker: cs.getPropertyValue('--marker').trim() || colors.marker,
      night: document.documentElement.dataset.theme === 'night',
    };
  };
  const toneColor = (t: number) => (t < 0.64 ? colors.ink : t < 0.82 ? colors.pen : t < 0.93 ? colors.sticky : colors.marker);

  function build(): void {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    const off = document.createElement('canvas');
    off.width = Math.ceil(W); off.height = Math.ceil(H);
    const g = off.getContext('2d');
    if (!g) return;
    const family = getComputedStyle(document.documentElement).getPropertyValue('--f-display').trim() || 'sans-serif';
    g.font = `800 100px ${family}`;
    const m100 = g.measureText(text);
    const w100 = m100.width || 300;
    const asc = m100.actualBoundingBoxAscent || 72, desc = m100.actualBoundingBoxDescent || 0;
    // fit the real ink box (ascender to descender) inside the canvas with a small margin
    const fs = Math.min((W * 0.98) / (w100 / 100), (H * 0.94) / ((asc + desc) / 100));
    g.font = `800 ${fs}px ${family}`;
    g.textBaseline = 'alphabetic';
    const tw = g.measureText(text).width;
    const x0 = 0, y0 = H * 0.97 - (desc * fs) / 100;
    g.fillText(text, x0, y0);
    mark = { x: x0 - fs * 0.04, y: y0 - fs * 0.34, w: tw + fs * 0.1, h: fs * 0.32 };

    const lowPower = (navigator.hardwareConcurrency ?? 4) <= 4;
    const step = Math.max(3, Math.round(W / (lowPower ? 150 : 200)));
    const data = g.getImageData(0, 0, off.width, off.height).data;
    const old = dots; dots = [];
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        if ((data[(y * off.width + x) * 4 + 3] ?? 0) > 140) {
          const d: Dot = old[dots.length] ?? { x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, tx: 0, ty: 0, r: 0, tone: Math.random() };
          d.tx = x + (Math.random() - 0.5) * step * 0.5;
          d.ty = y + (Math.random() - 0.5) * step * 0.5;
          d.r = step * (0.27 + Math.random() * 0.2);
          dots.push(d);
        }
      }
    }
    if (reduce.matches) { for (const d of dots) { d.x = d.tx; d.y = d.ty; d.vx = d.vy = 0; } draw(); }
  }

  function draw(): void {
    const c = ctx!;
    c.clearRect(0, 0, W, H);
    c.save();
    c.translate(mark.x + mark.w / 2, mark.y + mark.h / 2);
    c.rotate(-0.024); c.transform(1, 0, -0.14, 1, 0, 0);
    c.globalAlpha = colors.night ? 0.3 : 1;
    c.fillStyle = colors.night ? colors.pen : colors.marker;
    c.fillRect(-mark.w / 2, -mark.h / 2, mark.w, mark.h);
    c.restore();
    for (const d of dots) {
      c.fillStyle = toneColor(d.tone);
      c.beginPath(); c.arc(d.x, d.y, d.r, 0, Math.PI * 2); c.fill();
    }
  }

  /** One fixed physics step: a = -k(x - x0) - c v + F_cursor. */
  function step(dt: number): void {
    const R = Math.max(56, W * 0.09), R2 = R * R, push = 21600;
    for (const d of dots) {
      let ax = -opts.k * (d.x - d.tx) - opts.c * d.vx;
      let ay = -opts.k * (d.y - d.ty) - opts.c * d.vy;
      if (cursor.active) {
        const dx = d.x - cursor.x, dy = d.y - cursor.y, d2 = dx * dx + dy * dy;
        if (d2 < R2) { const f = (push * (1 - d2 / R2)) / Math.sqrt(d2 + 1); ax += dx * f; ay += dy * f; }
      }
      d.vx += ax * dt; d.vy += ay * dt;
      d.x += d.vx * dt; d.y += d.vy * dt;
    }
  }

  function frame(now: number): void {
    if (!visible || reduce.matches) { running = false; return; }
    const elapsed = Math.min(0.1, (now - (last || now)) / 1000);
    last = now; acc += elapsed;
    while (acc >= opts.dt) { step(opts.dt); acc -= opts.dt; }
    draw();
    requestAnimationFrame(frame);
  }
  function start(): void {
    if (running || reduce.matches) return;
    running = true; last = 0; acc = 0; requestAnimationFrame(frame);
  }

  const setCursor = (clientX: number, clientY: number) => {
    const r = canvas.getBoundingClientRect();
    cursor.x = clientX - r.left; cursor.y = clientY - r.top; cursor.active = true;
  };
  host.addEventListener('pointermove', (e) => setCursor(e.clientX, e.clientY));
  host.addEventListener('pointerdown', (e) => setCursor(e.clientX, e.clientY));
  host.addEventListener('pointerleave', () => { cursor.active = false; });
  host.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') cursor.active = false; });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; if (visible) start(); }).observe(area);
  }
  let resizeT = 0;
  new ResizeObserver(() => { clearTimeout(resizeT); resizeT = window.setTimeout(build, 120); }).observe(area);
  new MutationObserver(() => { readColors(); if (reduce.matches) draw(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  reduce.addEventListener('change', () => { if (reduce.matches) build(); else start(); });

  readColors();
  build();
  area.classList.add('ink-on');
  start();
  if (announce) window.dispatchEvent(new Event('ink:ready'));
}
