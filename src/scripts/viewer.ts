/**
 * The one picture viewer of the site: opens over the page, never in a new tab.
 * A click zooms in and out, the wheel and two fingers zoom smoothly, dragging moves a zoomed picture,
 * the arrows (or a swipe) go to the next one, Esc or the dark area closes.
 * Any element with data-zoom opens it; those inside the same data-zoom-group are shown as a set.
 */
export interface ViewerItem { src: string; alt?: string; caption?: string }
const MAX = 5;
const dlg = document.getElementById('viewer') as HTMLDialogElement | null;
const stage = dlg?.querySelector<HTMLElement>('.vw-stage') ?? null;
const $ = <T extends HTMLElement>(s: string) => dlg!.querySelector<T>(s)!;
let items: ViewerItem[] = [], at = 0, opener: HTMLElement | null = null;
let el: HTMLElement | null = null, scale = 1, x = 0, y = 0;
const isVid = (s: string) => /\.mp4($|\?)/.test(s);

function apply(smooth = false) {
  if (!el || !stage) return;
  /* keep the picture on screen */
  const mx = Math.max(0, (el.offsetWidth * scale - stage.clientWidth) / 2), my = Math.max(0, (el.offsetHeight * scale - stage.clientHeight) / 2);
  x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
  el.style.transition = smooth ? '' : 'none';
  el.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  stage.classList.toggle('zoomed', scale > 1);
  $('.vw-pct').textContent = `${Math.round(scale * 100)}%`;
  $<HTMLButtonElement>('[data-vw="out"]').disabled = scale <= 1;
  $<HTMLButtonElement>('[data-vw="in"]').disabled = scale >= MAX;
}
/** Zooms keeping the point under the cursor in place. */
function zoomTo(next: number, cx?: number, cy?: number, smooth = true) {
  const s = Math.max(1, Math.min(MAX, next)), r = stage!.getBoundingClientRect();
  const ox = r.left + r.width / 2, oy = r.top + r.height / 2;
  const px = (cx ?? ox) - ox, py = (cy ?? oy) - oy;
  x = px - (px - x) * (s / scale); y = py - (py - y) * (s / scale); scale = s;
  if (s === 1) { x = 0; y = 0; }
  apply(smooth);
}
function show(i: number) {
  at = (i + items.length) % items.length;
  const it = items[at]!;
  el = isVid(it.src)
    ? Object.assign(document.createElement('video'), { src: it.src, autoplay: true, muted: true, loop: true, playsInline: true })
    : Object.assign(document.createElement('img'), { src: it.src, alt: it.alt ?? '', draggable: false });
  el.className = 'vw-pic';
  stage!.replaceChildren(el);
  scale = 1; x = 0; y = 0; apply();
  $('.vw-cap').textContent = it.caption ?? '';
  $('.vw-count').textContent = `${at + 1} / ${items.length}`;
  dlg!.classList.toggle('single', items.length < 2);
}
export function openViewer(list: ViewerItem[], i = 0, from: HTMLElement | null = null) {
  if (!dlg || !list.length) return;
  items = list; opener = from;
  if (!dlg.open) dlg.showModal();
  show(i);
}

export function mountViewer() {
  if (!dlg || !stage) return;
  const itemOf = (z: HTMLElement): ViewerItem => {
    const im = z.querySelector('img');
    return { src: z.dataset.zoom || im?.getAttribute('src') || '', alt: im?.alt ?? '', caption: z.dataset.zoomCap ?? '' };
  };
  document.addEventListener('click', (e) => {
    const z = (e.target as Element).closest?.<HTMLElement>('[data-zoom]');
    if (!z) return;
    e.preventDefault();
    const set = Array.from(z.closest('[data-zoom-group]')?.querySelectorAll<HTMLElement>('[data-zoom]') ?? [z]);
    openViewer(set.map(itemOf), set.indexOf(z), z);
  });
  const step = (d: number) => { if (items.length > 1) show(at + d); };
  const acts: Record<string, () => void> = {
    in: () => zoomTo(scale * 1.5), out: () => zoomTo(scale / 1.5), reset: () => zoomTo(1),
    prev: () => step(-1), next: () => step(1), close: () => dlg.close(),
  };
  dlg.addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-vw]'); if (b) acts[b.dataset.vw!]?.(); });
  const keys: Record<string, string> = { ArrowRight: 'next', ArrowLeft: 'prev', '+': 'in', '=': 'in', '-': 'out', '0': 'reset' };
  dlg.addEventListener('keydown', (e) => {
    const k = keys[e.key];
    if (k && !e.ctrlKey && !e.metaKey) { e.preventDefault(); acts[k]!(); }
    e.stopPropagation();
  });
  dlg.addEventListener('close', () => { stage.replaceChildren(); el = null; opener?.focus({ preventScroll: true }); });
  stage.addEventListener('wheel', (e) => { e.preventDefault(); zoomTo(scale * Math.exp(-e.deltaY * 0.0018), e.clientX, e.clientY, false); }, { passive: false });

  /* one finger or the mouse moves, two fingers pinch, a tap toggles */
  const pts = new Map<number, { x: number; y: number }>();
  let sx = 0, sy = 0, moved = false, pinched = false, last = 0;
  const gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a!.x - b!.x, a!.y - b!.y); };
  stage.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    stage.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { sx = e.clientX; sy = e.clientY; moved = false; pinched = false; }
    else if (pts.size === 2) { last = gap(); pinched = true; }
  });
  stage.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (Math.hypot(e.clientX - sx, e.clientY - sy) > 6) moved = true;
    if (pts.size === 2) {
      const g = gap(), [a, b] = [...pts.values()];
      zoomTo(scale * (g / (last || g)), (a!.x + b!.x) / 2, (a!.y + b!.y) / 2, false); last = g;
    } else if (scale > 1) { x += dx; y += dy; apply(); }
  });
  const up = (e: PointerEvent) => {
    if (!pts.delete(e.pointerId) || pts.size || pinched || e.type === 'pointercancel') return;
    if (moved) {
      const d = e.clientX - sx;
      if (scale === 1 && Math.abs(d) > 60 && Math.abs(d) > Math.abs(e.clientY - sy)) step(d < 0 ? 1 : -1);
      return;
    }
    const r = el?.getBoundingClientRect();
    if (!r || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { dlg.close(); return; }
    if (scale > 1) zoomTo(1); else zoomTo(2.5, e.clientX, e.clientY);
  };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
  window.addEventListener('resize', () => { if (dlg.open) apply(); });
}

/** Makes pictures harder to save: no right-click menu on them, no dragging them out, no "save page" shortcut. */
export function guardPictures() {
  document.addEventListener('contextmenu', (e) => {
    if (dlg?.contains(e.target as Node) || document.elementsFromPoint(e.clientX, e.clientY).some((n) => n.matches('img, video, canvas'))) e.preventDefault();
  });
  document.addEventListener('dragstart', (e) => {
    const t = e.target as Element;
    if (t.matches?.('img, video, canvas') || t.querySelector?.('img, video')) e.preventDefault();
  });
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') e.preventDefault(); }, true);
}
