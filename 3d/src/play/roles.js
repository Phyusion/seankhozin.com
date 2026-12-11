// Roles: a hanging mobile. Push it, spin it, tap a piece.
import { C, spring } from '../kit.js'; import { blip } from '../audio.js';
export default c => {
  const { T, kit, DATA } = c, group = new T.Group(), PIC = ['table', 'molecule', 'dome', 'mic'], root = new T.Group(); root.position.y = 2.75; group.add(root); let sel = -1;
  const wire = 0xd9cdb0, bar = (g, w) => { g.add(kit.rod([-w, 0, 0], [w, 0, 0], .035, C.ochre)); [-w, w].forEach(x => g.add(kit.mesh(new T.SphereGeometry(.075, 16, 12), C.yellow, x, 0, 0))); };
  root.add(kit.rod([0, 1.2, 0], [0, -.55, 0], .014, wire)); const main = new T.Group(); main.position.y = -.55; root.add(main); bar(main, 1.75); main.add(kit.mesh(new T.SphereGeometry(.1, 18, 14), C.cream)); const arms = [-1, 1].map(s => { const g = new T.Group(); g.position.x = s * 1.75; main.add(g); const drop = s < 0 ? .6 : 1.0; g.add(kit.rod([0, 0, 0], [0, -drop, 0], .012, wire)); const b = new T.Group(); b.position.y = -drop; g.add(b); bar(b, 1.0); return { g: b, a: 0, aV: 0 }; });
  const items = DATA.roles.slice(0, 4).map((r, i) => { const arm = arms[i >> 1], g = new T.Group(), len = [.55, 1.45, .4, 1.2][i], p = kit.pic(PIC[i], 0, { w: [1.75, 1.45, 1.7, 1.4][i] }); g.position.x = i % 2 ? 1 : -1; p.position.y = -len - p.userData.h / 2; g.add(kit.rod([0, 0, 0], [0, -len, 0], .012, wire), p); arm.g.add(g); g.traverse(o => { o.userData.item = i; }); return { g, p, r, s: 0, sV: 0, sw: 0, swV: 0, spin: 0, spinV: 0 }; });
  const show = () => { const r = items[sel]?.r; c.panel(r ? { kicker: r.p, title: r.t, href: r.u, text: r.d, tools: items.map((x, i) => ({ id: 'r' + i, t: x.r.t.replace(/ & .*/, '').replace('Massachusetts Institute of Technology', 'MIT'), on: i === sel })) } : { title: 'Give it a push', plain: 1, tools: items.map((x, i) => ({ id: 'r' + i, t: x.r.t.replace(/ & .*/, '').replace('Massachusetts Institute of Technology', 'MIT') })) }); };
  const hit = i => { sel = i; const k = items[i]; k.spinV += 9; k.swV += 2.2; arms[i >> 1].aV += i % 2 ? 1.6 : -1.6; blip([60, 64, 67, 71][i]); show(); };
  let yaw = 0, yawV = 0, px = null;
  return {
    group, shot: { w: 7.4, h: 5.6, bg: C.ink }, spin: 0, enter: show, tool: id => hit(+id.slice(1)),
    press(ray, e) { px = e.clientX; return false; }, drag(e) { if (px !== null) { yawV += (e.clientX - px) * .02; px = e.clientX; } }, release() { px = null; },
    tap(ray) { const i = ray.intersectObject(group, true).find(x => x.object.userData.item !== undefined)?.object.userData.item; if (i !== undefined) hit(i); }, hover: ray => ray.intersectObject(group, true).some(x => x.object.userData.item !== undefined),
    frame(t, dt) {
      yawV += (-Math.sin(yaw) * 3.2 - yawV * .9) * dt; yaw += yawV * dt; const sway = c.calm ? 0 : 1; main.rotation.y = yaw + Math.sin(t * .33) * .16 * sway; main.rotation.z = Math.sin(t * .6) * .02 * sway + yawV * .02;
      arms.forEach((a, i) => { spring(a, 'a', 0, dt, 5, 1.1); a.g.rotation.y = a.a + Math.sin(t * .42 + i * 2) * .18 * sway; a.g.rotation.z = Math.sin(t * .8 + i) * .03 * sway; });
      items.forEach((k, i) => { spring(k, 'spin', Math.round(k.spin / 6.2832) * 6.2832, dt, 10, 1.6); spring(k, 'sw', 0, dt, 26, 1.6); k.g.rotation.y = k.spin - main.rotation.y - arms[i >> 1].g.rotation.y + Math.sin(t * .7 + i) * .12 * sway; k.g.rotation.z = k.sw * .3 + yawV * .06; spring(k, 's', i === sel ? 1.14 : 1, dt, 120, 12); k.p.scale.setScalar(k.s); });
    },
  };
};
