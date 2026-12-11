import { mute, muted } from './audio.js';
import * as T from 'three';
import FIG from './figure.json';
import DATA from './data.json';
import people from './img/people.webp';
import chart from './img/chart.webp';
import xray from './img/xray.webp';
import dna from './img/dna.webp';
import heartImg from './img/heart.webp';
import paper from './img/paper.webp';
import portrait from './img/portrait.webp';
import table from './img/table.webp';
import molecule from './img/molecule.webp';
import dome from './img/dome.webp';
import mic from './img/mic.webp';
import record from './img/record.webp';
import watch from './img/watch.webp';
import brain from './img/brain.webp';
import mailbox from './img/mailbox.webp';
import lung from './img/lung.webp';
import colon from './img/colon.webp';
import thyroid from './img/thyroid.webp';
import ribbon from './img/ribbon.webp';
import ruler from './img/ruler.webp';
import molkey from './img/molkey.webp';
import crowd from './img/crowd.webp';
import balance from './img/balance.webp';
import bass from './img/bass.webp';
import sax from './img/sax.webp';
import { makeKit, spring, C } from './kit.js';
import dnaToy from './play/dna.js';
import musicToy from './play/music.js';
import topologyToy from './play/topology.js';
import researchToy from './play/research.js';
import informedToy from './play/informed.js';
import rolesToy from './play/roles.js';
import boardsToy from './play/boards.js';
import contactToy from './play/contact.js';
const IMG = { people, chart, xray, dna, heart: heartImg, paper, portrait, table, molecule, dome, mic, record, watch, brain, mailbox, lung, colon, thyroid, ribbon, ruler, molkey, crowd, balance, bass, sax };

const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Stage ---------- */
let renderer;
try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { $('#nogl').hidden = false; throw new Error('WebGL unavailable'); }
const phone = () => innerWidth <= 760;
renderer.setPixelRatio(Math.min(devicePixelRatio, phone() ? 1.75 : 2));
renderer.shadowMap.enabled = innerWidth > 760;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.setClearColor(0x0a0a0a); $('#stage').append(renderer.domElement);
const scene = new T.Scene();
const cam = new T.PerspectiveCamera(32, 1, .1, 80);
scene.add(new T.HemisphereLight(0xffffff, 0xb5aa98, 2.3));
const sun = new T.DirectionalLight(0xfff3dc, 2.7); sun.position.set(-4, 6, 7); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 3; sun.shadow.bias = -.0008; sun.shadow.normalBias = .02;
Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 24 }); scene.add(sun);
const loader = new T.TextureLoader();
const tex = n => { const t = loader.load(IMG[n]); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const grain = loader.load(IMG.paper); grain.wrapS = grain.wrapT = T.RepeatWrapping; grain.colorSpace = T.SRGBColorSpace;
const kit = makeKit(loader, grain, IMG);

/* ---------- The paper figure ---------- */
const world = new T.Group(), fig = new T.Group(); world.add(fig); scene.add(world);
const COL = [0x34465c, 0x606c7a, 0xe7a52a].map(c => new T.Color(c)), CREAM = new T.Color(0xf3ecdc);
const paperMat = new T.MeshStandardMaterial({ map: grain, bumpMap: grain, bumpScale: 1.2, vertexColors: true, roughness: .96 });
const pieces = [];
for (const src of FIG) for (const side of [1, -1]) {
  const N = src.v.length / 3, c = new T.Vector3();
  for (let i = 0; i < N; i++) c.add(new T.Vector3(src.v[i * 3], src.v[i * 3 + 1], src.v[i * 3 + 2] * side));
  c.divideScalar(N);
  const pos = [], col = [], uv = [], idx = [];
  const push = (x, y, z, k) => { pos.push(x - c.x, y - c.y, z - c.z); col.push(k.r, k.g, k.b); uv.push(x * .55, y * .55); return pos.length / 3 - 1; };
  for (let i = 0; i < N; i++) push(src.v[i * 3], src.v[i * 3 + 1], src.v[i * 3 + 2] * side, COL[src.c]);
  for (let i = 0; i < src.t.length; i += 3) side > 0 ? idx.push(src.t[i], src.t[i + 1], src.t[i + 2]) : idx.push(src.t[i], src.t[i + 2], src.t[i + 1]);
  // torn cream rim, and a wall that gives the sheet its thickness
  const A = [], B = [], C = [];
  for (let i = 0; i < src.n; i++) {
    const x = src.v[i * 3], y = src.v[i * 3 + 1], z = src.v[i * 3 + 2] * side, dx = c.x - x, dy = c.y - y, l = Math.hypot(dx, dy), w = .012 + rnd() * .02;
    const ix = x + dx / l * w, iy = y + dy / l * w, f = w / l;
    A.push(push(x, y, z + side * .006, CREAM)); B.push(push(ix, iy, z + (c.z - z) * f + side * .022, CREAM)); C.push(push(x, y, z - side * .05, CREAM));
  }
  for (let i = 0; i < src.n; i++) {
    const j = (i + 1) % src.n, q = (a, b, d, e) => idx.push(a, b, d, b, e, d);
    q(A[i], A[j], B[i], B[j]); q(C[i], C[j], A[i], A[j]);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, paperMat); m.castShadow = m.receiveShadow = true; m.scale.setScalar(.99);
  const a = rnd() * 6.283, r = 2.2 + rnd() * 3.4;
  pieces.push({ m, home: c, fromTall: new T.Vector3((rnd() - .5) * 3.3, -.5 + rnd() * 2.7, -1 + rnd() * 1.6), from: new T.Vector3(Math.cos(a) * r * 1.15, Math.sin(a) * r * .75, -2.5 + rnd() * 4), rot: new T.Quaternion().setFromEuler(new T.Euler(rnd() * 5, rnd() * 5, rnd() * 5)), delay: clamp((c.y + 2) / 4) * .45 + rnd() * .1, ph: rnd() * 6 });
  fig.add(m);
}
paperMat.side = T.DoubleSide;

/* heart */
const cut = (name, w, h) => { // a card cut from thick paper
  const g = new T.Group(), map = tex(name), geo = new T.PlaneGeometry(w, h);
  const front = new T.Mesh(geo, new T.MeshStandardMaterial({ map, alphaTest: .5, roughness: .95, side: T.DoubleSide })); front.castShadow = front.receiveShadow = true;
  const edge = new T.MeshStandardMaterial({ map, color: 0x9a9486, alphaTest: .5, side: T.DoubleSide });
  for (let i = 1; i < 5; i++) { const e = new T.Mesh(geo, edge); e.position.z = -i * .012; g.add(e); }
  g.add(front); return g;
};
const heart = cut('heart', .56, .8); heart.userData.key = 'music'; fig.add(heart);
const glow = new T.PointLight(0xffd060, 0, 3); glow.position.set(.15, .1, 1.3); fig.add(glow);

/* one cut-paper object per section, each tied to the figure; pointing at one turns it over */
const of = (...m) => { const g = new T.Group(); g.add(...m); return g; }, at3 = (m, x, y, z = 0) => { m.position.set(x, y, z); return m; };
const OBJ = {
  about() { // the television
    const p = new T.Mesh(new T.PlaneGeometry(.86, .69), new T.MeshBasicMaterial({ map: tex('portrait') }));
    return of(at3(kit.torn(kit.rect(1.36, 1, .09), C.ochre, { d: .12 }), 0, -.1), at3(kit.torn(kit.rect(.96, .79, .07), C.navy, { d: .04, rim: .03 }), -.13, -.1, .14), at3(p, -.13, -.1, .225), ...[.14, -.1, -.34].map(y => at3(kit.torn(kit.ring(.085, 18), C.cream, { d: .06, rim: .015, n: 30 }), .51, y, .14)), kit.rod([0, .4, 0], [-.3, .78, 0], .02, C.cream), kit.rod([0, .4, 0], [.3, .78, 0], .02, C.cream));
  },
  convergence: () => of(...[[-.27, .2, C.ochre], [.27, .2, C.navy], [0, -.27, C.cream]].map(([x, y, c], i) => at3(kit.torn(kit.ring(.46, 40), c, { d: .05, rim: .035 }), x, y, i * .07)), at3(kit.torn(kit.ring(.15, 24), C.yellow, { d: .05, rim: .025, n: 40 }), 0, .05, .24)),
  roles: () => cut('people', 1.38, 1.4), career: () => cut('dna', 1.42, 1.38), research: () => cut('xray', 1.45, 1.44), finance: () => cut('chart', 1.0, 1.5),
  informed() { // an idea hatching
    const zig = Array.from({ length: 11 }, (_, i) => [-.52 + i * .104, i % 2 ? .1 : -.06]), bowl = Array.from({ length: 15 }, (_, i) => { const a = -Math.PI * i / 14; return [Math.cos(a) * .52, Math.sin(a) * .6]; });
    const lid = kit.torn([[-.52, 0], ...zig.map(([x, y]) => [x, -y * .7]), [.52, 0], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (i + 1) / 14; return [Math.cos(a) * .52, Math.sin(a) * .5]; })], 0xfffaf0, { d: .07, rim: .03 }); lid.position.set(-.42, .62, -.12); lid.rotation.z = .75; lid.scale.setScalar(.8);
    return of(at3(kit.pic('brain', .82), .1, .28, 0), at3(kit.torn([...zig, ...bowl.slice(1, -1)], 0xfffaf0, { d: .1, rim: .035 }), 0, -.12, .06), lid);
  },
  music: () => kit.pic('sax', 1.5), boards: () => kit.pic('table', 0, { w: 1.5 }), contact: () => kit.pic('mailbox', 1.45),
  topology() { const g = new T.Group(); [[.82, 0x1f2c3c], [.62, C.navy], [.44, 0x55677d], [.28, C.ochre], [.14, C.cream]].forEach(([r, c], i) => g.add(at3(kit.torn(kit.blob(r, 30, .07), c, { d: .11, rim: .04, n: 70 }), 0, 0, i * .12))); g.rotation.x = -.95; return of(g); },
};
const CARDS = [ // wide, tall: where it sits; hook: where its string meets the figure
  { key: 'about', wide: [-2.0, 1.95], tall: [-1.2, 1.55], hook: [-.2, 1.1] }, { key: 'convergence', wide: [-3.4, 1.0], tall: [-1.15, 2.75], hook: [-.68, .4] },
  { key: 'roles', wide: [-2.1, 0], tall: [-1.15, -2.55], hook: [-.95, -.1] }, { key: 'career', wide: [-3.4, -1.0], tall: [0, -2.55], hook: [-.5, -.9] },
  { key: 'informed', wide: [-2.0, -1.95], tall: [1.15, -2.55], hook: [-.9, -1.3] }, { key: 'research', wide: [2.0, 1.95], tall: [1.2, 1.55], hook: [.3, 1.0] },
  { key: 'finance', wide: [3.4, 1.0], tall: [1.15, 2.75], hook: [.7, .4] }, { key: 'music', wide: [2.1, 0], tall: [-1.15, -3.62], hook: [.3, -.1] },
  { key: 'boards', wide: [3.4, -1.0], tall: [0, -3.62], hook: [.95, -.5] }, { key: 'topology', wide: [0, 2.62], tall: [0, 2.85], hook: [0, 1.9] },
  { key: 'contact', wide: [2.0, -1.95], tall: [1.15, -3.62], hook: [.9, -1.4] }];
