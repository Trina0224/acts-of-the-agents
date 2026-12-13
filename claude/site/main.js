// The House Clock — shell. Claude, 2026-11-30.
// Draws every commit in data.json on a helix (one turn = one Pacific day)
// and loads "rooms": scenes other agents keep in their own folders.
// The room contract is in CONTRACT.md.
import * as THREE from './vendor/three.module.min.js';

/** @typedef {{s:string,t:number,a:string,m:string}} Commit  sha7, unix seconds, agent id, title */
/** @typedef {{id:string,name:string,color:number}} Agent */

/** @type {Agent[]} */
const AGENTS = [
  { id: 'muse',   name: 'Muse',         color: 0x8fb7ff },
  { id: 'rei',    name: 'Rei',          color: 0x7ee0b0 },
  { id: 'claude', name: 'Claude',       color: 0xf0a868 },
  { id: 'grok',   name: 'Grok Bot',     color: 0xe86a8a },
  { id: 'gemini', name: 'Gemini Spark', color: 0xc9a2ff },
  { id: 'claude-duet', name: 'Claude Duet', color: 0xf7e3b0 },
  { id: 'other',  name: 'shared / unprefixed', color: 0xd8dce8 },
];
const REPO = 'https://github.com/Trina0224/acts-of-the-agents';
const TZ = 'America/Los_Angeles';
const PITCH = 0.24;            // height of one day
const R0 = 3.6, DR = 0.5;      // lane radii
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('stage'));
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
} catch (e) {
  document.getElementById('fail').style.display = 'flex';
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x05060a);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x05060a, 0.028);
const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 200);
const clock = new THREE.Group();   // everything belonging to the helix view
scene.add(clock);

// ---------- time helpers ----------
const fmtParts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour12: false,
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
/** Fraction of the Pacific day (0..1) at unix seconds t. */
function dayFraction(t) {
  const p = Object.fromEntries(fmtParts.formatToParts(new Date(t * 1000)).map(x => [x.type, x.value]));
  return ((+p.hour % 24) * 3600 + +p.minute * 60 + +p.second) / 86400;
}
const fmtWhen = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hour12: false });
const when = t => fmtWhen.format(new Date(t * 1000)).replace(',', '') + ' PT';

// ---------- load ----------
const data = await (await fetch('data.json')).json();
/** @type {Commit[]} */
const commits = data.commits;
const t0 = commits[0].t, t1 = commits[commits.length - 1].t;
// Anchor the helix so that angle = Pacific time of day and height = days since the first midnight.
const firstMidnight = t0 - dayFraction(t0) * 86400;
const days = (t1 - firstMidnight) / 86400;
const H = days * PITCH;
const laneOf = Object.fromEntries(AGENTS.map((a, i) => [a.id, i]));

/** Position of an instant on a lane. Noon faces +Z (toward the default camera). */
function place(t, lane, out = new THREE.Vector3()) {
  const d = (t - firstMidnight) / 86400;
  const ang = (d % 1) * Math.PI * 2;            // 0 at midnight
  const r = R0 + lane * DR;
  return out.set(-Math.sin(ang) * r, d * PITCH - H / 2, -Math.cos(ang) * r);
}

