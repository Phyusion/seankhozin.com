// INFORMED: an incubator. Crack each egg to hatch an idea.
import { C, spring, rnd } from '../kit.js'; import { blip, drum } from '../audio.js';
export default c => {
  const { T, kit, DATA } = c, group = new T.Group(); let sel = -1, heat = 0, due = []; const later = (f, ms) => due.push(setTimeout(f, ms)), drop = () => { due.forEach(clearTimeout); due = []; };
  const base = kit.torn(kit.rect(5.2, 1.0, .12), C.navy, { d: 1.6, rim: .07 }); base.position.set(0, -1.85, -.9); group.add(base); const plate = kit.sign(2.4, .42, 512); plate.userData.write([['INFORMED', .15, 850, '#f3ecdc']]); plate.position.set(-.95, -1.85, 1.24); group.add(plate);
  const nest = new T.Group(); nest.position.set(0, -1.28, 0); group.add(nest); for (let i = 0; i < 90; i++) { const a = rnd() * 6.28, r = 1.5 + rnd() * .75, m = kit.mesh(new T.BoxGeometry(.8 + rnd() * .5, .05, .07), [C.cream, 0xd9cdb0, C.ochre, C.slate][i % 4], Math.cos(a) * r * 1.0, rnd() * .28, Math.sin(a) * r * .42); m.rotation.set(rnd() * .4, -a + Math.PI / 2 + (rnd() - .5), rnd() * .5); nest.add(m); }
  const glass = new T.Mesh(new T.SphereGeometry(2.75, 56, 30, 0, 6.2832, 0, Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec3 n,e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,e;void main(){float f=1.-abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(1.,1.,1.,.05+.75*pow(f,3.5));}' })); glass.scale.set(1, 1.22, .62); glass.position.y = -1.35; glass.renderOrder = 6; group.add(glass); const lid = kit.mesh(new T.SphereGeometry(.16, 20, 14), C.navy, 0, 2.02, 0); group.add(lid);
  const dial = new T.Group(); dial.position.set(1.75, -1.85, 1.28); { const d = kit.mesh(new T.CylinderGeometry(.3, .34, .16, 30), C.ochre); d.rotation.x = Math.PI / 2; dial.add(d, kit.mesh(new T.BoxGeometry(.06, .4, .06), C.cream, 0, .06, .1)); d.userData.dial = true; } group.add(dial);
  const zig = (top) => { const g = new T.SphereGeometry(.62, 36, 18, 0, 6.2832, top ? 0 : Math.PI / 2, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i); const a = Math.atan2(p.getZ(i), p.getX(i)); if (Math.abs(y) < .02) p.setY(i, Math.asin(Math.sin(a * 9)) * .07); p.setY(i, p.getY(i) * (top ? 1.45 : 1.1)); } g.computeVertexNormals(); return g; };
  const PIC = ['record', 'watch', 'brain'], SH = [0xfffaf0, 0xe9dfc6, 0xf6eeda], eggs = DATA.pillars.slice(0, 3).map((p, i) => {
    const g = new T.Group(); g.position.set((i - 1) * 1.45, -.75, i === 1 ? .35 : .1); group.add(g); const m = kit.paper(SH[i], { side: T.DoubleSide }), bot = kit.mesh(zig(false), m), top = new T.Group(), cap = kit.mesh(zig(true), m); top.add(cap); g.add(bot, top);
    for (let k = 0; k < 9; k++) { const a = rnd() * 6.28, b = .3 + rnd() * .9, d = kit.mesh(new T.SphereGeometry(.035 + rnd() * .03, 10, 8), [C.ochre, C.slate][k % 2], Math.cos(a) * .62 * Math.sin(b), .62 * Math.cos(b) * 1.45, Math.sin(a) * .62 * Math.sin(b)); d.scale.setScalar(.7); top.add(d); }
    const baby = kit.pic(PIC[i], i === 1 ? 1.75 : 1.45); g.add(baby); g.traverse(o => { o.userData.egg = i; }); return { g, top, baby, n: 0, o: 0, w: 0, p };
  });
  const show = () => { const left = eggs.some(e => e.n < 2), e = eggs[sel]; c.panel(e && e.n > 1 ? { kicker: 'Hatched at INFORMED', title: e.p.t, text: e.p.p, tools: [...(left ? [{ id: 'warm', t: 'Warm the rest' }] : []), { id: 'again', t: 'Start over' }] } : { kicker: 'The FDA’s first data science incubator', title: 'Tap an egg to hatch an idea', ask: e?.n === 1 ? 'It’s cracking. Once more.' : '', tools: [{ id: 'warm', t: 'Warm the eggs' }] }); };
  const poke = i => { const e = eggs[i]; sel = i; if (e.n < 2) { e.n++; e.w = 1; drum(e.n === 1 ? 'hat' : 'snare', undefined, .6); if (e.n === 2) [64, 67, 72].forEach((n, k) => setTimeout(() => blip(n + i * 2), k * 90)); } else { e.w = .6; blip(72 + i * 3); } show(); };
  return {
    group, shot: { w: 6.2, h: 5.2, bg: C.yellow, light: 1 }, spin: .7, enter: show, leave: drop,
    tool(id) { drop(); if (id === 'again') { eggs.forEach(e => { e.n = 0; }); sel = -1; show(); } else { heat = 1; eggs.forEach((e, i) => { e.w = 1; if (e.n < 2) later(() => poke(i), 500 + i * 450); if (e.n < 1) later(() => poke(i), 1900 + i * 450); }); } },
    tap(ray) { const hits = ray.intersectObject(group, true).filter(x => x.object !== glass), i = hits.find(x => x.object.userData.egg !== undefined)?.object.userData.egg; if (i !== undefined) poke(i); else if (hits[0]?.object.userData.dial) this.tool('warm'); },
    hover: ray => ray.intersectObject(group, true).some(x => x.object.userData.egg !== undefined),
    frame(t, dt, rot) {
      group.rotation.y = rot + (c.calm ? 0 : Math.sin(t * .4) * .08); heat *= Math.exp(-dt * .6); dial.rotation.z = -heat * 2.4;
      eggs.forEach((e, i) => { e.w *= Math.exp(-dt * 1.6); spring(e, 'o', e.n > 1 ? 1 : 0, dt, 60, 8); const cr = e.n === 1 ? .1 : 0; e.g.rotation.z = (c.calm ? 0 : Math.sin(t * 20) * .07 * e.w + Math.sin(t * 1.1 + i * 2) * .025); e.top.position.set(-e.o * .62, cr + e.o * .28, -e.o * .25); e.top.rotation.z = e.o * 1.9 + cr * .6; e.baby.visible = e.o > .05; e.baby.position.set(0, .1 + e.o * (1.35 + (i === 1 ? .35 : 0)) + (c.calm ? 0 : Math.sin(t * 1.4 + i) * .07), .1); e.baby.scale.setScalar(Math.max(.001, e.o)); e.baby.rotation.y = c.calm ? 0 : Math.sin(t * .9 + i) * .35; });
      
    },
  };
};
