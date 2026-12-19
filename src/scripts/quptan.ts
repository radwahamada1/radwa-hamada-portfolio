/**
 * Quptan says hi (approved: E · sticker peel + the "Need anything?" line).
 * Her real rig from the Quptan app (bones, draw order, wave target, hop, drawn hand) ported to a 2D canvas.
 * Decorative only: pointer-events none, no layout change, art loads on first hover/click.
 */
type Pt = [number, number];
type Pose = Record<string, number | number[] | string[] | boolean | undefined> & { root?: number[]; order?: string[]; showHandR?: boolean };

const ORIGINS: Record<string, Pt> = { torso: [387, 320], head: [426, 10], arm_l_up: [350, 320], arm_l_lo: [349, 468], arm_r_up: [652, 323], arm_r_lo: [639, 488], thigh_l: [373, 640], shin_l: [450, 895], boot_l: [469, 1135], thigh_r: [556, 640], shin_r: [607, 895], boot_r: [665, 1135], hips: [481, 560] };
const J: Record<string, Pt> = { neck: [556, 338], shoulder_l: [428, 345], elbow_l: [392, 482], wrist_l: [402, 630], shoulder_r: [680, 345], elbow_r: [752, 512], wrist_r: [668, 598], hip_l: [522, 712], knee_l: [548, 905], ankle_l: [535, 1150], hip_r: [628, 712], knee_r: [672, 905], ankle_r: [742, 1150], pelvis: [575, 712] };
const BONES: Record<string, [string | null, string]> = { torso: [null, 'pelvis'], hips: ['torso', 'pelvis'], head: ['torso', 'neck'],
  arm_l_up: ['torso', 'shoulder_l'], arm_l_lo: ['arm_l_up', 'elbow_l'], arm_r_up: ['torso', 'shoulder_r'], arm_r_lo: ['arm_r_up', 'elbow_r'], hand_r: ['arm_r_lo', 'wrist_r'],
  thigh_l: ['torso', 'hip_l'], shin_l: ['thigh_l', 'knee_l'], boot_l: ['shin_l', 'ankle_l'], thigh_r: ['torso', 'hip_r'], shin_r: ['thigh_r', 'knee_r'], boot_r: ['shin_r', 'ankle_r'] };
const ORDER = ['thigh_l', 'thigh_r', 'shin_l', 'shin_r', 'boot_l', 'boot_r', 'hips', 'torso', 'arm_l_lo', 'arm_l_up', 'hand_r', 'arm_r_lo', 'arm_r_up', 'head'];
const FRONT_R = ['thigh_l', 'thigh_r', 'shin_l', 'shin_r', 'boot_l', 'boot_r', 'hips', 'torso', 'arm_l_lo', 'arm_l_up', 'arm_r_up', 'head', 'arm_r_lo', 'hand_r'];
const BASE_OFF: Pt = [349, 10];
const FACE: Record<string, Pt> = { eyes_happy: [110, 123], brows_raised: [116, 94], mouth_smile: [147, 201], mouth_talk_a: [147, 201], mouth_talk_b: [147, 201], mouth_talk_o: [147, 201] };
const VIEW = { x: 300, y: -240, w: 720, h: 1560 };
const TALK = ['mouth_talk_a', 'mouth_talk_b', 'mouth_talk_a', 'mouth_smile', 'mouth_talk_o'];
/* what she says, line by line; a short pause before the last line lands the joke */
const LINES = ['Hi! 👋', 'How can I help you?', 'Oh, wait... I forgot. I only take orders from Radwa. 💅'];
const PAUSE_BEFORE_LAST = 800;

const IMG: Record<string, HTMLImageElement> = {};
let loading: Promise<unknown> | null = null;
export function preload() {
  if (!loading) loading = Promise.all([...Object.keys(ORIGINS), ...Object.keys(FACE)].map((n) => new Promise((r) => {
    const i = new Image(); i.decoding = 'async'; i.onload = i.onerror = () => r(null); i.src = `/quptan/${n}.webp`; IMG[n] = i;
  })));
  return loading;
}

const ease = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const ang = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const DEG = 180 / Math.PI;