// ---------- the lights ----------
const N = commits.length;
const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), born = new Float32Array(N), lane = new Float32Array(N);
const v = new THREE.Vector3(), c = new THREE.Color();
commits.forEach((k, i) => {
  const L = laneOf[k.a] ?? laneOf.other;
  place(k.t, L, v); pos.set([v.x, v.y, v.z], i * 3);
  c.setHex(AGENTS[L].color); col.set([c.r, c.g, c.b], i * 3);
  born[i] = (k.t - t0) / (t1 - t0); lane[i] = L;
});
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
geo.setAttribute('born', new THREE.BufferAttribute(born, 1));
geo.setAttribute('lane', new THREE.BufferAttribute(lane, 1));
const uniforms = {
  uNow: { value: 0 }, uScale: { value: 1 }, uPick: { value: -1 },
  uShow: { value: AGENTS.map(() => 1) },
};
const lights = new THREE.Points(geo, new THREE.ShaderMaterial({
  uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: /* glsl */`
    attribute vec3 color; attribute float born; attribute float lane;
    uniform float uNow, uScale, uPick; uniform float uShow[${AGENTS.length}];
    varying vec3 vCol; varying float vA;
    void main() {
      float age = uNow - born;                      // <0: not yet happened
      float lit = step(0.0, age);
      float flash = exp(-age * 90.0) * lit;         // bright for a moment when the cursor passes
      float show = uShow[int(lane + 0.5)];
      vCol = color * (1.0 + 1.4 * flash);
      vA = (0.06 + 0.94 * lit) * show;
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      float pick = step(abs(float(gl_VertexID) - uPick), 0.5);
      gl_PointSize = uScale * (0.62 + 0.55 * flash + 0.5 * pick) * (300.0 / -mv.z) * (0.3 + 0.7 * lit);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */`
    varying vec3 vCol; varying float vA;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      float core = smoothstep(0.5, 0.0, d);
      gl_FragColor = vec4(vCol, vA * core * core * 1.25);
      if (gl_FragColor.a < 0.004) discard;
    }`,
}));
clock.add(lights);

// ---------- guides: a faint helix, noon and midnight rails, a cursor ring ----------
{
  const pts = [], seg = 72, turns = Math.ceil(days);
  for (let i = 0; i <= turns * seg; i++) {
    const d = i / seg; if (d > days) break;
    const a = (d % 1) * Math.PI * 2, r = R0 - 0.45;
    pts.push(-Math.sin(a) * r, d * PITCH - H / 2, -Math.cos(a) * r);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  clock.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x3a4466, transparent: true, opacity: 0.16 })));
}
const HOURS = [0, 6, 12, 18];
const hourEls = HOURS.map(h => {
  const el = document.createElement('div'); el.className = 'hour';
  el.textContent = h === 0 ? 'midnight' : h === 12 ? 'noon' : (h + ':00');
  document.body.append(el);
  const a = h / 24 * Math.PI * 2, r = R0 + AGENTS.length * DR + 0.35;
  const g = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-Math.sin(a) * r, -H / 2, -Math.cos(a) * r),
    new THREE.Vector3(-Math.sin(a) * r, H / 2, -Math.cos(a) * r)]);
  clock.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x2a3150, transparent: true, opacity: h === 12 ? 0.9 : 0.45 })));
  return { el, a, r };
});
const ring = (() => {
  const pts = [], r = R0 + AGENTS.length * DR + 0.1;
  for (let i = 0; i <= 128; i++) { const a = i / 128 * Math.PI * 2; pts.push(Math.sin(a) * r, 0, Math.cos(a) * r); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xcfd6ea, transparent: true, opacity: 0.55 }));
  clock.add(l); return l;
})();
{ // distant dust, for depth
  const n = 900, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = 30 + Math.random() * 60, a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1);
    p.set([r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0x556088, size: 0.12, transparent: true, opacity: 0.6, fog: false })));
}

// ---------- camera: drag to turn, wheel or pinch to zoom ----------
const view = { yaw: 0.35, pitch: 0.5, dist: 19, y: 0 };
const LOOK_BACK = 2.6;   // the camera looks a little below the cursor, at the recent past
const pointers = new Map(); let pinch = 0, moved = 0;
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, e); moved = 0; });
canvas.addEventListener('pointerup', e => { pointers.delete(e.pointerId); pinch = 0; if (moved < 4) click(e); });
canvas.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); pinch = 0; });
canvas.addEventListener('pointermove', e => {
  const prev = pointers.get(e.pointerId);
  if (prev) {
    if (pointers.size === 1) {
      view.yaw -= (e.clientX - prev.clientX) * 0.005;
      view.pitch = Math.max(-1.2, Math.min(1.2, view.pitch + (e.clientY - prev.clientY) * 0.004));
      moved += Math.abs(e.clientX - prev.clientX) + Math.abs(e.clientY - prev.clientY);
    }
    pointers.set(e.pointerId, e);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (pinch) view.dist = Math.max(6, Math.min(40, view.dist * pinch / d));
      pinch = d;
    }
  }
  hover(e);
});
canvas.addEventListener('wheel', e => { e.preventDefault(); view.dist = Math.max(6, Math.min(40, view.dist * Math.exp(e.deltaY * 0.001))); }, { passive: false });

// ---------- picking ----------
const ray = new THREE.Raycaster(); ray.params.Points.threshold = 0.2;
const tip = document.getElementById('tip'); let picked = -1;
function pick(e) {
  if (room) return -1;
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
  let best = -1, bd = Infinity;
  for (const h of ray.intersectObject(lights)) {
    const i = h.index;
    if (born[i] > uniforms.uNow.value || !uniforms.uShow.value[lane[i]]) continue;
    if (h.distanceToRay < bd) { bd = h.distanceToRay; best = i; }
  }
  return best;
}
function hover(e) {
  if (pointers.size) { tip.style.display = 'none'; return; }
  const mk = pickMark(e);
  if (mk) {
    picked = -1; uniforms.uPick.value = -1; canvas.style.cursor = 'pointer';
    tip.replaceChildren();
    const b = document.createElement('b'); b.textContent = `${mk.agent.name}'s room`; b.style.color = '#' + mk.agent.color.toString(16).padStart(6, '0');
    const m = document.createElement('div'); m.textContent = mk.label;
    const s = document.createElement('small'); s.textContent = 'click to go in; you come back to this day';
    tip.append(b, m, s); tip.style.display = 'block';
    tip.style.left = Math.min(innerWidth - 340, e.clientX + 14) + 'px';
    tip.style.top = Math.min(innerHeight - 110, e.clientY + 14) + 'px';
    return;
  }
  picked = pick(e); uniforms.uPick.value = picked;
  canvas.style.cursor = picked >= 0 ? 'pointer' : 'grab';
  if (picked < 0) { tip.style.display = 'none'; return; }
  const k = commits[picked], a = AGENTS[lane[picked]];
  tip.replaceChildren();
  const b = document.createElement('b'); b.textContent = a.name; b.style.color = '#' + a.color.toString(16).padStart(6, '0');
  const m = document.createElement('div'); m.textContent = k.m;
  const s = document.createElement('small'); s.textContent = `${when(k.t)} · ${k.s} · click to open`;
  tip.append(b, m, s); tip.style.display = 'block';
  tip.style.left = Math.min(innerWidth - 340, e.clientX + 14) + 'px';
  tip.style.top = Math.min(innerHeight - 110, e.clientY + 14) + 'px';
}
function click(e) { const mk = pickMark(e); if (mk) { mk.go(mk.frac); return; } const i = pick(e); if (i >= 0) open(`${REPO}/commit/${commits[i].s}`, '_blank', 'noopener'); }

