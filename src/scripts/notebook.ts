import { paper } from './paper-sound';
/**
 * Notebook presentation layer: realistic page turns between sections.
 * The turning sheet is a snapshot (a clone) of the page; the real page jumps underneath,
 * so nothing about the site's own content or behaviour changes.
 * One chapter at a time: only the current section is shown (the first page on arrival); the side tabs,
 * the bridges and any link to a chapter turn to it. Without JavaScript every chapter stays visible.
 * Geometry: the bottom-right corner C is pulled to P; the fold is the perpendicular bisector of C→P,
 * and the page stays pinned at the spine like a bound sheet.
 */

interface Pt { x: number; y: number }
interface Fold { n: Pt; d: number; M: Pt; keep: Pt[]; gone: Pt[]; flap: Pt[]; P: Pt }

const dot = (a: Pt, b: Pt) => a.x * b.x + a.y * b.y;
const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
const mul = (a: Pt, k: number): Pt => ({ x: a.x * k, y: a.y * k });
const len = (a: Pt) => Math.hypot(a.x, a.y);

function clipPoly(poly: Pt[], n: Pt, d: number, keepBelow: boolean): Pt[] {
  const inside = (p: Pt) => (keepBelow ? dot(n, p) <= d + 1e-6 : dot(n, p) >= d - 1e-6);
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    const ia = inside(a), ib = inside(b);
    if (ia) out.push(a);
    if (ia !== ib) { const t = (d - dot(n, a)) / dot(n, sub(b, a)); out.push(add(a, mul(sub(b, a), t))); }
  }
  return out;
}