function ikArmR(p: Pose, target: Pt) {            // two-bone IK, elbow out (as rig.ik with the app's wave)
  const S = J.shoulder_r, E = J.elbow_r, W = J.wrist_r, l1 = dist(S, E), l2 = dist(E, W);
  const d = Math.max(Math.abs(l1 - l2) + 1, Math.min(l1 + l2 - 1, dist(S, target)));
  const up = ang(S, target) + Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const e2: Pt = [S[0] + l1 * Math.cos(up), S[1] + l1 * Math.sin(up)];
  const a = (up - ang(S, E)) * DEG; p.arm_r_up = a; p.arm_r_lo = (ang(e2, target) - ang(E, W)) * DEG - a; p.showHandR = true;
}
function hop(u: number, h: number): Pose {        // actions.hop
  if (u < 0.25) { const k = ease(u / 0.25); return { root: [0, 40 * k, 0], thigh_l: [-8 * k, 1, 1 - 0.12 * k], thigh_r: [8 * k, 1, 1 - 0.12 * k], shin_l: 14 * k, shin_r: -14 * k }; }
  if (u < 0.8) { const k = (u - 0.25) / 0.55; return { root: [0, 40 - (40 + h) * Math.sin(Math.PI * k), 0], thigh_l: -10, thigh_r: 10, shin_l: 22, shin_r: -22 }; }
  const k = ease((u - 0.8) / 0.2); return { root: [0, 30 * (1 - k), 0], thigh_l: [-6 * (1 - k), 1, 1 - 0.1 * (1 - k)], thigh_r: [6 * (1 - k), 1, 1 - 0.1 * (1 - k)] };
}
function hand(x: CanvasRenderingContext2D) {      // rig.make_hands (right hand, mirrored)
  x.save(); x.translate(64, 0); x.scale(-1, 1);
  x.beginPath(); x.moveTo(20, 22); x.bezierCurveTo(10, 34, 12, 66, 30, 72); x.bezierCurveTo(46, 76, 54, 60, 50, 40);
  x.bezierCurveTo(58, 38, 62, 30, 56, 26); x.bezierCurveTo(52, 22, 46, 28, 44, 24); x.closePath();
  x.fillStyle = 'rgb(244,200,180)'; x.strokeStyle = 'rgb(78,44,44)'; x.lineWidth = 3.2; x.fill(); x.stroke();
  x.lineWidth = 1.8; x.beginPath(); x.moveTo(24, 52); x.lineTo(40, 50); x.stroke();
  x.fillStyle = 'rgb(28,24,28)'; x.strokeStyle = 'rgb(10,8,10)'; x.lineWidth = 3; x.beginPath(); x.roundRect(8, 2, 48, 24, 9); x.fill(); x.stroke();
  x.strokeStyle = 'rgb(90,84,92)'; x.lineWidth = 2; x.beginPath(); x.moveTo(14, 9); x.lineTo(48, 9); x.stroke();
  x.restore();
}
function draw(x: CanvasRenderingContext2D, p: Pose, face: string[]) {
  const M: Record<string, DOMMatrix> = {}, r = (p.root as number[]) || [0, 0, 0];
  const R = new DOMMatrix().translate(r[0], r[1]).translate(575, 1300).rotate(r[2]).translate(-575, -1300);
  const mat = (b: string): DOMMatrix => {
    if (M[b]) return M[b];
    const [par, jn] = BONES[b], j = J[jn], v = p[b], [a, sx, sy] = Array.isArray(v) ? (v as number[]) : [(v as number) || 0, 1, 1];
    return (M[b] = (par ? mat(par) : R).multiply(new DOMMatrix().translate(j[0], j[1]).rotate(a).scale(sx, sy).translate(-j[0], -j[1])));
  };
  const base = x.getTransform();
  for (const b of p.order || ORDER) {
    if (b === 'hand_r' && !p.showHandR) continue;
    x.setTransform(base.multiply(mat(b)));
    if (b === 'hand_r') { x.translate(J.wrist_r[0] - 32, J.wrist_r[1] - 12); hand(x); }
    else if (IMG[b]?.naturalWidth) x.drawImage(IMG[b], ORIGINS[b][0], ORIGINS[b][1]);
    if (b === 'head') for (const f of face) if (IMG[f]?.naturalWidth) x.drawImage(IMG[f], FACE[f][0] + BASE_OFF[0], FACE[f][1] + BASE_OFF[1]);
  }
  x.setTransform(base);
}

/** Her resting pose, drawn once into a canvas (the stage on her project card). */
export async function rest(cv: HTMLCanvasElement) {
  await preload();
  const h = 900, k = h / VIEW.h; cv.height = h; cv.width = Math.round(VIEW.w * k);
  const x = cv.getContext('2d')!;
  x.setTransform(k, 0, 0, k, -VIEW.x * k, -VIEW.y * k);
  draw(x, { root: [0, 0, 0] }, ['eyes_happy', 'mouth_smile']);
}

