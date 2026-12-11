// Music: four instruments a visitor can really play, and a jazz trio to play along with.
import { C, spring, clamp, rnd } from '../kit.js'; import { audio, piano, bass, drum, sax } from '../audio.js';
export default c => {
  const { T, kit } = c, gold = new T.Color(C.yellow), group = new T.Group(), stage = {}; for (const k of ['piano', 'bass', 'sax', 'drums']) { stage[k] = new T.Group(); group.add(stage[k]); }
  let now = 'piano', band = false, beat = 0, nextAt = 0, held = null, cue = [];
  const scale = [0, 2, 3, 5, 7, 9, 10], inD = (i, base) => base + Math.floor(i / 7) * 12 + scale[((i % 7) + 7) % 7]; // D Dorian
  /* piano */
  const keys = [], K = new T.Group(); stage.piano.add(K); K.rotation.x = .62; K.position.set(0, -.35, .6);
  { const W = [0, 2, 4, 5, 7, 9, 11], B = [1, 3, null, 6, 8, 10], w = .37, n = 14, x0 = -(n - 1) / 2 * w;
    for (let i = 0; i < n; i++) { const note = 60 - 12 + 12 * Math.floor(i / 7) + W[i % 7] + 0, g = new T.Group(); g.position.set(x0 + i * w, 0, -.85); const m = kit.mesh(new T.BoxGeometry(w - .03, .16, 1.75), kit.paper(0xfffaf0), 0, 0, .87); g.add(m); m.userData.key = keys.length; keys.push({ g, m, note, r: 0, base: 0xfffaf0 }); K.add(g); }
    for (let i = 0; i < n; i++) { const b = B[i % 7]; if (b == null) continue; const g = new T.Group(); g.position.set(x0 + (i + .5) * w, .13, -.85); const m = kit.mesh(new T.BoxGeometry(.22, .2, 1.1), kit.paper(0x1d2938), 0, 0, .54); g.add(m); m.userData.key = keys.length; keys.push({ g, m, note: 48 + 12 * Math.floor(i / 7) + b, r: 0, base: 0x1d2938 }); K.add(g); }
    K.add(kit.mesh(new T.BoxGeometry(5.8, .5, .5), C.ochre, 0, -.05, -1.12), kit.mesh(new T.BoxGeometry(.28, .5, 2.3), C.ochre, -2.77, -.05, -.1), kit.mesh(new T.BoxGeometry(.28, .5, 2.3), C.ochre, 2.77, -.05, -.1), kit.mesh(new T.BoxGeometry(5.8, .2, .3), C.navy, 0, -.16, 1.08));
    const board = kit.torn(kit.rect(5.9, 1.75, .12), C.navy, { d: .14, rim: .06 }); board.position.set(0, 1.35, -.75); stage.piano.add(board);
    const page = kit.torn(kit.rect(1.9, 1.2), 0xfffaf0, { d: .03, rim: .03 }); page.position.set(0, 1.4, -.5); page.rotation.x = -.08; stage.piano.add(page);
    for (let r = 0; r < 2; r++) for (let l = 0; l < 5; l++) stage.piano.add(kit.mesh(new T.BoxGeometry(1.6, .012, .01), 0x34465c, 0, 1.72 - r * .5 - l * .07, -.43)); for (let i = 0; i < 9; i++) stage.piano.add(Object.assign(kit.mesh(new T.CylinderGeometry(.045, .045, .02, 14), C.ochre, -.68 + i * .17, 1.46 + ((i * 5) % 7) * .05 - (i % 2) * .5, -.42), {}));
    stage.piano.children.forEach(m => { if (m.geometry?.type === 'CylinderGeometry') m.rotation.x = Math.PI / 2; });
  }
  /* bass */
  const bp = kit.pic('bass', 4.7); stage.bass.add(bp); const strings = []; for (let i = 0; i < 4; i++) { const m = kit.mesh(new T.CylinderGeometry(.014, .014, 3.5, 6), C.cream, -.11 + i * .073, .12, .07); stage.bass.add(m); strings.push({ m, x: m.position.x, v: 0, open: [40, 45, 50, 55][i] }); }
  const hitB = kit.mesh(new T.PlaneGeometry(2.6, 4.7), new T.MeshBasicMaterial({ visible: false })); stage.bass.add(hitB);
  /* sax */
  const sp = kit.pic('sax', 4.5); stage.sax.add(sp); const hitS = kit.mesh(new T.PlaneGeometry(3.2, 4.6), new T.MeshBasicMaterial({ visible: false })); stage.sax.add(hitS); let puff = 0;
  /* drums */
  const kit3 = []; function pad(name, o, r) { o.traverse(m => { m.userData.drum = kit3.length; }); stage.drums.add(o); kit3.push({ name, o, s: 1, r: 0, y: o.position.y }); }
  const barrel = (r, h, col, head = 0xfffaf0) => { const g = new T.Group(); g.add(kit.mesh(new T.CylinderGeometry(r, r, h, 40), col), kit.mesh(new T.CylinderGeometry(r * 1.04, r * 1.04, .06, 40), C.cream, 0, h / 2, 0), kit.mesh(new T.CylinderGeometry(r * .96, r * .96, .08, 40), head, 0, h / 2 + .005, 0)); return g; };
  { const k = barrel(.95, .7, C.navy); k.rotation.x = Math.PI / 2; k.position.set(0, -.75, 0); const dot = kit.mesh(new T.CylinderGeometry(.42, .42, .1, 32), C.ochre, 0, .36, 0); k.add(dot); pad('kick', k);
    const tl = barrel(.5, .5, C.ochre); tl.position.set(-.55, .65, .1); tl.rotation.x = .6; pad('tom', tl); const tr = barrel(.55, .5, C.ochre); tr.position.set(.6, .65, .1); tr.rotation.x = .6; pad('tom', tr);
    const sn = barrel(.62, .34, C.slate); sn.position.set(-1.35, -.35, .75); sn.rotation.x = .65; pad('snare', sn);
    const cym = (x, y, r, name) => { const g = new T.Group(); g.add(kit.mesh(new T.CylinderGeometry(.08, r, .12, 44), C.yellow), kit.mesh(new T.CylinderGeometry(r * .5, r * .52, .13, 30), C.ochre, 0, .01, 0)); g.position.set(x, y, .3); g.rotation.x = .55; stage.drums.add(kit.rod([x, y, .25], [x, -1.65, .1], .03, C.slate)); pad(name, g); };
    cym(-2, .55, .6, 'hat'); cym(1.85, 1.1, .85, 'ride'); stage.drums.add(kit.rod([-1.35, -.5, .6], [-1.35, -1.65, .5], .04, C.slate)); }
  /* notes that fly up */
  const notes = Array.from({ length: 16 }, (_, i) => { const g = new T.Group(), col = [C.yellow, C.ochre, C.cream, C.blue][i % 4], m = kit.paper(col), e = kit.mesh(new T.CylinderGeometry(.11, .11, .05, 18), m); e.rotation.set(Math.PI / 2, 0, 0); e.scale.set(1.25, 1, .9); g.add(e, kit.mesh(new T.BoxGeometry(.035, .45, .04), m, .11, .22, 0)); if (i % 2) g.add(kit.mesh(new T.BoxGeometry(.17, .07, .04), m, .18, .42, 0)); g.visible = false; group.add(g); return { g, a: 9 }; }); let ni = 0;
  const fly = p => { const n = notes[ni++ % notes.length]; n.a = 0; n.x = p.x; n.y = p.y; n.z = p.z; n.d = (rnd() - .5) * 1.4; };
  const at = o => group.worldToLocal(o.getWorldPosition(new T.Vector3())); const v = new T.Vector3();
  function strike(k, vel) { k.r = .09; k.lit = 1; piano(k.note, undefined, vel); v.copy(k.m.position).setZ(1.2); fly(group.worldToLocal(k.g.localToWorld(v.clone()))); }
  const bang = d => { d.s = .86; d.r = .2; drum(d.name); fly(at(d.o).add(new T.Vector3(0, .3, .6))); };
  let lastB = -1, lastS = null;
  function play(ray, fresh) {
    if (now === 'piano') { const h = ray.intersectObjects(keys.map(k => k.m))[0]?.object.userData.key; if (h !== undefined && h !== held) { held = h; strike(keys[h]); return true; } return h !== undefined; }
    if (now === 'drums') { const h = ray.intersectObject(stage.drums, true)[0]?.object.userData.drum; if (h !== undefined && (fresh || h !== held)) { held = h; bang(kit3[h]); return true; } return h !== undefined; }
    if (now === 'bass') { const h = ray.intersectObject(hitB)[0]; if (!h) return false; const p = group.worldToLocal(h.point.clone()), i = clamp(Math.round((p.x + .11) / .073), 0, 3), step = Math.round(clamp((1.9 - p.y) / 3.4) * 7), id = i * 10 + step; if (fresh || (i !== Math.floor(lastB / 10))) { const s = strings[i]; s.v = .09; bass(s.open + [0, 2, 3, 5, 7, 8, 10, 12][step]); fly(new T.Vector3(p.x, p.y, .5)); } lastB = id; return true; }
    const h = ray.intersectObject(hitS)[0]; if (!h) return false; const p = group.worldToLocal(h.point.clone()), n = inD(Math.round(clamp((p.y + 2.1) / 4.2) * 14), 50); if (n !== lastS) { sax(n); puff = 1; lastS = n; fly(new T.Vector3(.75, 1.0, .5)); } return true;
  }
  const NAME = { piano: 'Piano', bass: 'Bass', sax: 'Sax', drums: 'Drums' }, HOW = { piano: 'Press or slide across the keys.' + (matchMedia('(hover:hover)').matches && innerWidth > 760 ? ' On a computer keyboard, A to J plays too.' : ''), bass: 'Pluck the strings. Lower down is higher in pitch.', sax: 'Press and slide up or down to bend the melody.', drums: 'Tap any drum or cymbal.' };
  const show = () => c.panel({ title: HOW[now], plain: 1, tools: Object.keys(NAME).map(k => ({ id: k, t: NAME[k], on: k === now })).concat({ id: 'band', t: band ? 'Stop the trio' : 'Play with a trio', on: band }) });
  const line = [38, 41, 45, 47, 43, 47, 50, 52, 48, 45, 43, 40, 41, 40, 38, 37];
  function swing() { const ac = audio(); if (nextAt < ac.currentTime) { nextAt = ac.currentTime + .05; cue = []; } while (nextAt < ac.currentTime + .25) { const b = beat % 16, q = 60 / 132; drum('ride', nextAt, .8); if (b % 2) { drum('hat', nextAt, .7); drum('ride', nextAt + q * .667, .6); } bass(line[b], nextAt, .34); if (b % 4 === 2) for (const n of [[60, 65, 69], [59, 65, 67], [60, 64, 67], [57, 60, 65]][Math.floor(b / 4)]) piano(n, nextAt + q * .667, .07); cue.push(nextAt); beat++; nextAt += q; } }
  const stop = () => { band = false; cue = []; };
  return {
    group, get shot() { return { ...{ piano: { w: 7, h: 4.6 }, bass: { w: 3.4, h: 5.2 }, sax: { w: 4, h: 5 }, drums: { w: 5.6, h: 4.2 } }[now], bg: C.ink }; }, spin: 0,
    enter: show, leave() { held = null; lastS = null; stop(); sax(null); },
    tool(id) { if (id === 'band') { band = !band; if (band) { nextAt = audio().currentTime + .1; beat = 0; } else stop(); } else { now = id; c.refit(); } show(); },
    press(ray) { held = null; lastB = -1; lastS = null; return play(ray, true); }, move(ray) { play(ray, false); }, release() { held = null; sax(null); lastS = null; },
    key(e) { if (e.key.length !== 1) return; const i = 'awsedftgyhuj'.indexOf(e.key.toLowerCase()); if (now === 'piano' && i >= 0 && !e.repeat) { const k = keys.find(k => k.note === 60 + i); if (k) strike(k); return true; } },
    hover(ray) { return now === 'piano' ? !!ray.intersectObjects(keys.map(k => k.m))[0] : true; },
    frame(t, dt) {
      if (band) swing(); if (cue.length && audio().currentTime > cue[0]) { cue.shift(); for (const k of Object.values(stage)) k.userData.bump = 1; }
      for (const k in stage) { const g = stage[k]; g.visible = k === now; g.userData.bump = (g.userData.bump || 0) * Math.exp(-dt * 8); g.scale.setScalar(1 + (c.calm ? 0 : g.userData.bump * .012)); g.rotation.y = c.calm ? 0 : Math.sin(t * .5) * (k === 'piano' ? .05 : .16); }
      for (const k of keys) { if (keys[held] !== k) k.r *= Math.exp(-dt * 10); k.g.rotation.x = k.r; k.lit = (k.lit || 0) * Math.exp(-dt * 5); k.m.material.color.setHex(k.base).lerp(gold, k.lit); }
      for (const s of strings) { s.v *= Math.exp(-dt * 3); s.m.position.x = s.x + Math.sin(t * 90) * s.v; } puff *= Math.exp(-dt * 4); sp.rotation.z = -puff * .05; bp.rotation.z = strings.reduce((a, s) => a + s.v, 0) * .08;
      for (const d of kit3) { spring(d, 's', 1, dt, 260, 12); d.o.scale.set(1 + (1 - d.s) * .4, d.s, 1 + (1 - d.s) * .4); if (/hat|ride/.test(d.name)) { d.r *= Math.exp(-dt * 2.5); d.o.rotation.z = Math.sin(t * 22) * d.r; } }
      for (const n of notes) { n.a += dt; n.g.visible = n.a < 1.6; if (!n.g.visible) continue; n.g.position.set(n.x + n.d * n.a * .6 + Math.sin(n.a * 5) * .1, n.y + n.a * 1.3, n.z + .2); n.g.rotation.z = n.d * n.a * .5; n.g.scale.setScalar(Math.min(1, n.a * 8) * (n.a > 1.1 ? (1.6 - n.a) * 2 : 1)); }
    },
  };
};
