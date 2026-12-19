/**
 * Opens a story (/path/…) or a project (/projects/…) inside the notebook instead of loading a new page,
 * so the music, the rain and the page you came from stay exactly as they were.
 * The address still changes, so browser Back, sharing and opening a story directly all keep working.
 * If anything goes wrong, the browser simply follows the link.
 */
import { paper } from './paper-sound';

type Style = HTMLLinkElement | HTMLStyleElement;
type Opener = HTMLElement | SVGElement | null;
interface Doc { title: string; main: HTMLElement; styles: Style[] }
const DETAIL = /^\/(path|projects)\/[\w-]+\/?$/;
const root = document.documentElement;
const home = document.getElementById('index') ? document.querySelector<HTMLElement>('main') : null;
const homeTitle = document.title;
const cache = new Map<string, Promise<Doc>>();
let leaf: HTMLElement | null = null;
let from: { chapter: string; y: number; opener: Opener } | null = null;
let turn = 0;

const isDetail = (u: URL) => u.origin === location.origin && DETAIL.test(u.pathname);
const chapterOf = (path: string) => (path.startsWith('/path/') ? 'road' : 'experiments');

function load(path: string): Promise<Doc> {
  let p = cache.get(path);
  if (!p) {
    p = fetch(path).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.text(); }).then((html) => {
      const d = new DOMParser().parseFromString(html, 'text/html');
      const main = d.querySelector<HTMLElement>('main');
      if (!main) throw new Error('no page');
      return { title: d.title, main, styles: Array.from(d.querySelectorAll<Style>('link[rel="stylesheet"], style')) };
    });
    p.catch(() => cache.delete(path));
    cache.set(path, p);
  }
  return p;
}

/* a story page may need styles this page doesn't have yet */
const keyOf = (s: Style) => (s.tagName === 'LINK' ? s.getAttribute('href') : s.textContent);
function addStyles(list: Style[]) {
  const have = new Set(Array.from(document.querySelectorAll<Style>('link[rel="stylesheet"], style')).map(keyOf));
  return Promise.all(list.filter((s) => !have.has(keyOf(s))).map((s) => {
    const copy = document.importNode(s, true);
    const wait = copy.tagName === 'LINK' ? new Promise((r) => { copy.onload = copy.onerror = r; }) : null;
    document.head.append(copy);
    return wait;
  }));
}

function mark(chapter: string) {
  document.querySelectorAll<HTMLElement>('[data-nb-tab], [data-map-link]').forEach((a) => {
    if ((a.dataset.nbTab ?? a.dataset.mapLink) === chapter) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
const toTop = () => window.scrollTo({ top: 0, behavior: 'instant' });

async function open(path: string, push: boolean, opener: Opener = null) {
  const mine = ++turn;
  let doc: Doc;
  try { doc = await load(path); await addStyles(doc.styles); } catch { if (mine === turn) location.href = path; return; }
  if (mine !== turn) return;
  const page = document.importNode(doc.main, true);
  page.tabIndex = -1;
  if (home && !leaf) {
    const shown = Array.from(home.querySelectorAll<HTMLElement>('.hero, .sec')).find((s) => !s.hasAttribute('data-nb-off'));
    from = { chapter: shown?.id ?? 'index', y: scrollY, opener };
    home.hidden = true; home.id = 'main-home';
    home.after(page);
  } else (leaf ?? document.querySelector('main'))!.replaceWith(page);
  leaf = page; page.id = 'main';
  root.classList.add('nb-leaf');
  document.title = doc.title;
  if (push) history.pushState(null, '', path);
  mark(chapterOf(path));
  toTop();
  page.classList.add('leaf-in');
  page.focus({ preventScroll: true });
  if (push) paper.turn(1, 0.6);
  document.dispatchEvent(new CustomEvent('nb:open', { detail: { path, opener } }));
  window.dispatchEvent(new Event('resize'));
}

/** Back to the notebook: to the exact spot when it is the chapter the visitor left. */
function close(chapter: string, push: boolean) {
  if (!home || !leaf) return;
  turn++;
  leaf.remove(); leaf = null;
  home.hidden = false; home.id = 'main';
  root.classList.remove('nb-leaf');
  document.title = homeTitle;
  if (push) { history.pushState(null, '', `/#${chapter}`); paper.turn(1, 0.6); }
  const back = from?.chapter === chapter ? from : null;
  from = null;
  document.dispatchEvent(new CustomEvent('nb:goto', { detail: { id: chapter, y: back?.y ?? 0 } }));
  /* an arrow of the graph is only a way in: focus returns to dots, buttons and cards, never to an arrow */
  if (back?.opener?.isConnected && !back.opener.matches('.edge')) back.opener.focus({ preventScroll: true });
}

/** Follow an address of this site the way a click on a link would. */
export function go(href: string, opener: Opener = null) {
  const u = new URL(href, location.href);
  if (isDetail(u)) { if (u.pathname !== location.pathname) void open(u.pathname, true, opener); return; }
  if (leaf && home && u.hash) { close(u.hash.slice(1), true); return; }
  location.href = href;
}

export function mountReader() {
  if (home) history.scrollRestoration = 'manual';
  const linkOf = (e: Event): Opener => (e.target as Element | null)?.closest?.<HTMLElement | SVGElement>('a[href]') ?? null;
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = linkOf(e);
    if (!a || a.getAttribute('target') === '_blank' || a.hasAttribute('download')) return;
    const href = a.getAttribute('href')!;
    if (href === '#main') return;
    const u = new URL(href, location.href);
    if (isDetail(u) && !u.hash) { e.preventDefault(); e.stopPropagation(); go(href, a); return; }
    if (leaf && home && u.origin === location.origin && u.hash && (u.pathname === '/' || href.startsWith('#'))) {
      e.preventDefault(); e.stopPropagation(); close(u.hash.slice(1), true);
    }
  }, true);
  /* fetch a story as soon as someone points at it, so it opens at once */
  const warm = (e: Event) => {
    const a = linkOf(e); if (!a) return;
    const u = new URL(a.getAttribute('href')!, location.href);
    if (isDetail(u)) load(u.pathname).catch(() => {});
  };
  document.addEventListener('pointerover', warm, { passive: true });
  document.addEventListener('focusin', warm);
  let shownPath = location.pathname;
  document.addEventListener('nb:open', () => { shownPath = location.pathname; });
  document.addEventListener('nb:goto', () => { shownPath = location.pathname; });
  window.addEventListener('popstate', () => {
    const u = new URL(location.href);
    if (isDetail(u)) { if (u.pathname !== shownPath) void open(u.pathname, false); }
    else if (leaf && home) close(u.hash.slice(1) || 'index', false);
    else if (!home && u.pathname === '/') location.reload();
  });
}