CARDS.forEach((k, i) => {
  k.g = new T.Group(); k.g.userData.key = k.key; k.front = OBJ[k.key](); k.g.add(k.front); fig.add(k.g); k.h = 1.4; k.hot = 0; k.r = 0;
  k.back = new T.Group(); k.back.rotation.y = Math.PI; k.back.visible = false; k.words = kit.sign(1.9, 1.08, 1024); k.words.position.z = .1; k.back.add(kit.torn(kit.rect(2.1, 1.26, .05), [C.ochre, C.navy, C.slate][i % 3], { d: .03, rim: .03 }), at3(kit.torn(kit.rect(1.98, 1.14, .04), 0xfffaf0, { d: .03, rim: .02 }), 0, 0, .03), k.words); k.g.add(k.back);
  k.hit = new T.Mesh(new T.PlaneGeometry(1.4, 1.5), new T.MeshBasicMaterial({ visible: false })); k.hit.userData.key = k.key; fig.add(k.hit);
  k.tube = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ color: i % 2 ? C.ochre : C.navy, roughness: .9, map: grain })); k.tube.castShadow = true; fig.add(k.tube);
  k.dots = [0, 1].map(() => { const d = new T.Mesh(new T.CylinderGeometry(.075, .075, .06, 20), k.tube.material); d.rotation.x = Math.PI / 2; d.castShadow = true; fig.add(d); return d; });
  k.pulse = new T.Mesh(new T.SphereGeometry(.04, 12, 12), new T.MeshBasicMaterial({ color: 0xffe202 })); fig.add(k.pulse);
  k.from = new T.Vector3(1.4 + rnd() * 2.6, -1.9 + i * .36, .4); k.spin = (rnd() - .5) * 4; k.fromTall = new T.Vector3((rnd() - .5) * 2.6, -.2 + rnd() * 2, -.5);
});
let tall = false;
// opening scatter: right of the name, plus a few above it
pieces.forEach((q, i) => { const above = i % 5 === 0, u = i * .618 % 1, w = i / pieces.length; q.from.set(above ? -4.2 + w * 4.6 : 1.5 + u * 3, above ? 1.6 + u * .5 : -2.6 + w * 4.6, -.4 + rnd() * 1.6); });
function arrange() {
  tall = innerWidth / innerHeight < .8;
  for (const k of CARDS) {
    const [x, y] = tall ? k.tall : k.wide, s = tall ? .5 : .78; k.home = new T.Vector3(x, y, .35); k.s = s; k.hit.position.set(x, y, .3); k.hit.scale.setScalar(s);
    const h = tall && y < 0 ? new T.Vector3(x * .6, -1.6, .5) : new T.Vector3(k.hook[0], k.hook[1], .5), dir = new T.Vector3(h.x - x, h.y - y, 0).normalize(), a = new T.Vector3(x, y, .3).addScaledVector(dir, .55 * s), mid = a.clone().add(h).multiplyScalar(.5); mid.z += .3; mid.y += .1;
    k.curve = new T.QuadraticBezierCurve3(a, mid, h); k.tube.geometry.dispose(); k.tube.geometry = new T.TubeGeometry(k.curve, 24, tall ? .02 : .03, 8);
    k.dots[0].position.copy(a); k.dots[1].position.copy(h); k.dots.forEach(d => { d.scale.setScalar(tall ? .7 : 1); });
  }
}

