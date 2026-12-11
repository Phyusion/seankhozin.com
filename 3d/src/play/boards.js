// Boards: a round table. Turn it, pull out a chair.
import { C, spring } from '../kit.js'; import { blip, drum } from '../audio.js';
export default c => {
  const { T, kit, DATA } = c, B = DATA.boards, N = B.length, group = new T.Group(), tilt = new T.Group(), spin = new T.Group(); tilt.rotation.x = .62; tilt.position.y = -.1; group.add(tilt); tilt.add(spin); let sel = -1, ang = { a: 0 }, goal = 0;
  const floor = kit.torn(kit.blob(3.0, 46, .02), 0x1f2c3c, { d: .06, rim: .06, n: 150 }); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.0; spin.add(floor);
  const top = kit.torn(kit.ring(1.55, 60), C.ochre, { d: .14, rim: .07, n: 120 }); top.rotation.x = -Math.PI / 2; spin.add(top); const inl = kit.torn(kit.ring(.8, 40), C.navy, { d: .06, rim: .04 }); inl.rotation.x = -Math.PI / 2; inl.position.y = .16; spin.add(inl); spin.add(kit.mesh(new T.CylinderGeometry(.35, .7, 1, 26), C.slate, 0, -.5, 0));
  const COL = [C.navy, C.slate, C.blue, C.cream, 0xc98a22], chairs = B.map((b, i) => { const hold = new T.Group(), g = new T.Group(); hold.rotation.y = i / N * Math.PI * 2; spin.add(hold); hold.add(g); const col = COL[i % 5]; const back = kit.torn([[-.36, 0], [.36, 0], [.4, .7], [.25, .88], [-.25, .88], [-.4, .7]], col, { d: .08, rim: .035, n: 50 }); back.position.set(0, -.2, .34); g.add(kit.mesh(new T.BoxGeometry(.7, .12, .62), col, 0, -.25, 0), back); [[-.27, -.22], [.27, -.22], [-.27, .3], [.27, .3]].forEach(([x, z]) => g.add(kit.mesh(new T.BoxGeometry(.07, .72, .07), C.cream, x, -.62, z))); g.traverse(o => { o.userData.seat = i; }); const pg = kit.mesh(new T.BoxGeometry(.38, .012, .28), 0xfffaf0, 0, .17, 1.2); hold.add(pg); return { hold, g, pull: 0, b }; });
  const stand = new T.Group(), board = kit.torn(kit.rect(2.5, .84, .06), 0xfffaf0, { d: .06, rim: .04 }), txt = kit.sign(2.4, .78, 768); txt.position.z = .1; txt.renderOrder = 4; stand.add(board, txt, kit.mesh(new T.BoxGeometry(.6, .1, .3), C.ochre, 0, -.45, 0)); group.add(stand); const ss = { s: 0 };
  const name = t => txt.userData.write([[t, t.length > 24 ? .1 : .13, 850]]);
  const show = () => { const b = chairs[sel]?.b; c.panel(b ? { title: b.t, href: b.u, text: b.d, prev: () => go((sel + N - 1) % N), next: () => go((sel + 1) % N) } : { title: 'Pull out a chair', plain: 1, next: () => go(0) }); };
  const go = i => { sel = i; const want = -i / N * Math.PI * 2; goal = want + Math.round((ang.a - want) / 6.2832) * 6.2832; name(B[i].t); ss.s = .4; drum('tom', undefined, .5); blip(57 + (i * 5) % 12, .08); show(); };
  return {
    group, shot: { w: 6.4, h: 4.9, bg: C.ink }, spin: 0, enter: show,
    press() { return false; }, drag(e, dx) { goal += dx * .008; ang.a += dx * .008; }, tap(ray) { const i = ray.intersectObject(spin, true).find(x => x.object.userData.seat !== undefined)?.object.userData.seat; if (i !== undefined) go(i); }, hover: ray => ray.intersectObject(spin, true).some(x => x.object.userData.seat !== undefined),
    key(e) { if (e.key === 'ArrowRight') { go((sel + 1 + N) % N); return true; } if (e.key === 'ArrowLeft') { go(((sel < 0 ? 0 : sel) + N - 1) % N); return true; } },
    frame(t, dt) { if (!c.calm && sel < 0) { ang.a += dt * .12; goal += dt * .12; } spring(ang, 'a', goal, dt, 26, 9); spin.rotation.y = ang.a; spring(ss, 's', sel >= 0 ? 1 : 0, dt, 110, 11); stand.visible = ss.s > .02; stand.scale.setScalar(Math.max(.001, ss.s)); stand.position.set(0, .75, .35); chairs.forEach((k, i) => { spring(k, 'pull', i === sel ? 1 : 0, dt, 70, 10); k.g.position.set(0, 0, 1.85 + k.pull * .5); k.g.rotation.y = k.pull * .55; }); },
  };
};
