// Contact: throw the paper plane into the mailbox.
import { C, spring, rnd, clamp } from '../kit.js'; import { blip, drum } from '../audio.js';
export default c => {
  const { T, kit } = c, group = new T.Group(), box = kit.pic('mailbox', 3.5); box.position.set(1.55, -.6, 0); group.add(box); const jolt = { r: 0 };
  const hill = kit.torn([[-4.2, -3], [4.2, -3], [4.2, -2.0], [3, -1.85], [1.5, -2.05], [0, -2.25], [-1.6, -2.05], [-3, -2.2], [-4.2, -2.0]], C.ochre, { d: .2, rim: .07, n: 120 }); hill.position.z = -.5; group.add(hill);
  [[-2.4, 1.7, 1.1], [.2, 2.1, .8], [2.7, 1.75, .9]].forEach(([x, y, s], i) => { const w = kit.torn(Array.from({ length: 60 }, (_, k) => { const a = k / 60 * 6.283, r = 1 + .16 * Math.abs(Math.sin(a * 3.5)); return [Math.cos(a) * .8 * r, Math.sin(a) * .34 * r]; }), [C.cream, 0xffffff, C.cream][i], { d: .06, rim: .04 }); w.position.set(x, y, -.9); w.scale.setScalar(s); w.userData.cl = x; group.add(w); });
  const plane = new T.Group(), tri = (a, b, d, m) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...d], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, .5, 1], 2)); g.computeVertexNormals(); return kit.mesh(g, m); };
  { const w = kit.paper(0xffffff, { side: T.DoubleSide }), s = kit.paper(0xd9cdb0, { side: T.DoubleSide }), y = kit.paper(C.ochre, { side: T.DoubleSide }), nose = [.85, 0, 0]; plane.add(tri(nose, [-.7, .16, .62], [-.6, .06, .08], w), tri(nose, [-.7, .16, -.62], [-.6, .06, -.08], w), tri(nose, [-.6, .06, .08], [-.6, -.3, 0], s), tri(nose, [-.6, .06, -.08], [-.6, -.3, 0], s), tri([.1, .075, .32], [-.7, .165, .62], [-.69, .13, .4], y)); }
  const hold = new T.Group(); hold.add(plane); group.add(hold); const hitP = new T.Mesh(new T.SphereGeometry(.85), new T.MeshBasicMaterial({ visible: false })); hold.add(hitP);
  const trail = Array.from({ length: 26 }, () => { const m = kit.mesh(new T.CylinderGeometry(.035, .035, .02, 10), C.navy); m.rotation.x = Math.PI / 2; m.visible = false; group.add(m); return m; }), bits = Array.from({ length: 26 }, (_, i) => { const m = kit.mesh(new T.BoxGeometry(.16, .11, .01), [C.ochre, C.navy, C.cream, C.cobalt][i % 4]); m.visible = false; group.add(m); return { m }; });
  const HOME = new T.Vector3(-1.75, -.35, .5), SLOT = new T.Vector3(.75, .25, .3), p = HOME.clone(), vel = new T.Vector3(); let state = 'rest', t0 = 0, grab = null, boom = 9, tn = 0, tl = 0, msg = '';
  const show = () => c.panel({ title: state === 'in' ? 'Delivered' : msg || 'Throw the plane into the mailbox', plain: 1, tools: [...(state === 'in' ? [{ id: 'again', t: 'Throw another' }] : [{ id: 'throw', t: 'Throw it for me' }]), { id: 'form', t: 'Write a message', on: 1 }] });
  const pt = ray => { const q = new T.Vector3(); ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 0, 1), -.5), q); return group.worldToLocal(q); };
  const reset = () => { state = 'rest'; p.copy(HOME); vel.set(0, 0, 0); trail.forEach(m => { m.visible = false; }); };
  const fire = v => { state = 'fly'; t0 = 0; vel.copy(v); drum('hat'); msg = ''; };
  const land = () => { state = 'in'; boom = 0; jolt.rV = 5; drum('kick'); [67, 72, 76, 79].forEach((n, i) => setTimeout(() => blip(n), i * 80)); show(); };
  let hist = [];
  return {
    group, shot: { w: 6.6, h: 5.2, bg: 0xdfe7f2, light: 1 }, spin: 0, enter() { reset(); msg = ''; show(); },
    tool(id) { if (id === 'form') return c.form(); if (id === 'again') { reset(); show(); } if (id === 'throw' && state !== 'fly') { reset(); const T1 = 1.15; fire(new T.Vector3((SLOT.x - HOME.x) / T1, (SLOT.y - HOME.y) / T1 + 1.1 * T1, 0)); } },
    press(ray) { if (state === 'fly' || !ray.intersectObject(hitP)[0]) return false; if (state !== 'rest') reset(); grab = pt(ray); hist = [[performance.now(), grab.clone()]]; state = 'held'; return true; },
    move(ray) { if (state !== 'held') return; const q = pt(ray); hist.push([performance.now(), q]); hist = hist.slice(-6); p.set(clamp(q.x, -3.2, .2), clamp(q.y, -1.8, 2), .5); },
    release() { if (state !== 'held') return; const a = hist[0], b = hist.at(-1), d = Math.max(.016, (performance.now() - a[0]) / 1000), v = b[1].clone().sub(a[1]).divideScalar(d); v.z = 0; if (v.length() < 1.2) { msg = 'Drag it and let go while moving'; reset(); return show(); } v.clampLength(0, 8); fire(v); },
    hover: ray => state !== 'fly' && !!ray.intersectObject(hitP)[0],
    frame(t, dt) {
      const sway = c.calm ? 0 : 1; group.children.forEach(o => { if (o.userData.cl !== undefined) o.position.x = o.userData.cl + Math.sin(t * .25 + o.userData.cl) * .25 * sway; });
      if (state === 'fly') { t0 += dt; vel.y -= 2.2 * dt; p.addScaledVector(vel, dt); tl += dt; if (tl > .05) { tl = 0; const m = trail[tn++ % trail.length]; m.visible = true; m.position.copy(p); } if (p.x > .45 && p.x < 1.3 && Math.abs(p.y - SLOT.y) < .75) land(); else if (p.x > 3.6 || p.y < -2.1 || p.x < -4 || p.y > 4) { msg = p.y < -2 ? 'Landed short. Try again' : 'Missed. Try again'; drum('tom', undefined, .4); reset(); show(); } }
      hold.visible = state !== 'in'; hold.position.copy(p); if (state === 'rest') hold.position.y += Math.sin(t * 1.5) * .08 * sway; const a = state === 'fly' ? Math.atan2(vel.y, vel.x) : state === 'held' ? .15 : .12 + Math.sin(t * 1.1) * .05 * sway; hold.rotation.set(.55, 0, a);
      spring(jolt, 'r', 0, dt, 130, 7); box.rotation.z = jolt.r * .25; boom += dt; bits.forEach((b, i) => { if (boom < dt * 1.5) { b.v = new T.Vector3((rnd() - .7) * 3, 1.5 + rnd() * 2.6, rnd()); b.p = SLOT.clone(); } b.m.visible = boom < 1.8 && !!b.p; if (b.m.visible) { b.v.y -= 4.5 * dt; b.p.addScaledVector(b.v, dt); b.m.position.copy(b.p); b.m.rotation.set(t * 4 + i, t * 3 + i, 0); } });
    },
  };
};