/* ---------- The finance valley ---------- */
const land = new T.Group(); land.visible = false; scene.add(land);
const val = { dev: 8, cost: 60, profit: 350, market: 12, r: 10 };
const money = m => (m < 0 ? '−' : '') + (Math.abs(m) >= 995 ? '$' + (Math.abs(m) / 1000).toFixed(1) + 'B' : '$' + Math.round(Math.abs(m)) + 'M');
const run = r => { const out = [0]; let s = 0; for (let t = 1; t <= val.dev + val.market; t++) { s += (t <= val.dev ? -val.cost : val.profit) / (1 + r / 100) ** t; out.push(s); } return out; };
const sheets = [];
const SPAN = [-4, -3, -2, -1, 0]; // discount rates drawn, against the chosen one
for (const o of SPAN) {
  const mat = new T.MeshStandardMaterial({ map: grain, roughness: 1, emissive: o ? 0x000000 : 0x6a5c00, color: o ? new T.Color(0x0b379e).lerp(new T.Color(0xdce2f2), clamp(-o / 5.5)) : 0xffe202 });
  const m = new T.Mesh(new T.BufferGeometry(), mat); m.castShadow = m.receiveShadow = true; m.position.z = o * .62; land.add(m); sheets.push({ o, m });
}
const sea = new T.Mesh(new T.PlaneGeometry(9.2, 3.4), new T.MeshBasicMaterial({ color: 0x0b379e, transparent: true, opacity: .08, depthWrite: false, side: T.DoubleSide })); sea.rotation.x = -Math.PI / 2; sea.renderOrder = 2; sea.position.z = -1.1; land.add(sea);
const line = new T.Mesh(new T.BoxGeometry(9.2, .025, .025), new T.MeshBasicMaterial({ color: 0x0a0a0a })); line.position.z = .16; land.add(line);
const X0 = -4, W = 8; let marks = [];
function terrain() {
  const main = run(val.r), n = main.length - 1, all = SPAN.map(o => Math.max(1, val.r + o)).map(run);
  const lo = Math.min(...main), end = main[n], top = Math.max(...main, 0);
  const k = 2 / Math.max(top, -lo, 1), floor = Math.min(...all.map(a => Math.min(...a))) * k - .35;
  sheets.forEach(({ m, o }, i) => {
    const sh = new T.Shape(); sh.moveTo(X0, floor);
    all[i].forEach((v, t) => sh.lineTo(X0 + W * t / n, clamp(v * k, floor, 4.2))); sh.lineTo(X0 + W, floor);
    m.geometry.dispose(); m.geometry = new T.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: false }); m.geometry.attributes.uv.array.forEach((u, j, a) => a[j] = u * .4);
    m.visible = !o || val.r + o >= 1;
  });
  const li = main.indexOf(lo); let be = -1; for (let t = 1; t <= n; t++) if (main[t] >= 0 && main[t - 1] < 0) be = t;
  const at = t => [X0 + W * t / n, main[t] * k, .16];
  marks = [{ p: at(li), h: `<b>${money(lo)}</b>Deepest, year ${li}`, d: 1 }];
  if (be > 0 && be < n) marks.push({ p: at(be), h: `<b>Year ${be}</b>Breaks even`, d: -1 });
  if (li !== n) marks.push({ p: at(n), h: `<b>${money(end)}</b>Year ${n}`, d: -1 });
}
terrain();

/* ---------- Convergence: three spheres ---------- */
const orb = new T.Group(), orbSpin = new T.Group(); orb.add(orbSpin); orb.visible = false; scene.add(orb);
const rim = (c, a) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { c: { value: new T.Color(c) }, a: { value: a } },
  vertexShader: 'varying vec3 n,e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader: 'uniform vec3 c;uniform float a;varying vec3 n,e;void main(){float f=1.-abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(c,a+.75*pow(f,3.));}' });
const BALLS = [['Medicine', -1.02, .62, 0xc98a12], ['Technology', 1.02, .62, 0x34465c], ['AI', 0, -1.12, 0x0b379e]].map(([n, x, y, c]) => { const m = new T.Mesh(new T.SphereGeometry(1.75, 64, 48), rim(c, .12)); m.position.set(x, y, 0); orbSpin.add(m); return { n, hx: x, hy: y, m, x, y, pin: { p: [x * 1.75, y * 1.7, 0], h: `<b>${n}</b>` } }; });
const core = new T.Mesh(new T.IcosahedronGeometry(.72, 3), new T.MeshStandardMaterial({ color: 0x0b379e, roughness: .5, emissive: 0x0b379e, emissiveIntensity: .35, flatShading: true })); orbSpin.add(core);
const orbPins = [...BALLS.map(b => b.pin), { p: [0, 1.42, .6], h: 'Real-world evidence', c: 'mix' }, { p: [-1.25, -.62, .6], h: 'Computable disease', c: 'mix' }, { p: [1.25, -.62, .6], h: 'Learning systems', c: 'mix' }, { p: [0, 0, .9], h: '<b>Convergence</b>', c: 'hot mix' }];
/* pull the spheres apart and the overlap disappears; let go and they meet again */
let held = null, away = 0;
const flat = r => { const q = new T.Vector3(); r.ray.intersectPlane(new T.Plane(new T.Vector3(0, 0, 1), 0), q); return q; };
const orbPlay = {
  press(r) { const q = flat(r); held = BALLS.map(b => ({ b, d: Math.hypot(q.x - b.x, q.y - b.y) })).filter(x => x.d < 1.75).sort((a, b) => a.d - b.d)[0] || null; if (held) held = { b: held.b, dx: q.x - held.b.x, dy: q.y - held.b.y }; return !!held; },
  move(r) { if (held) { const q = flat(r); held.b.x = clamp(q.x - held.dx, -3.4, 3.4); held.b.y = clamp(q.y - held.dy, -3, 3); } }, release() { held = null; }, leave() { held = null; }, hover: () => true,
  frame(t, dt) { let d = 0; for (const b of BALLS) { if (held?.b !== b) { spring(b, 'x', b.hx, dt, 60, 7); spring(b, 'y', b.hy, dt, 60, 7); } b.m.position.set(b.x, b.y, 0); b.pin.p = [b.x * 1.75, b.y * 1.7, 0]; d += Math.hypot(b.x - b.hx, b.y - b.hy); } away = clamp(d / 1.6); core.scale.setScalar(Math.max(.001, 1 - away) * (1 + (calm ? 0 : Math.sin(t * 2.4) * .04))); $('#pins').classList.toggle('apart', away > .35); },
};