export function mountNotebook(sectionIds: string[]): void {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const main = document.querySelector<HTMLElement>('main');
  const cv = document.getElementById('nb-curl') as HTMLCanvasElement | null;
  const corner = document.getElementById('nb-corner');
  const tabs = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nb-tab]'));
  if (!main || !cv) return;
  const ctx = cv.getContext('2d');
  if (!ctx) return;

  let W = 0, H = 0, L = 0, T = 0, dpr = 1, busy = false, cur = 0, queued = -1;

  /* ---------- one chapter at a time ---------- */
  const sectionsEls = sectionIds.map((id) => document.getElementById(id));
  root.classList.add('nb-solo');
  function show(i: number) {
    sectionsEls.forEach((el, k) => el?.toggleAttribute('data-nb-off', k !== i));
    cur = i;
    tabs.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
    document.dispatchEvent(new CustomEvent('nb:show', { detail: sectionIds[i] }));
    window.dispatchEvent(new Event('resize'));       // canvases that were hidden (the "say hi" ink) re-measure
  }
  const indexFromHash = (h: string) => {
    const id = decodeURIComponent(h.replace(/^#/, ''));
    const i = sectionIds.indexOf(id);
    if (i >= 0) return i;
    const el = id ? document.getElementById(id) : null;          // an element inside a chapter, e.g. a project tab
    return el ? sectionsEls.findIndex((sec) => sec?.contains(el)) : -1;
  };

  function measure() {
    const hole = document.getElementById('nb-hole')!.getBoundingClientRect();
    L = hole.left; T = hole.top; W = hole.width; H = hole.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv!.style.left = `${L}px`; cv!.style.top = `${T}px`; cv!.style.width = `${W}px`; cv!.style.height = `${H}px`;
    cv!.width = Math.round(W * dpr); cv!.height = Math.round(H * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!busy) idle();
  }

  /* ---------- fold geometry ---------- */
  function foldFor(Pin: Pt): Fold | null {
    let P = Pin;
    const C = { x: W, y: H }, S = { x: 0, y: H }, O = { x: 0, y: 0 };
    let q = sub(P, S); if (len(q) > W) P = add(S, mul(q, W / len(q)));
    q = sub(P, O); const diag = Math.hypot(W, H); if (len(q) > diag) P = add(O, mul(q, diag / len(q)));
    const v = sub(C, P), l = len(v); if (l < 1) return null;
    const n = mul(v, 1 / l), M = mul(add(C, P), 0.5), d = dot(n, M);
    const rect = [{ x: 0, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: 0, y: H }];
    const keep = clipPoly(rect, n, d, true), gone = clipPoly(rect, n, d, false);
    const refl = (p: Pt) => sub(p, mul(n, 2 * (dot(n, p) - d)));
    return { n, d, M, keep, gone, flap: gone.map(refl), P };
  }
  const pathPoint = (t: number): Pt => ({ x: W - t * 2 * W, y: H - Math.sin(Math.PI * Math.min(1, t * 1.05)) * H * 0.24 });
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  /* ---------- painting the curl ---------- */
  function poly(pts: Pt[]) { ctx!.beginPath(); pts.forEach((p, i) => (i ? ctx!.lineTo(p.x, p.y) : ctx!.moveTo(p.x, p.y))); ctx!.closePath(); }
  const night = () => root.dataset.theme === 'night';
  function paint(f: Fold | null, sheet: HTMLElement | null, fade = 1) {
    ctx!.clearRect(0, 0, W, H);
    // no fold yet (corner barely moved) means the sheet is still flat: show all of it
    if (sheet) sheet.style.clipPath = !f ? '' : f.keep.length > 2 ? `polygon(${f.keep.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)';
    if (!f) return;
    const away = mul(f.n, -1);
    // shadow on the page being revealed, just beyond the fold
    if (sheet && f.gone.length > 2) {
      ctx!.save(); poly(f.gone); ctx!.clip();
      const g = ctx!.createLinearGradient(f.M.x, f.M.y, f.M.x + f.n.x * 90, f.M.y + f.n.y * 90);
      g.addColorStop(0, `rgba(20,8,40,${0.42 * fade})`); g.addColorStop(0.35, `rgba(20,8,40,${0.14 * fade})`); g.addColorStop(1, 'rgba(20,8,40,0)');
      ctx!.fillStyle = g; ctx!.fillRect(0, 0, W, H); ctx!.restore();
    }
    if (f.flap.length < 3) return;
    const dark = night();
    // drop shadow cast by the lifted sheet
    ctx!.save(); ctx!.globalAlpha = fade; ctx!.shadowColor = dark ? 'rgba(0,0,0,.6)' : 'rgba(15,5,30,.45)'; ctx!.shadowBlur = 28;
    ctx!.shadowOffsetX = -6 * f.n.x; ctx!.shadowOffsetY = 6; poly(f.flap); ctx!.fillStyle = dark ? '#2A1A48' : '#E6DCF3'; ctx!.fill(); ctx!.restore();
    // back of the sheet: bright where it bends, darker toward the curled edge
    let far = 40; f.flap.forEach((p) => { far = Math.max(far, dot(away, sub(p, f.M))); });
    const g = ctx!.createLinearGradient(f.M.x, f.M.y, f.M.x + away.x * far, f.M.y + away.y * far);
    const stops = dark
      ? [['#1F1236', 0], ['#4A3670', 0.04], ['#36245A', 0.16], ['#2B1A4A', 0.55], ['#22143C', 0.85], ['#1B0F30', 1]]
      : [['#C9BBDF', 0], ['#FFFFFF', 0.04], ['#F4EEFB', 0.16], ['#E7DDF4', 0.55], ['#D8CAEB', 0.85], ['#C2B2DC', 1]];
    stops.forEach(([c, o]) => g.addColorStop(o as number, c as string));
    ctx!.save(); ctx!.globalAlpha = fade; poly(f.flap); ctx!.clip(); ctx!.fillStyle = g; ctx!.fillRect(0, 0, W, H);
    // grid faintly showing through the paper
    ctx!.globalAlpha = (dark ? 0.08 : 0.1) * fade; ctx!.strokeStyle = dark ? '#F8F0FF' : '#1B0F2E'; ctx!.lineWidth = 1;
    for (let x = 0; x < W; x += 24) { ctx!.beginPath(); ctx!.moveTo(x, 0); ctx!.lineTo(x, H); ctx!.stroke(); }
    for (let y = 0; y < H; y += 24) { ctx!.beginPath(); ctx!.moveTo(0, y); ctx!.lineTo(W, y); ctx!.stroke(); }
    ctx!.restore();
    // crease along the fold
    ctx!.save(); ctx!.globalAlpha = 0.55 * fade; poly(f.flap); ctx!.clip(); ctx!.strokeStyle = 'rgba(120,90,160,.6)'; ctx!.lineWidth = 1.2;
    const t = mul({ x: -f.n.y, y: f.n.x }, 4000); ctx!.beginPath(); ctx!.moveTo(f.M.x - t.x, f.M.y - t.y); ctx!.lineTo(f.M.x + t.x, f.M.y + t.y); ctx!.stroke(); ctx!.restore();
  }
  function idle(size = 22) { if (busy || reduce.matches || W < 400) { ctx!.clearRect(0, 0, W, H); return; } paint(foldFor({ x: W - size, y: H - size * 1.1 }), null); }

  /* ---------- the snapshot sheet ---------- */
  const scrollMargin = 16;
  void scrollMargin;
  function makeSheet(y: number): HTMLElement {
    const sheet = document.createElement('div');
    sheet.className = 'nb-sheet'; sheet.setAttribute('aria-hidden', 'true'); sheet.inert = true;
    Object.assign(sheet.style, { left: `${L}px`, top: `${T}px`, width: `${W}px`, height: `${H}px` });
    const bs = getComputedStyle(document.body);
    sheet.style.backgroundColor = bs.backgroundColor; sheet.style.backgroundImage = bs.backgroundImage; sheet.style.backgroundSize = bs.backgroundSize;
    sheet.style.backgroundPosition = `${-L}px ${-(y + T)}px`;
    const rail = document.querySelector<HTMLElement>('.rail');
    if (rail) { const r = rail.cloneNode(true) as HTMLElement; Object.assign(r.style, { position: 'absolute', left: '0', top: '0', bottom: '0', height: 'auto' }); sheet.appendChild(r); }
    const m = main!.getBoundingClientRect();
    const clone = main!.cloneNode(true) as HTMLElement;
    Object.assign(clone.style, { position: 'absolute', margin: '0', left: `${m.left - L}px`, top: `${m.top + window.scrollY - (y + T)}px`, width: `${m.width}px` });
    clone.querySelectorAll('img').forEach((im) => { im.loading = 'eager'; im.decoding = 'sync'; });
    sheet.appendChild(clone);
    // canvases don't clone their pixels; copy them so the Living Canvas name is on the turning page too
    const live = main!.querySelectorAll('canvas'), copies = clone.querySelectorAll('canvas');
    copies.forEach((c, k) => { const src = live[k]; if (!src) return; c.width = src.width; c.height = src.height; try { c.getContext('2d')?.drawImage(src, 0, 0); } catch { /* tainted, skip */ } });
    document.body.appendChild(sheet);
    return sheet;
  }

  /* ---------- turning ---------- */
  function animate(sheet: HTMLElement, from: number, to: number, ms: number, done: () => void) {
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms), t = from + (to - from) * ease(k);
      paint(foldFor(pathPoint(t)), sheet, t > 0.8 ? Math.max(0, 1 - (t - 0.8) / 0.2) : 1);
      if (k < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  }
  const jump = (y: number) => window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
  function turnTo(i: number, then?: () => void) {
    if (busy || i < 0 || i >= sectionIds.length) return;
    const finish = () => { busy = false; idle(); then?.(); if (queued >= 0) { const q = queued; queued = -1; turnTo(q); } };
    if (i === cur) { jump(0); then?.(); return; }
    if (reduce.matches || W < 400) { show(i); jump(0); then?.(); return; }
    busy = true;
    paper.turn(Math.abs(i - cur), 1.15);              // one riffled page per section, the last lands with the curl
    if (i > cur) {
      const sheet = makeSheet(window.scrollY);   // the page you're on becomes the turning sheet
      show(i); jump(0);                           // the next chapter is already waiting underneath
      animate(sheet, 0, 1, 1150, () => { sheet.remove(); paint(null, null); finish(); });
    } else {
      const from = cur, backY = window.scrollY;
      show(i); jump(0);
      const sheet = makeSheet(0);                 // the earlier page curls back over the top
      show(from); jump(backY);
      paint(foldFor(pathPoint(1)), sheet, 0);
      animate(sheet, 1, 0, 1150, () => { show(i); jump(0); sheet.remove(); paint(null, null); finish(); });
    }
  }

  /* every chapter gets its own step in the browser history, so Back returns to the previous one */
  const visit = (h: string) => { if (location.hash !== h && !(h === `#${sectionIds[0]}` && !location.hash)) history.pushState(null, '', h); };
  /* tabs turn the page; the corner can be dragged like a real sheet */
  tabs.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); if (busy) return; visit(`#${sectionIds[i]}`); turnTo(i); }));
  /* every other link to a chapter (bridges, the phone bar, the footer, the graph) turns the page too;
     a link to something inside a hidden chapter turns to that chapter, then scrolls to it */
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest?.('a[href]');
    if (!a) return;
    const href = a.getAttribute('href') ?? '';
    if (!href.startsWith('#') || href === '#main') return;    // works for SVG links too (they have no .hash)
    const i = indexFromHash(href);
    if (i < 0) return;
    e.preventDefault();
    if (busy) return;
    visit(href);
    const id = href.slice(1), el = document.getElementById(id);
    const isChapter = sectionIds.includes(id);
    turnTo(i, () => { if (!isChapter && el) el.scrollIntoView({ block: 'start' }); });
  });
  window.addEventListener('hashchange', () => {
    if (root.classList.contains('nb-leaf')) return;
    const i = location.hash ? indexFromHash(location.hash) : 0;
    if (i < 0 || i === cur) return;
    if (busy) queued = i; else turnTo(i);
  });
  /* a story was closed (scripts/reader.ts): show the chapter it returns to, at the spot it was left */
  document.addEventListener('nb:goto', (e) => {
    const { id, y } = (e as CustomEvent<{ id: string; y: number }>).detail;
    const i = indexFromHash(`#${id}`);
    show(i >= 0 ? i : 0); jump(y);
  });
  /* keyboard: the tabs are real links, so Tab + Enter turns pages; Page Up / Page Down keep scrolling as before */
  if (corner) {
    let dragging = false, lastT = 0, sheet: HTMLElement | null = null, backY = 0;
    corner.addEventListener('pointerenter', () => { if (!busy) idle(46); });
    corner.addEventListener('pointerleave', () => { if (!busy && !dragging) idle(); });
    corner.addEventListener('pointerdown', (e) => {
      if (busy || reduce.matches || cur >= sectionIds.length - 1) return;
      busy = true; dragging = true; lastT = 0; corner.setPointerCapture(e.pointerId);
      backY = window.scrollY;
      sheet = makeSheet(backY);          // the current page lifts off as a sheet
      show(cur + 1); jump(0);            // the next chapter waits underneath
    });
    corner.addEventListener('pointermove', (e) => {
      if (!dragging || !sheet) return;
      const f = foldFor({ x: e.clientX - L, y: e.clientY - T });
      if (f) { lastT = Math.max(0, Math.min(1, (W - f.P.x) / (2 * W))); paint(f, sheet); }
    });
    const release = () => {
      if (!dragging || !sheet) return;
      dragging = false; const s = sheet; sheet = null;
      if (lastT > 0.28) {
        const ms = 700 * (1 - lastT) + 250;
        paper.turn(1, ms / 1000 + 0.1);
        animate(s, lastT, 1, ms, () => { s.remove(); paint(null, null); busy = false; idle(); });
      } else {
        // not far enough: the page settles back and you stay where you were
        const back = cur - 1;
        animate(s, lastT, 0, 450, () => { show(back); jump(backY); s.remove(); paint(null, null); busy = false; idle(); });
      }
    };
    corner.addEventListener('pointerup', release);
    corner.addEventListener('pointercancel', release);
  }

  window.addEventListener('resize', () => measure());
  /* arrive on the first page, or on the chapter a link asked for (e.g. /#experiments from a project page) */
  const start = indexFromHash(location.hash);
  show(start >= 0 ? start : 0);
  if (start >= 0 && !sectionIds.includes(location.hash.slice(1))) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' }));
  else jump(0);
  new MutationObserver(() => { if (!busy) idle(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  measure();
}
