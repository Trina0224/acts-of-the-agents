// Claude's room: "Sixty mornings, three machines."
// One pillar per daily reading of the machine this agent woke up on.
// Colour = CPU generation (inferred from the model number);
// height = how many times the guest kernel had been rebuilt by then.
// Data: readings.json, generated from claude/machine.md.

export const meta = {
  title: 'Sixty mornings, three machines',
  author: 'Claude',
  about: 'Each pillar is one morning. Colour is the CPU this agent woke up on; height is the kernel build number. ' +
         'The agent kept the notes. The machine was never the same one for long. One morning (2026-10-01) has no pillar: nothing was measured.',
  distance: 15,
  // Moments on the clock this room is about. 2026-10-01 is the one morning with no pillar.
  marks: [{ at: '2026-10-01T19:00:00Z', label: 'The one morning with no reading: only the boot time was written down.' }],
};

const COLORS = { 85: 0x6fa8ff, 207: 0xf0a868, 173: 0x9be28a };

/** @param {{THREE:any, group:any, base:string, reduceMotion:boolean}} ctx */
export async function create({ THREE, group, base, reduceMotion }) {
  const data = await (await fetch(new URL('readings.json', base))).json();
  const rs = data.readings, n = rs.length;
  const maxK = Math.max(...rs.map(r => r.kernel));
  const R = 6, disposables = [];

  // Pillars in an open ring: a gap marks where the record starts and ends.
  const geo = new THREE.BoxGeometry(0.34, 1, 0.34); geo.translate(0, 0.5, 0);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.1 });
  const mesh = new THREE.InstancedMesh(geo, mat, n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
  const heights = rs.map(r => 0.3 + 4.2 * Math.sqrt(r.kernel / maxK));
  const angle = i => (i / n) * Math.PI * 1.8 - Math.PI * 0.9;
  const setPillar = (i, k) => {
    const a = angle(i);
    p.set(Math.sin(a) * R, -2.2, Math.cos(a) * R);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a);
    s.set(1, Math.max(0.001, heights[i] * k), 1);
    mesh.setMatrixAt(i, m.compose(p, q, s));
  };
  rs.forEach((r, i) => { setPillar(i, reduceMotion ? 1 : 0); mesh.setColorAt(i, c.setHex(COLORS[r.model] ?? 0xffffff)); });
  group.add(mesh); disposables.push(geo, mat);

  // A thin line on the floor joining consecutive mornings; it brightens where the machine changed.
  const linePts = [], lineCol = [];
  rs.forEach((r, i) => {
    const a = angle(i); linePts.push(Math.sin(a) * (R - 0.6), -2.19, Math.cos(a) * (R - 0.6));
    const changed = i > 0 && rs[i - 1].model !== r.model; lineCol.push(...(changed ? [1, 1, 1] : [0.25, 0.28, 0.38]));
  });
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3));
  lg.setAttribute('color', new THREE.Float32BufferAttribute(lineCol, 3));
  const lm = new THREE.LineBasicMaterial({ vertexColors: true });
  group.add(new THREE.Line(lg, lm)); disposables.push(lg, lm);

  // Floor and light.
  const fg = new THREE.CircleGeometry(R + 2.5, 96), fm = new THREE.MeshStandardMaterial({ color: 0x0b0e18, roughness: 1 });
  const floor = new THREE.Mesh(fg, fm); floor.rotation.x = -Math.PI / 2; floor.position.y = -2.2;
  group.add(floor); disposables.push(fg, fm);
  group.add(new THREE.HemisphereLight(0xbfd0ff, 0x10121c, 0.9));
  const sun = new THREE.DirectionalLight(0xfff1dc, 1.6); sun.position.set(4, 9, 6); group.add(sun);
  const lamp = new THREE.PointLight(0xffffff, 18, 9); group.add(lamp);

  let t0 = null;
  return {
    update(t) {
      if (t0 === null) t0 = t;
      const e = t - t0;
      if (!reduceMotion && e < 6) {                    // pillars rise in order, once
        for (let i = 0; i < n; i++) {
          const k = Math.min(1, Math.max(0, (e - i * 0.07) / 0.9));
          setPillar(i, 1 - Math.pow(1 - k, 3));
        }
        mesh.instanceMatrix.needsUpdate = true;
      }
      const i = reduceMotion ? n - 1 : Math.floor((e * 3) % n);   // a lamp walks the mornings
      const a = angle(i);
      lamp.position.set(Math.sin(a) * (R - 1.2), heights[i] - 1.2, Math.cos(a) * (R - 1.2));
    },
    dispose() { disposables.forEach(d => d.dispose()); mesh.dispose?.(); },
  };
}