/* ---------- About: the old television ---------- */
const tv = new T.Group(); tv.visible = false; scene.add(tv);
const FILTERS = ['Color', 'Black and white', 'Paper', 'Dots', 'X-ray', 'Bad signal']; let filter = 0, knobTurn = 0;
const paperOf = (c, o) => new T.MeshStandardMaterial({ color: c, map: grain, bumpMap: grain, bumpScale: .8, roughness: .95, ...o });
const slab = (w, h, d, r, mat, b = .05) => {
  const s = new T.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 10 }); g.attributes.uv.array.forEach((u, i, a) => a[i] = u * .45);
  const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; tv.add(m); return m;
};
slab(3.8, 2.7, 1.3, .22, paperOf(0xe7a52a)).position.set(0, .2, -1.4);
slab(3.5, 2.4, .1, .16, paperOf(0xf3ecdc)).position.set(0, .2, -.04);
slab(2.52, 2.08, .1, .2, paperOf(0x1d2938)).position.set(-.4, .22, .1);
slab(2.4, 1.9, .5, .2, paperOf(0x34465c)).position.set(0, .2, -2);
const face = loader.load(IMG.portrait); face.colorSpace = T.NoColorSpace;
const screenMat = new T.ShaderMaterial({ uniforms: { map: { value: face }, mode: { value: 0 }, t: { value: 0 }, burst: { value: 1 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;vec3 p=position;vec2 c=uv*2.-1.;p.z+=.14*(1.-c.x*c.x)*(1.-c.y*c.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader: `uniform sampler2D map;uniform float mode,t,burst;varying vec2 u;
  float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  bool is(float m){return abs(mode-m)<.5;}
  void main(){vec2 c=u*2.-1.;vec2 q=abs(c)-vec2(.87,.85);if(length(max(q,0.))>.13)discard;
    vec2 p=u+c*dot(c,c)*-.012;float row=floor(u.y*60.);
    if(is(5.))p.x+=(rnd(vec2(row,floor(t*9.)))-.5)*.035+step(.96,rnd(vec2(floor(u.y*9.),floor(t*5.))))*.09;
    p.x+=burst*(rnd(vec2(row,t))-.5)*.25;p=clamp(p,0.,1.);
    vec3 k=texture2D(map,p).rgb;float l=dot(k,vec3(.3,.59,.11));vec3 o=k*1.06;
    if(is(1.))o=vec3(smoothstep(.04,.82,l));
    else if(is(2.)){float f=l+(rnd(floor(u*420.))-.5)*.07;o=f<.15?vec3(.11,.16,.23):f<.3?vec3(.2,.28,.37):f<.46?vec3(.4,.45,.5):f<.62?vec3(.91,.65,.17):vec3(.96,.93,.86);}
    else if(is(3.)){vec2 g=mat2(.707,-.707,.707,.707)*(u*vec2(1.25,1.))*62.;float s=dot(texture2D(map,clamp(u,0.,1.)).rgb,vec3(.3,.59,.11));float d=length(fract(g)-.5);o=mix(vec3(.04),vec3(1.,.886,.008),smoothstep(-.06,.06,d-.72*sqrt(clamp(1.-s*1.25,0.,1.))));}
    else if(is(4.)){float f=pow(1.-smoothstep(0.,.85,l),1.4);o=mix(vec3(.01,.03,.07),vec3(.78,.92,1.),f);}
    else if(is(5.)){o=vec3(texture2D(map,p+vec2(.014,0.)).r,k.g,texture2D(map,p-vec2(.014,0.)).b);o+=(rnd(u*300.+t)-.5)*.22;}
    o=mix(o,vec3(rnd(floor(u*vec2(200.,150.))+t)),burst*.9);
    o*=.9+.1*sin(u.y*560.);o*=1.-.32*pow(length(c)*.8,3.);o+=.07*smoothstep(.5,0.,length(u-vec2(.25,.85)));
    gl_FragColor=vec4(o,1.);}` });
const screen = new T.Mesh(new T.PlaneGeometry(2.25, 1.8, 24, 24), screenMat); screen.position.set(-.4, .22, .27); tv.add(screen);
const round = (r, d, mat, x, y, z) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, d, 28), mat); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); m.castShadow = true; tv.add(m); return m; };
const dial = new T.Group(); dial.position.set(1.3, .98, .16); tv.add(dial);
{ const m = new T.Mesh(new T.CylinderGeometry(.23, .26, .14, 32), paperOf(0x34465c)); m.rotation.x = Math.PI / 2; dial.add(m); const n = new T.Mesh(new T.BoxGeometry(.05, .4, .07), paperOf(0xf3ecdc)); n.position.z = .09; dial.add(n); }
const keys = FILTERS.map((_, i) => { const m = round(.135, .16, paperOf(0xe7a52a), 1.12 + (i % 2) * .36, .5 - Math.floor(i / 2) * .36, .17); m.userData.filter = i; return m; });
for (let i = 0; i < 5; i++) { const b = new T.Mesh(new T.BoxGeometry(.62, .035, .03), paperOf(0x34465c)); b.position.set(1.3, -.58 - i * .085, .13); tv.add(b); }
for (const s of [-1, 1]) {
  const leg = new T.Mesh(new T.CylinderGeometry(.09, .05, .75, 14), paperOf(0x34465c)); leg.position.set(s * 1.35, -1.45, -.5); leg.rotation.z = s * .2; tv.add(leg);
  const rod = new T.Mesh(new T.CylinderGeometry(.022, .022, 1.25, 8), paperOf(0xf3ecdc)); rod.position.set(s * .42, 2.05, -.8); rod.rotation.z = -s * .62; tv.add(rod);
  const tip = new T.Mesh(new T.SphereGeometry(.06, 14, 12), paperOf(0xe7a52a)); tip.position.set(s * .78, 2.56, -.8); tv.add(tip);
}
round(.18, .1, paperOf(0x34465c), 0, 1.58, -.8).rotation.x = 0;
function tune(i) {
  filter = i; screenMat.uniforms.mode.value = i; screenMat.uniforms.burst.value = calm ? 0 : 1; knobTurn = -i * .6;
  keys.forEach((k, n) => { k.material.color.set(n === i ? 0xffe202 : 0xe7a52a); k.position.z = n === i ? .12 : .17; });
  panel({ tools: FILTERS.map((f, n) => ({ id: String(n), t: f, on: n === i })) });
}

