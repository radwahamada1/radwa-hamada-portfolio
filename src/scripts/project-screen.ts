import { openViewer } from './viewer';

/**
 * The screen beside a project's text, the same for every project: it cycles every few seconds while shown,
 * thumbnails pick one, a click opens the picture viewer. Clips play only while they are on screen.
 */
export interface Screen { start(): void; stop(): void }
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function mountScreen(fig: HTMLElement): Screen {
  const shots = Array.from(fig.querySelectorAll<HTMLImageElement | HTMLVideoElement>('.shot'));
  const thumbs = Array.from(fig.querySelectorAll<HTMLButtonElement>('.thumbs button'));
  const cap = fig.querySelector<HTMLElement>('.ct')!;
  const view = fig.querySelector<HTMLElement>('.view')!;
  const caps = thumbs.length ? thumbs.map((t) => t.dataset.cap ?? '') : [cap.textContent ?? ''];
  const isVideo = shots[0] instanceof HTMLVideoElement;
  let k = 0, timer = 0, on = false;

  const play = (go: boolean) => shots.forEach((s, j) => {
    if (!(s instanceof HTMLVideoElement)) return;
    if (go && j === k && !reduce) { if (!s.src) s.src = s.dataset.src ?? ''; s.play().catch(() => {}); } else s.pause();
  });
  const show = (i: number) => {
    k = (i + shots.length) % shots.length;
    shots.forEach((s, j) => s.classList.toggle('on', j === k));
    thumbs.forEach((t, j) => t.setAttribute('aria-pressed', String(j === k)));
    cap.textContent = caps[k] ?? '';
    if (on) play(true);
  };
  const auto = () => {
    clearInterval(timer);
    if (on && shots.length > 1 && !reduce) timer = window.setInterval(() => show(k + 1), isVideo ? 9000 : 4200);
  };
  thumbs.forEach((t) => t.addEventListener('click', () => { show(Number(t.dataset.k)); auto(); }));
  view.addEventListener('mouseenter', () => clearInterval(timer));
  view.addEventListener('mouseleave', auto);
  const open = () => {
    clearInterval(timer);
    openViewer(shots.map((s, j) => ({ src: s.dataset.src ?? s.getAttribute('src') ?? '', alt: caps[j] ?? '', caption: caps[j] ?? '' })), k, view);
  };
  view.addEventListener('click', open);
  view.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  return {
    start: () => { if (on) return; on = true; play(true); auto(); },
    stop: () => { on = false; clearInterval(timer); play(false); },
  };
}