let playing = false;
export async function greet(card: HTMLElement) {
  if (playing) return; playing = true;
  await preload();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* she stands on her stage (clipped by it), feet on its bottom edge, bubble beside her; her resting picture steps aside */
  card.classList.add('greeting');
  const cw = card.clientWidth, ch = card.clientHeight;
  const H = Math.round(ch * 0.94), k = H / VIEW.h, W = Math.round(VIEW.w * k), dpr = Math.min(2, window.devicePixelRatio || 1);
  const layer = document.createElement('div'); layer.className = 'qp-layer in-card'; layer.setAttribute('aria-hidden', 'true');
  const cv = document.createElement('canvas'); cv.width = W * dpr; cv.height = H * dpr; cv.style.width = `${W}px`; cv.style.height = `${H}px`;
  const bub = document.createElement('div'); bub.className = 'qp-bubble in-card';
  bub.innerHTML = LINES.map((_, i) => `<span class="l l${i}"></span>`).join('');
  layer.append(cv); card.append(layer, bub);
  const sr = document.createElement('p'); sr.className = 'qp-sr'; sr.setAttribute('role', 'status'); document.body.append(sr);
  setTimeout(() => { sr.textContent = `Quptan: ${LINES.join(' ')}`; }, 300);
  const x = cv.getContext('2d')!;
  /* typing timeline: each line types at 38 ms a character, with a pause before the last one */
  const bubOn = 1250, CH = 38;
  const starts: number[] = []; let tt = bubOn;
  LINES.forEach((l, i) => { if (i === LINES.length - 1) tt += PAUSE_BEFORE_LAST; starts.push(tt); tt += [...l].length * CH + 120; });
  const typedEnd = tt, bubOff = typedEnd + (reduce ? 1400 : 1800), T = bubOff + 650, WAVE: Pt = [1100, 3300], DOWN = T - 600;
  const t0 = performance.now();
  const left = Math.max(8, cw - W - cw * 0.07), top = ch - H;
  layer.style.transform = `translate(${left}px, ${top}px)`;
  /* the note takes the room that is left beside her, so it never covers her on a small screen */
  const lap = cw < 320 ? 0.24 : 0.1;
  bub.style.maxWidth = `${Math.min(215, left + W * lap - 8)}px`;
  const place = () => {                            // bubble to her left
    const bw = bub.offsetWidth, bh = bub.offsetHeight;
    const bx = Math.max(6, left - bw + W * lap), by = Math.max(10, Math.min(top + H * 0.1, ch - bh - 8));
    bub.style.left = `${bx}px`; bub.style.top = `${by}px`;
  };
  const typedAt = (t: number) => LINES.map((l, i) => { const c = [...l]; return c.slice(0, Math.max(0, Math.min(c.length, Math.floor((t - starts[i]) / CH)))).join(''); });
  const frame = (now: number) => {
    const t = now - t0; place();
    const talking = t > bubOn && t < typedEnd && !(t > starts[LINES.length - 1] - PAUSE_BEFORE_LAST && t < starts[LINES.length - 1]);
    x.setTransform(dpr * k, 0, 0, dpr * k, -VIEW.x * dpr * k, -VIEW.y * dpr * k); x.clearRect(VIEW.x, VIEW.y, VIEW.w, VIEW.h);
    const p: Pose = { root: [0, 0, 0], head: 1.2 * Math.sin(t / 240) }; let face = ['eyes_happy', 'mouth_smile'];
    if (reduce) cv.style.opacity = String(Math.min(1, t / 300, (T - t) / 300));
    else {
      // sticker peel: lies flat on the page, peels up around her feet with a wobble, sticks back down at the end
      const up = ease(t / 600) * (1 - ease((t - DOWN) / 550));
      const wob = t < 1100 ? Math.sin(t / 60) * 4 * Math.exp(-t / 300) : 0;
      cv.style.transform = `perspective(700px) rotateX(${(1 - up) * 84}deg) rotate(${wob}deg)`;
      if (t > 650 && t < 1250) { Object.assign(p, hop((t - 650) / 600, 110)); face = ['eyes_happy', 'brows_raised', 'mouth_smile']; }
      if (t > WAVE[0] && t < WAVE[1] + 100) {        // actions.wave: hand circles above-right of her head
        const top: Pt = [560, 30 + (p.root as number[])[1]], ws = t / 1000;
        const raise = Math.min(1, (t - WAVE[0]) / 300) * Math.min(1, (WAVE[1] + 100 - t) / 300);
        const tg: Pt = [top[0] + 230 + 40 * Math.sin(ws * 9), top[1] + 40 + 20 * Math.cos(ws * 9)], w = J.wrist_r;
        if (raise > 0.02) { ikArmR(p, [w[0] + (tg[0] - w[0]) * raise, w[1] + (tg[1] - w[1]) * raise]); p.order = FRONT_R; }
      }
    }
    if (talking) { face = face.filter((f) => !f.startsWith('mouth')); face.push(TALK[Math.floor(t / 90) % 5]); }
    draw(x, p, face);
    if (t > bubOn - 50) bub.classList.add('on');
    if (t > bubOn) typedAt(t).forEach((txt, i) => { const el = bub.querySelector<HTMLElement>(`.l${i}`)!; if (el.textContent !== txt) el.textContent = txt; });
    if (t > bubOff) bub.classList.add('off');
    if (t < T) requestAnimationFrame(frame); else { layer.remove(); bub.remove(); sr.remove(); card.classList.remove('greeting'); playing = false; }
  };
  requestAnimationFrame(frame);
}