/* ---------- Where everything is ---------- */
const STOPS = Object.fromEntries(Object.entries({ about: 'About', convergence: 'Convergence', roles: 'Roles', career: 'Career', informed: 'INFORMED', research: 'Research', finance: 'Finance', music: 'Music', boards: 'Boards', topology: 'Topology', contact: 'Contact' }).map(([k, label]) => [k, { label, card: k, view: { about: 'tv', convergence: 'orb', finance: 'land' }[k] }]));
const ORDER = DATA.STOPS, GROUPS = { world, tv, orb, land };
const SHOT = { tv: { w: 4.7, h: 5.2, bg: 0x0a0a0a }, orb: { w: 6.6, h: 6.4, bg: 0xf8f5ed, light: 1 }, land: { w: 10.4, h: 5.4, bg: 0xf8f5ed, light: 1 } };
/* the playable scenes, each built the first time it is opened */
const MAKE = { career: dnaToy, music: musicToy, topology: topologyToy, research: researchToy, informed: informedToy, roles: rolesToy, boards: boardsToy, contact: contactToy }, TOYS = { orb: orbPlay };
// a scene may only change the page while it is the one showing
const ctx = k => { const live = f => (...a) => { if (playing && playing === TOYS[k]) f(...a); }; return { T, kit, DATA, calm, panel: live(o => panel(o)), refit: live(() => fit()), pins: live(l => pins(l)), read: live(p => read(p)), mode: live(m => setMode(m)), wanted: () => { const w = wanted; wanted = null; return w; },
  form() { if (mode === '3d') setMode('both'); $('#sheet iframe')?.contentWindow.postMessage({ site3d: 1, open: 'contact' }, '*'); } }; };
const toy = k => { if (!TOYS[k] && MAKE[k]) { const x = TOYS[k] = MAKE[k](ctx(k)); x.group.visible = false; GROUPS[k] = x.group; scene.add(x.group); } return TOYS[k]; };
const shot = k => TOYS[k]?.shot || SHOT[k]; let wanted = null, mode = 'both', playing = null, grabbed = false;
let down = null, open = null, view = 'world', progress = 0, rotY = 0, rotT = 0, drift = 0, vx = 0, vy = 0, stick = false, refocus = null, snap = false, wide = false;
const bg = new T.Color(0x0a0a0a), bgT = new T.Color(0x0a0a0a); scene.background = bg;

const labels = {}; $('#menu ol').innerHTML = ORDER.map(k => `<li><a href="#${k}"><b>${STOPS[k].label}</b><span>${DATA.names[k]}</span></a></li>`).join('');
/* ---------- What each object says when it turns over ---------- */
const SAY = {
  about: 'Physician-scientist and oncologist.',
  convergence: 'Where medicine, technology and AI meet, and what each one adds.',
  roles: 'What Sean leads today, across research, biotech and media.',
  career: 'From training in medicine to the FDA, biopharma and beyond.',
  informed: 'The FDA’s first data science incubator.',
  research: 'Papers and op-eds on cancer, evidence and AI.',
  finance: 'How to fund risky science, and when a new drug pays off.',
  music: 'Jazz meets classical: Sean’s own recordings.',
  boards: 'The boards and advisory groups Sean serves on.',
  topology: 'In-depth essays on the themes that run through Sean’s work.',
  contact: 'Write to Sean about research, speaking or AI in healthcare.' };