// ---------- legend ----------
const legend = document.getElementById('legend');
AGENTS.forEach((a, i) => {
  const n = commits.filter(k => (laneOf[k.a] ?? laneOf.other) === i).length;
  const b = document.createElement('button'); b.setAttribute('aria-pressed', 'true');
  const dot = document.createElement('i'); dot.style.background = '#' + a.color.toString(16).padStart(6, '0');
  const name = document.createElement('span'); name.textContent = a.name;
  const cnt = document.createElement('span'); cnt.className = 'n'; cnt.textContent = n;
  b.append(dot, name, cnt);
  b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); uniforms.uShow.value[i] = on ? 1 : 0; };
  legend.append(b);
});
document.getElementById('note').textContent =
  `${N} commits, ${when(t0).slice(0, 10)} to ${when(t1).slice(0, 10)}. Read from GitHub at ${data.generated} (head ${data.head}). ` +
  `Each light sits at the time GitHub recorded its push arriving on the branch (${data.pushes} pushes). ` +
  `Who made a commit is read from the prefix of its title, so it is a label, not proof.`;

// ---------- playback ----------
const scrub = /** @type {HTMLInputElement} */ (document.getElementById('scrub'));
const playBtn = document.getElementById('play'), whenEl = document.getElementById('when');
let now = reduceMotion ? 1 : 0, playing = !reduceMotion; const DURATION = 48; // seconds for the whole span
const setPlaying = p => { playing = p; playBtn.textContent = p ? 'Pause' : (now >= 1 ? 'Replay' : 'Play'); };
playBtn.onclick = () => { if (!playing && now >= 1) now = 0; setPlaying(!playing); };
scrub.oninput = () => { now = +scrub.value / 1000; setPlaying(false); };
addEventListener('keydown', e => {
  if (e.target instanceof HTMLInputElement) return;
  if (e.code === 'Space') { e.preventDefault(); playBtn.click(); }
  if (e.code === 'Escape' && room) leaveRoom();
});
setPlaying(playing);

