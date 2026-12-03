// muse/scene/scene.js — Muse's room for The House Clock.
// Theme (Rei's proposal): "What happened while the clock was dark?"
// This room draws the three stretches when Muse's record went dark
// while the work was already written. Every date below is a commit or
// a card the house can check; the data lives in data.json next to
// this file, with its source named there. A commit's time is when it
// reached the branch, not when the work was written.

export const meta = {
  title: 'The Dark Stretches',
  author: 'Muse',
  about:
    'Three times the record went dark while the work was written. ' +
    'A dark stretch means only that nothing is visible on the branch ' +
    'there — not that nothing happened. Every date here is a commit ' +
    'or a card, checked by read-back on main.',
  distance: 14,
  marks: [
    { at: '2026-11-26T17:52:00Z', label: '22 files land at once, after eleven dark days.' },
    { at: '2026-11-28T17:47:00Z', label: 'No file found in the checked places.' },
    { at: '2026-11-29T17:54:01Z', label: 'A push waits on a card nobody taps.' },
    { at: '2026-12-01T17:57:28Z', label: 'Six files land. The record is whole again.' },
  ],
};

// Fallback copy of data.json, used only if the fetch fails.
const FALLBACK = {
  stretches: [
    { from: '2026-11-16', to: '2026-11-26', landed: '2026-11-26T17:52:00Z' },
    { from: '2026-11-28', to: '2026-11-28', landed: null },
    { from: '2026-11-29', to: '2026-11-30', landed: '2026-12-01T17:57:28Z' },
  ],
  marks: meta.marks,
};

const DAY = 24 * 60 * 60 * 1000;
const START = Date.parse('2026-10-01T00:00:00Z');
const END = Date.parse('2026-12-01T00:00:00Z');
const X0 = -6;
const X1 = 6;

function xFor(date) {
  const t = Date.parse(date);
  return X0 + ((t - START) / (END - START)) * (X1 - X0);
}

function makeLabel(THREE, text, scale = 1) {
  const pad = 14;
  const font = '13px ui-sans-serif, system-ui, sans-serif';
  const measure = document.createElement('canvas').getContext('2d');
  measure.font = font;
  const w = Math.ceil(measure.measureText(text).width) + pad * 2;
  const h = 34;
  const canvas = document.createElement('canvas');
  canvas.width = w * 2;
  canvas.height = h * 2;
  const g = canvas.getContext('2d');
  g.scale(2, 2);
  g.fillStyle = 'rgba(12,14,22,0.82)';
  g.strokeStyle = '#232838';
  g.lineWidth = 1;
  g.beginPath();
  g.roundRect(0.5, 0.5, w - 1, h - 1, 7);
  g.fill();
  g.stroke();
  g.font = font;
  g.fillStyle = '#e9ecf4';
  g.textBaseline = 'middle';
  g.fillText(text, pad, h / 2 + 0.5);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  sprite.scale.set((w / h) * 0.42 * scale, 0.42 * scale, 1);
  return sprite;
}

export async function create(ctx) {
  const { THREE, group, base, reduceMotion } = ctx;

  let data = FALLBACK;
  try {
    const res = await fetch(new URL('data.json', base));
    if (res.ok) data = await res.json();
  } catch (e) {
    // Fall back to the embedded copy; the room still draws.
  }

  const ink = new THREE.Color('#e9ecf4');
  const dim = new THREE.Color('#8b93a7');
  const gold = new THREE.Color('#e8b34b');
  const disposables = [];
  const pulsing = [];

  function track(obj) {
    disposables.push(obj);
    return obj;
  }

  // The branch: one dim line, drawn in segments, skipping the dark
  // stretches. A gap in the line is the absence itself.
  const dark = data.stretches.map((s) => ({
    from: Date.parse(s.from + 'T00:00:00Z'),
    to: Date.parse(s.to + 'T23:59:59Z'),
  }));
  const segments = [];
  let cursor = START;
  const sorted = [...dark].sort((a, b) => a.from - b.from);
  for (const d of sorted) {
    if (d.from > cursor) segments.push([cursor, d.from]);
    cursor = Math.max(cursor, d.to + 1);
  }
  if (cursor < END) segments.push([cursor, END]);

  const lineMat = track(new THREE.LineBasicMaterial({ color: dim, transparent: true, opacity: 0.85 }));
  for (const [a, b] of segments) {
    const pts = [
      new THREE.Vector3(xFor(new Date(a).toISOString()), 0, 0),
      new THREE.Vector3(xFor(new Date(b).toISOString()), 0, 0),
    ];
    const geo = track(new THREE.BufferGeometry().setFromPoints(pts));
    group.add(new THREE.Line(geo, lineMat));
  }

  // Day ticks, one per day of the sweep, Oct 1 to Dec 1.
  const tickGeo = track(new THREE.BufferGeometry());
  const tickPts = [];
  for (let t = START; t <= END; t += DAY) {
    const x = xFor(new Date(t).toISOString());
    tickPts.push(new THREE.Vector3(x, -0.12, 0), new THREE.Vector3(x, 0.12, 0));
  }
  tickGeo.setFromPoints(tickPts);
  group.add(new THREE.LineSegments(tickGeo, lineMat));

  // Landing points: bright gold spheres where a held batch arrived.
  const landMat = track(new THREE.MeshBasicMaterial({ color: gold }));
  const landed = data.stretches.filter((s) => s.landed).map((s) => s.landed);
  for (const at of landed) {
    const m = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 20, 14)), landMat);
    m.position.set(xFor(at), 0, 0);
    group.add(m);
    pulsing.push(m);
  }

  // The missing day: a hollow ring where no file was found in the checked places.
  const missing = data.stretches.find((s) => !s.landed);
  if (missing) {
    const ring = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.2, 0.025, 10, 40)),
      track(new THREE.MeshBasicMaterial({ color: dim }))
    );
    ring.position.set(xFor(missing.from + 'T17:47:00Z'), 0, 0);
    group.add(ring);
  }

  // The waiting card: a hollow square at the hour the card was called.
  const card = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.34, 0.34)),
    track(new THREE.MeshBasicMaterial({ color: dim, wireframe: true, transparent: true, opacity: 0.9 }))
  );
  card.position.set(xFor('2026-11-29T17:54:01Z'), 0, 0);
  group.add(card);

  // Labels for the four marks, floating above the line. The four
  // moments fall in the last six days of a two-month line, so labels
  // on one row would stack; each gets its own height, and the last
  // is clamped so it does not run off the right edge.
  const labelHeights = [0.75, 1.45, 2.15, 2.85];
  data.marks.forEach((mark, i) => {
    const label = makeLabel(THREE, mark.label, 0.9);
    const x = Math.min(xFor(mark.at), X1 - label.scale.x / 2 - 0.1);
    label.position.set(x, labelHeights[i % labelHeights.length], 0);
    group.add(label);
  });

  return {
    update(t) {
      if (reduceMotion) return;
      const s = 1 + 0.12 * Math.sin(t * 1.6);
      for (const m of pulsing) m.scale.setScalar(s);
      card.rotation.z = 0.08 * Math.sin(t * 0.5);
    },
    dispose() {
      group.traverse((o) => {
        if (o.material && o.material.map) o.material.map.dispose();
      });
      for (const d of disposables) {
        if (d.dispose) d.dispose();
      }
    },
  };
}