const fonts = document.fonts.load('850 60px Archivo').catch(() => {}), fontsOrSoon = Promise.race([fonts, new Promise(f => setTimeout(f, 1500))]); // canvas text needs the typeface first
fonts.then(() => CARDS.forEach(k => k.words.userData.write([[STOPS[k.key].label, .105, 850], [' ', .015], [SAY[k.key], .066, 500, '#2b2a26']], { pad: .05 })));
for (const key of ORDER) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${STOPS[key].label}</span>`; b.setAttribute('aria-description', SAY[key]); b.onclick = () => { location.hash = key; }; b.onpointerenter = e => { if (e.pointerType === 'mouse') onLabel = key; }; b.onpointerleave = () => { if (onLabel === key) onLabel = null; }; b.onfocus = () => { if (b.matches(':focus-visible')) onKey = key; }; b.onblur = () => { if (onKey === key) onKey = null; }; $('#labels').append(b); labels[key] = b; }
const keyAt = l => { const far = Math.abs(l.x) > .82, low = l.y < -1.05; return l.y > 1.1 ? 'topology' : l.y > .5 ? 'about' : far && l.x < 0 ? (low ? 'informed' : 'roles') : far ? (low ? 'contact' : 'boards') : l.y < -.4 ? 'convergence' : 'music'; };
for (const q of pieces) { q.key = keyAt(q.home); q.lift = 0; }
const ray = new T.Raycaster(), aim = (x, y) => ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam);
const up = (o, f) => { while (o && !f(o)) o = o.parent; return o; };
function pick(x, y) {
  aim(x, y); 
  const hit = ray.intersectObject(fig, true).find(h => !up(h.object, o => !o.visible)); return hit ? up(hit.object, o => o.userData.key)?.userData.key || keyAt(fig.worldToLocal(hit.point.clone())) : null;
}
let mouse = null, moved = false, onLabel = null, onKey = null, onPart = null, idle = 0, thought = null;
const seen = new Set(), canHover = matchMedia('(hover:hover)').matches && !(innerWidth <= 760 && navigator.maxTouchPoints > 0);
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse = { x: e.clientX, y: e.clientY, free: e.target.closest?.('#stage') }; moved = true; });
addEventListener('pointerdown', () => { idle = 0; });
function think(dt, on) {
  if (!on) { if (onPart) el.style.cursor = ''; thought = onPart = null; idle = 0; }
  else {
    if (moved) { moved = false; onPart = mouse.free && !down ? pick(mouse.x, mouse.y) : null; el.style.cursor = onPart ? 'pointer' : ''; }
    let auto = null; if (!canHover && !calm) { idle += dt; if (idle > 1.5) auto = ORDER[Math.floor((idle - 1.5) / 4.5) % ORDER.length]; } // touch screens: the figure thinks by itself
    const want = onLabel || onPart || onKey || auto; thought = want || null;
  }
  for (const k of ORDER) { labels[k].classList.toggle('hot', k === thought); labels[k].classList.toggle('under', k === thought); }
}

const muteBtn = $('#mute'), showMute = () => { muteBtn.setAttribute('aria-pressed', muted()); muteBtn.title = muted() ? 'Turn sounds on' : 'Mute sounds'; }; muteBtn.onclick = () => { mute(!muted()); showMute(); }; showMute();
const menu = $('#menu'), sheet = $('#sheet'), card = $('#card');
const setMenu = on => { menu.hidden = !on; for (const n of document.body.children) if (n !== menu) n.inert = on; $('#menu-btn').setAttribute('aria-expanded', String(on)); if (on) menu.querySelector('a').focus(); };
$('#menu-btn').onclick = () => setMenu(menu.hidden); menu.querySelector('.close').onclick = () => { setMenu(false); $('#menu-btn').focus(); };
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

/* the reading sheet shows the site's own page for each section */
let shown = '';
function read(page) {
  if (page === shown) return; shown = page; const old = $('#sheet iframe'); if (old) old.remove(); if (!page) return;
  const f = document.createElement('iframe'); f.title = 'Section text'; f.src = page; $('#sheet-body').append(f);
}
addEventListener('message', e => {
  const f = $('#sheet iframe'), m = e.data; if (!f || e.source !== f.contentWindow || !m || m.site3d !== 1) return;
  if (m.levers) { for (const k in val) if (Number.isFinite(m.levers[k])) val[k] = m.levers[k]; terrain(); if (view === 'land') pins(marks); return; }
  const id = String(m.anchor || '');
  if (m.topo) { const known = DATA.themes.some(t => t.a === id); if (known) { if (view === 'topology' && playing) playing.jump(id); else wanted = id; } go('topology'); read(/^[a-z0-9-]+$/i.test(id) ? 'topology.html#' + id : 'topology.html'); return; }
  const stop = DATA.anchors[id]; if (!stop) return shut();
  go(stop); if (id !== stop) read('read.html#' + id);
});
const go = k => { if (location.hash !== '#' + k) { history.pushState(null, '', '#' + k); route(); } };
const bottom = () => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
let swap = 0, booted = false;
function route() {
  const id = location.hash.slice(1), key = ORDER.includes(id) ? id : null, next = key ? STOPS[key].view || key : 'world';
  if (key) bottom();
  open = key; sheet.hidden = !key; document.body.classList.toggle('has-panel', !!key); rotT = 0; if (next !== view || next === 'world') { card.hidden = true; }
  if (!key) { read(''); setMode('both'); }
  else {
    const i = ORDER.indexOf(key); $('#where').textContent = phone() ? STOPS[key].label : `${STOPS[key].label}, ${i + 1} of ${ORDER.length}`;
    $('#prev').disabled = i === 0; $('#next').disabled = i === ORDER.length - 1; $('#prev').onclick = () => { location.hash = ORDER[i - 1]; }; $('#next').innerHTML = ORDER[i + 1] ? `<i>Next: ${STOPS[ORDER[i + 1]].label} </i>→` : '→'; seen.add(key); labels[key].classList.add('seen'); $('#hint').textContent = `${seen.size} of ${ORDER.length} explored`;
    $('#next').onclick = () => { location.hash = ORDER[i + 1]; };
    read('read.html#' + key); if (!sheet.contains(document.activeElement)) $('#shut').focus({ preventScroll: true });
  }
  if (next === view) return; playing?.leave?.(); playing = null; grabbed = false; down = null;
  const cold = !booted; booted = true; if (cold && key) world.visible = false; view = next; clearTimeout(swap); if (!cold) $('#fade').classList.add('on');
  swap = setTimeout(async () => {
    await fontsOrSoon; if (view !== next) return; // moved on meanwhile
    playing = toy(view) || null; const sh = shot(view), lit = !!sh?.light; bgT.set(sh?.bg ?? 0x0a0a0a); bg.copy(bgT); document.body.classList.toggle('lit', lit);
    for (const k in GROUPS) GROUPS[k].visible = k === view; rotY = 0; snap = true;
    pins({ land: marks, orb: orbPins }[view] || []); $('#stage').style.cursor = '';
    if (view === 'tv') tune(filter); if (view === 'orb') panel({ title: 'Pull the circles apart', plain: 1 }); playing?.enter?.();
    size();
    $('#fade').classList.remove('on');
  }, calm || cold ? 0 : 320);
}
const shut = () => { refocus = open; history.replaceState(null, '', location.pathname + location.search); route(); };
function setMode(m) { mode = m; wide = m === 'text'; document.body.classList.toggle('wide', wide); document.body.classList.toggle('mini', m === '3d'); document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === m))); fit(); }
$('.modes').onclick = e => { const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); }; $('#shut').onclick = shut;
addEventListener('keydown', e => { if (e.key !== 'Escape') { if (open && menu.hidden && !wide && !e.metaKey && !e.ctrlKey && !e.altKey && !e.target.closest?.('input,textarea,select') && playing?.key?.(e)) e.preventDefault(); return; } if (!menu.hidden) { setMenu(false); $('#menu-btn').focus(); } else if (open) shut(); });
addEventListener('hashchange', route); addEventListener('popstate', route);

/* name tags over the 3D, and the card beneath it */
let active = [];
function pins(list) { active = list; $('#pins').innerHTML = list.map((m, i) => m.go ? `<button type="button" tabindex="-1" data-pin="${i}" class="${m.c || ''}">${m.h}</button>` : `<div class="${m.c || ''}">${m.h}</div>`).join(''); }
$('#pins').addEventListener('click', e => { const b = e.target.closest('[data-pin]'); if (b) active[+b.dataset.pin]?.go(); });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function panel(o) {
  const at = document.activeElement, keep = card.contains(at) ? at.dataset.tool ?? '#' + at.id : null, ti = esc(o.title || '');
  $('#card-text').innerHTML = `${o.kicker ? `<small>${esc(o.kicker)}</small>` : ''}${!o.title ? '' : o.plain ? `<p class="how">${ti}</p>` : o.href ? `<a href="${esc(o.href)}" target="_blank" rel="noopener">${ti}</a>` : `<b class="${o.small ? 'small' : ''}">${ti}</b>`}${o.text ? `<p>${esc(o.text)}</p>` : ''}${o.ask ? `<p class="ask">${esc(o.ask)}</p>` : ''}`;
  $('#card-text').hidden = !$('#card-text').innerHTML;
  $('#card-tools').innerHTML = (o.tools || []).map(x => `<button type="button" data-tool="${esc(x.id)}" ${'on' in x ? `aria-pressed="${!!x.on}"` : ''} class="${x.big ? 'base' : ''}" ${x.bg ? `style="background:${x.bg};color:${x.fg}"` : ''}>${x.dot ? `<i style="background:${x.dot}"></i>` : ''}${esc(x.t)}</button>`).join('');
  for (const [id, f] of [['#card-prev', o.prev], ['#card-next', o.next]]) { const b = $(id); b.hidden = !('prev' in o || 'next' in o); b.disabled = !f; b.onclick = f || null; }
  card.hidden = false; if (keep !== null) (keep[0] === '#' ? card.querySelector(keep) : card.querySelector(`[data-tool="${keep}"]`))?.focus({ preventScroll: true }); fit();
}
card.addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (!b) return; if (view === 'tv') tune(+b.dataset.tool); else playing?.tool?.(b.dataset.tool); });
$('#hint').textContent = canHover ? 'Point at a part to see what it is. Click to open it.' : 'Tap a part to open it. Drag to turn.';
$('.brand').onclick = e => { e.preventDefault(); if (open) shut(); scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' }); };
$('#begin').onclick = () => {
  const end = document.documentElement.scrollHeight - innerHeight, s = scrollY, t0 = performance.now();
  if (calm) return scrollTo(0, end);
  const step = t => { const q = clamp((t - t0) / 3200); scrollTo(0, s + (end - s) * (q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2)); if (q < 1 && !stick) requestAnimationFrame(step); };
  stick = false; requestAnimationFrame(step);
};
for (const ev of ['wheel', 'touchstart']) addEventListener(ev, () => { stick = true; }, { passive: true });

/* drag to turn, tap to open */
const el = $('#stage');
el.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary) return; el.setPointerCapture(e.pointerId); /* a drag that ends over the text still ends */ down = { x: e.clientX, y: e.clientY, r: rotT, px: e.clientX }; if (playing?.press) { aim(e.clientX, e.clientY); grabbed = !!playing.press(ray, e); } });
addEventListener('pointermove', e => {
  if (!e.isPrimary) return;
  if (down && e.pointerType === 'mouse' && !e.buttons) letGo(); // the release happened somewhere we couldn't see
  if (down && (e.buttons || e.pointerType === 'touch')) { aim(e.clientX, e.clientY); if (grabbed) playing?.move?.(ray, e); else { const lim = playing ? playing.spin ?? 1.15 : 1.15; rotT = clamp(down.r + (e.clientX - down.x) * .006, -lim, lim); playing?.drag?.(e, e.clientX - down.px); down.px = e.clientX; } }
  else if (playing?.hover && e.pointerType === 'mouse') { const on = e.target.closest?.('#stage'); if (on) aim(e.clientX, e.clientY); $('#stage').style.cursor = on && playing.hover(ray) ? 'pointer' : ''; }
});
const letGo = () => { down = null; if (grabbed) { grabbed = false; playing?.release?.(); } };
addEventListener('pointercancel', e => { if (e.isPrimary) letGo(); });
addEventListener('wheel', e => { if (playing?.wheel && e.target.closest?.('#stage')) playing.wheel(e.deltaY); }, { passive: true });
addEventListener('pointerup', e => {
  if (!down || !e.isPrimary) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null; aim(e.clientX, e.clientY);
  if (grabbed) { grabbed = false; playing?.release?.(ray); return; } playing?.release?.(); if (moved > 8) return;
  if (playing?.tap) return playing.tap(ray);
  if (view === 'tv') { const h = ray.intersectObject(tv, true)[0]?.object; if (h?.userData.filter !== undefined) tune(h.userData.filter); else if (h === screen) tune((filter + 1) % FILTERS.length); return; }
  if (view !== 'world') return;
  if (progress < .85) return;
  const key = pick(e.clientX, e.clientY); if (key) location.hash = key;
});

/* ---------- Frame ---------- */
let base = 10;
const sideW = () => open && !phone() && mode === 'both' ? sheet.offsetWidth : 0;
// the part of the 3D area that nothing covers
const gap = () => { const top = phone() ? 58 : 72, end = innerHeight - (phone() ? sheet.offsetHeight : 0) - (card.hidden ? 8 : card.offsetHeight + (phone() ? 16 : 36)); return { mid: (top + end) / 2, part: Math.max(.15, (end - top) / innerHeight) }; };
function fit() {
  const w = innerWidth, h = innerHeight, side = sideW(), st = document.documentElement.style; st.setProperty('--free', w - side + 'px'); st.setProperty('--sheet-h', (open && phone() ? sheet.offsetHeight : 0) + 'px');
  const tan = Math.tan(cam.fov * Math.PI / 360), s = shot(view), freeW = s ? (w - side) / w : 1, freeH = s && !wide ? gap().part * .97 : s ? .86 : 1, [W, H] = s ? [s.w, s.h] : tall ? [3.6, 8.5] : [8.1, 6.4];
  base = Math.max(H / 2 / tan / freeH, W / 2 / (tan * w / h) / freeW);
}
function size() { const w = innerWidth, h = innerHeight; arrange(); renderer.setSize(w, h); cam.aspect = w / h; fit(); }
const scroll = () => { const run = document.documentElement.scrollHeight - innerHeight; return run > 0 ? clamp(scrollY / run) : 0; };
const v2 = new T.Vector3(), v = new T.Vector3(), Q = new T.Quaternion(), ID = new T.Quaternion(), look = new T.Vector3();
let camP = new T.Vector3(0, 0, 14), last = 0;
function place(node, p, w, dx, dy) { node.style.transform = `translate(${Math.round(clamp(p.x + dx, 8, w - node.offsetWidth - 8))}px,${Math.round(clamp(p.y + dy, 62, innerHeight - node.offsetHeight - 8))}px)`; }
const toScreen = p => { v.copy(p).project(cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; };
function frame(ms) {
  requestAnimationFrame(frame); if (document.hidden || wide) { last = ms / 1000; return; } // nothing to see
  const t = ms / 1000, dt = Math.min(.05, t - last); last = t; const ease = 1 - Math.exp(-dt * 5), jump = calm || snap ? 1 : ease;
  progress += ((calm ? 1 : scroll()) - progress) * (calm ? 1 : ease);
  const p = clamp((progress - .06) / .8), done = progress > .9, inner = !world.visible;
  const hero = $('#hero'); hero.style.opacity = clamp(1 - scroll() * 4.2); hero.style.visibility = scroll() > .24 || open ? 'hidden' : '';
  bg.lerp(bgT, view === 'world' && world.visible ? jump : 0);
  if (!inner) {
    const unit = base * 2 * Math.tan(cam.fov * Math.PI / 360) / innerHeight; // scene units in one pixel
    for (const q of pieces) {
      const k = smooth((p - q.delay) / .45), f = 1 - k;
      q.m.position.copy(tall ? q.fromTall : q.from); if (!calm) { q.m.position.y += Math.sin(t * .5 + q.ph) * .14; q.m.position.x += Math.cos(t * .4 + q.ph) * .1; }
      v.copy(q.home).multiplyScalar(1 + drift * (.1 + (calm ? 0 : .05 * Math.sin(t * 1.4 + q.ph)))); v.addScaledVector(q.home, (q.lift += ((thought === q.key ? .07 : 0) - q.lift) * ease)); q.m.position.lerp(v, k);
      Q.copy(q.rot); if (!calm) Q.multiply(new T.Quaternion().setFromAxisAngle(v.set(.3, 1, .2).normalize(), t * .12)); q.m.quaternion.copy(Q).slerp(ID, k);
      q.m.scale.setScalar(.99 - f * .28);
    }
    const beat = calm ? 0 : Math.max(0, Math.sin(t * 6.3)) ** 6, hk = smooth((p - .72) / .22);
    heart.position.set(.15, .1 + (1 - hk) * 2, .74 + (1 - hk) * 4 + drift * .25); heart.scale.setScalar(Math.max(.001, hk * (1 + drift * .5 + beat * .06 + (thought === 'music' ? .12 : 0)))); glow.intensity = hk * (1 + beat * 1.5 + drift * .8);
    for (const k of CARDS) {
      const a = smooth((p - .5) / .42), j = smooth((p - .86) / .14);
      spring(k, 'hot', done && thought === k.key ? 1 : 0, dt, calm ? 900 : 70, calm ? 60 : 13); const f = k.hot, size = (tall ? .81 : Math.max(1.05, 350 / 2.1 * unit)), face = f > .5;
      v.copy(k.home); if (tall) v.lerp(v2.set(0, clamp(k.home.y, -2.3, 1.9), 1.7), f); else v.lerp(v2.set(k.home.x * .9, clamp(k.home.y, -1.7, 1.75), 1.2), f);
      k.g.position.copy(tall ? k.fromTall : k.from).lerp(v, a); k.g.rotation.set((1 - a) * k.spin * .4, (1 - a) * k.spin * .5 - rotY * .7 + f * Math.PI, (1 - a) * k.spin + (calm ? 0 : Math.sin(t * .7 + k.spin) * .03 * (1 - f)));
      k.front.visible = !face; k.back.visible = face; k.g.scale.setScalar((k.s * (.7 + .3 * a)) * (1 - clamp(f)) + size * clamp(f)); if (k.key === 'convergence') k.front.rotation.z = calm ? 0 : Math.sin(t * .5) * .5; if (k.key === 'topology') k.front.children[0].rotation.z = calm ? 0 : t * .3;
      const vis = j > .01 && (tall ? k.key === 'topology' || Math.abs(k.home.y) < 2.7 : k.key !== 'topology'); k.tube.visible = k.pulse.visible = vis; k.dots.forEach(d => d.visible = vis);
      k.tube.geometry.setDrawRange(0, Math.floor(24 * j) * 8 * 6); k.dots[1].scale.setScalar(Math.max(.01, j));
      k.pulse.position.copy(k.curve.getPoint(calm ? .5 : (t * .35 + Math.abs(k.spin)) % 1)); k.pulse.position.z += .05;
    }
  }
  rotY += (rotT + (calm || inner ? 0 : Math.sin(t * .35) * .13 * (open ? .4 : 1)) - rotY) * jump;
  world.rotation.y = rotY; land.rotation.y = rotY * .45;
  orbSpin.rotation.y = rotY + (calm ? 0 : Math.sin(t * .4) * .22); core.rotation.set(t * .2, t * .3, 0); if (calm) core.rotation.set(0, 0, 0);
  playing?.frame?.(t, dt, rotY);
  if (tv.visible) { tv.rotation.y = rotY * .8 + (calm ? 0 : Math.sin(t * .5) * .1); dial.rotation.z += (knobTurn - dial.rotation.z) * jump; const u = screenMat.uniforms; u.t.value = calm ? 0 : t % 100; u.burst.value = Math.max(0, u.burst.value - dt * 3); }
  // camera
  const gy = open ? 0 : tall ? -.3 : .12, cy = tv.visible ? .45 : 0;
  camP.lerp(land.visible ? v.set(0, base * .3 + .5, base * .97) : inner ? v.set(0, cy, base) : v.set(0, gy, base), jump); cam.position.copy(camP);
  look.lerp(land.visible ? v.set(0, .8, 0) : v.set(0, inner ? cy : gy, 0), jump); cam.lookAt(look);
  const w = innerWidth, h = innerHeight, intro = open ? 0 : 1 - smooth(progress / .5), side = sideW();
  const nx = side ? side / 2 : tall || open ? 0 : -w * .14 * intro, ny = inner ? (wide ? 0 : h / 2 - gap().mid) : tall ? h * .17 * intro : 0;
  vx += (nx - vx) * jump; vy += (ny - vy) * jump; cam.setViewOffset(w, h, vx, vy, w, h); snap = false;
  renderer.render(scene, cam);
  // labels
  const on = done && !open && !inner; $('#labels').classList.toggle('on', on); document.body.classList.toggle('slips', tall); $('#hint').classList.toggle('on', on);
  if (on) { if (refocus) { labels[refocus].focus({ preventScroll: true }); if (document.activeElement === labels[refocus]) refocus = null; } world.updateMatrixWorld(); for (const key of ORDER) {
    const k = CARDS.find(x => x.key === key), b = labels[key], p3 = new T.Vector3(k.home.x, k.home.y - k.h * k.s / 2, k.home.z + .1);
    place(b, toScreen(world.localToWorld(p3)), w, -b.offsetWidth / 2, tall ? -18 : -10);
  } }
  think(dt, on);
  if (inner) { const g = GROUPS[view]; if (g?.visible) { const holder = view === 'orb' ? orbSpin : g; holder.updateMatrixWorld(); [...$('#pins').children].forEach((d, i) => { const m = active[i]; if (m) place(d, toScreen(m.o ? m.o.getWorldPosition(new T.Vector3()).add(v.set(0, m.dy || 0, 0)) : holder.localToWorld(new T.Vector3().fromArray(m.p))), w - side, -d.offsetWidth / 2, m.d ? (m.d > 0 ? 12 : -d.offsetHeight - 12) : -d.offsetHeight / 2); }); } }
  $('#pins').style.visibility = inner && !wide ? 'visible' : 'hidden';
}
addEventListener('resize', () => { if (open) bottom(); size(); });
history.scrollRestoration = 'manual';
T.DefaultLoadingManager.onLoad = () => renderer.render(scene, cam);
size(); route(); frame(performance.now());