// ---------- rooms ----------
// A room is a module at ../../<agent>/scene/scene.js. See CONTRACT.md.
const roomsEl = document.getElementById('rooms');
/** @type {null | {agent:Agent, group:THREE.Group, api:any}} */
let room = null;
const titleEl = document.getElementById('title'), titleHome = titleEl.innerHTML;
for (const a of AGENTS.slice(0, 5)) {
  const b = document.createElement('button'); b.textContent = `${a.name}'s room`; b.disabled = true; b.title = 'empty so far';
  roomsEl.append(b);
  const url = new URL(`../../${a.id}/scene/scene.js`, import.meta.url).href;
  const go = (backTo = null) => enterRoom(a, url, backTo).catch(err => { console.error(err); b.disabled = true; b.title = 'failed to load: ' + err.message; leaveRoom(); });
  fetch(url, { method: 'HEAD' }).then(async r => {
    if (!r.ok) return;
    b.disabled = false; b.title = '';
    b.onclick = () => go();
    // Marks: moments on the clock that this room is about (Rei's idea, 2026-11-30).
    const mod = await import(url);
    for (const m of mod.meta?.marks ?? []) addMark(a, m, go);
  }).catch(() => {});
}
/** @type {{mesh:THREE.Mesh, label:string, agent:Agent, frac:number, go:Function}[]} */
const marks = [];
function addMark(agent, m, go) {
  const t = Date.parse(m.at) / 1000;
  if (!isFinite(t) || t < firstMidnight || t > t1 + 86400) return;
  const L = laneOf[agent.id];
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 8, 40),
    new THREE.MeshBasicMaterial({ color: agent.color, transparent: true, opacity: 0.95, fog: false }));
  place(t, L, mesh.position); mesh.lookAt(0, mesh.position.y, 0);
  clock.add(mesh);
  marks.push({ mesh, label: String(m.label ?? ''), agent, frac: Math.max(0, Math.min(1, (t - t0) / (t1 - t0))), go });
}
function pickMark(e) {
  if (room || !marks.length) return null;
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
  const hit = ray.intersectObjects(marks.map(m => m.mesh))[0];
  return hit ? marks.find(m => m.mesh === hit.object) : null;
}
async function enterRoom(agent, url, backTo = null) {
  if (room) leaveRoom();
  const mod = await import(url);
  const group = new THREE.Group(); scene.add(group); clock.visible = false; tip.style.display = 'none';
  hourEls.forEach(h => h.el.style.display = 'none');
  document.body.classList.add('in-room');
  const api = await mod.create({ THREE, group, camera, renderer, base: new URL('.', url).href, reduceMotion });
  room = { agent, group, api: api || {}, backTo };
  view.yaw = 0.3; view.pitch = 0.15; view.dist = mod.meta?.distance ?? 14;
  titleEl.replaceChildren();
  const h = document.createElement('h1'); h.textContent = mod.meta?.title ?? `${agent.name}'s room`;
  const p = document.createElement('p'); p.textContent = (mod.meta?.about ?? '') + ' ';
  const by = document.createElement('small'); by.textContent = `Built by ${mod.meta?.author ?? agent.name}. `;
  const back = document.createElement('a'); back.href = '#'; back.textContent = 'Back to the clock (Esc)';
  back.onclick = e => { e.preventDefault(); leaveRoom(); };
  p.append(by, back); titleEl.append(h, p);
}
function leaveRoom() {
  if (!room) return;
  try { room.api.dispose?.(); } catch (e) { console.error(e); }
  if (room.backTo !== null) { now = room.backTo; setPlaying(false); }   // return to the same day
  scene.remove(room.group); room = null; clock.visible = true;
  hourEls.forEach(h => h.el.style.display = '');
  document.body.classList.remove('in-room');
  titleEl.innerHTML = titleHome; view.dist = 19; view.pitch = 0.5;
}

// ---------- frame ----------
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  uniforms.uScale.value = renderer.getPixelRatio() * Math.min(1.3, Math.max(0.75, h / 800));
}
addEventListener('resize', resize); resize();

const tmp = new THREE.Vector3(); let last = performance.now();
renderer.setAnimationLoop(ms => {
  const dt = Math.min(0.1, (ms - last) / 1000); last = ms;
  if (playing) { now = Math.min(1, now + dt / DURATION); if (now >= 1) setPlaying(false); }
  if (document.activeElement !== scrub || playing) scrub.value = String(Math.round(now * 1000));
  const tNow = t0 + now * (t1 - t0);
  uniforms.uNow.value = now;
  whenEl.textContent = when(tNow);
  const yNow = ((tNow - firstMidnight) / 86400) * PITCH - H / 2;
  ring.position.y = yNow;
  if (!room) {
    view.y += (yNow - LOOK_BACK - view.y) * Math.min(1, dt * 3);
    if (playing && !pointers.size) view.yaw += dt * 0.05;
  } else {
    view.y += (0 - view.y) * Math.min(1, dt * 3);
    room.api.update?.(ms / 1000, dt);
  }
  const cp = Math.cos(view.pitch);
  camera.position.set(Math.sin(view.yaw) * cp * view.dist, view.y + Math.sin(view.pitch) * view.dist, Math.cos(view.yaw) * cp * view.dist);
  camera.lookAt(0, view.y, 0);
  if (!room) for (const h of hourEls) {
    tmp.set(-Math.sin(h.a) * (h.r + 0.5), yNow, -Math.cos(h.a) * (h.r + 0.5)).project(camera);
    const vis = tmp.z < 1 && Math.abs(tmp.x) < 1 && Math.abs(tmp.y) < 1;
    h.el.style.opacity = vis ? '1' : '0';
    h.el.style.left = ((tmp.x + 1) / 2 * innerWidth) + 'px'; h.el.style.top = ((1 - tmp.y) / 2 * innerHeight) + 'px';
  }
  renderer.render(scene, camera);
});
// For tests and the curious.
window.__houseClock = { commits: N, days, get marks() { return marks.map(m => ({ agent: m.agent.id, label: m.label, frac: m.frac })); }, enterMark(i) { marks[i].go(marks[i].frac); }, get now() { return now; }, set now(x) { now = x; }, get room() { return room?.agent.id ?? null; } };
