// Career: match the bases to build a strand, one position per base pair. Then edit it with enzymes.
import { C, spring, clamp, rnd } from '../kit.js'; import { blip, drum } from '../audio.js';
export default c => {
  const { T, kit, DATA } = c, jobs = DATA.jobs.slice(0, 18), N = jobs.length, PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' }, TINT = { A: C.ochre, T: C.blue, G: C.cream, C: C.cobalt }, HEX = { A: '#e7a52a', T: '#5876a3', G: '#f3ecdc', C: '#0b379e' }, DARK = { A: '#0a0a0a', T: '#fff', G: '#0a0a0a', C: '#fff' };
  const SEQ = ('CA' + 'GAATTC' + 'GTACGGATCA').slice(0, N), SITE = N >= 8 ? 2 : -1, R = 1.12, STEP = .74, TURN = Math.PI * 2 / 10.5, hy = u => ((N - 1) / 2 - u) * STEP;
  const group = new T.Group(), hx = new T.Group(); group.add(hx);
  const glyph = {}; function letter(b, x, dir) { const m = glyph[b] ||= (() => { const s = kit.sign(.34, .34, 128); s.userData.write([[b, .8, 850, DARK[b]]]); return s; })(); const o = new T.Mesh(m.geometry, m.material); o.position.set(x, 0, dir * .13); if (dir < 0) o.rotation.y = Math.PI; return o; }
  const H = .2, t = .12, edge = (left, right, off) => { const pur = /[AG]/.test(left), s = pur ? 1 : -1, xj = (pur ? .16 : -.16) + off, tab = /[AT]/.test(left) ? [[xj + s * .2, 0]] : Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 + Math.PI * i / 8; return [xj + s * .15 * Math.cos(a), t * Math.sin(a)]; }); return [[xj, -H], [xj, -t], ...tab, [xj, t], [xj, H]]; };
  function ribbon(side, a, b, color) { // a paper band wound round the axis
    const pos = [], col = [], uvs = [], k = new T.Color(color), w = new T.Color(C.cream), n = Math.ceil((b - a) * 12), P = (u, r, y) => { const th = -u * TURN; return [side * r * Math.cos(th), hy(u) + y, -side * r * Math.sin(th)]; };
    const jag = Array.from({ length: n + 1 }, () => [(rnd() - .5) * .03, (rnd() - .5) * .03]), quad = (p, q, r, s, cl) => { for (const v of [p, q, r, p, r, s]) { pos.push(...v); col.push(cl.r, cl.g, cl.b); uvs.push(v[0] * .5 + v[2] * .5, v[1] * .5); } };
    const O = R + .055, I = R - .035;
    for (let i = 0; i < n; i++) { const u = a + (b - a) * i / n, v = a + (b - a) * (i + 1) / n, [l0, h0] = jag[i], [l1, h1] = jag[i + 1], L = -.21, B = -.16, D = .16, U = .21;
      quad(P(u, O, L + l0), P(v, O, L + l1), P(v, O, B + l1), P(u, O, B + l0), w); quad(P(u, O, B + l0), P(v, O, B + l1), P(v, O, D + h1), P(u, O, D + h0), k); quad(P(u, O, D + h0), P(v, O, D + h1), P(v, O, U + h1), P(u, O, U + h0), w);
      quad(P(u, I, U + h0), P(v, I, U + h1), P(v, I, L + l1), P(u, I, L + l0), k); quad(P(u, O, U + h0), P(v, O, U + h1), P(v, I, U + h1), P(u, I, U + h0), w); quad(P(u, I, L + l0), P(v, I, L + l1), P(v, O, L + l1), P(u, O, L + l0), w); }
    for (const u of [a, b]) quad(P(u, O, -.21), P(u, O, .21), P(u, I, .21), P(u, I, -.21), w);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals();
    return kit.mesh(g, kit.paper(0xffffff, { vertexColors: true, side: T.DoubleSide }));
  }
  const L = [], Rt = [];
  for (let i = 0; i < N; i++) {
    const b = SEQ[i], p = PAIR[b], a = i ? i - .5 : -.95, z = i < N - 1 ? i + .5 : N - .05;
    const mk = (list, side, base, pts) => { const g = new T.Group(), arm = new T.Group(), m = kit.torn(pts, TINT[base], { d: .13, rim: .035, n: 60 }); m.position.z = -.07; arm.add(m, letter(base, side * .58, 1), letter(base, side * .58, -1)); arm.position.y = hy(i); arm.rotation.y = -i * TURN; g.add(arm, ribbon(side, a, z, side < 0 ? C.navy : C.ochre)); g.traverse(o => { o.userData.rung = i; }); hx.add(g); g.visible = side < 0; list.push({ g, arm, p: side < 0 ? 1 : 0, y: 0, shake: 0 }); };
    mk(L, -1, b, [[-R, -H], ...edge(b, p, -.012), [-R, H]]); mk(Rt, 1, p, [[R, H], ...edge(b, p, .03).reverse(), [R, -H]]);
  }
  const cutter = new T.Group(); group.add(cutter); cutter.visible = false; const blades = [1, -1].map(s => { const g = new T.Group(), b = kit.torn([[0, -.07], [-1.15, .02], [-1.2, .07], [0, .1]], C.slate, { d: .06, rim: .03, n: 50 }), h = kit.mesh(new T.TorusGeometry(.24, .07, 10, 28), C.yellow, .72, s * -.2, .05); b.scale.y = s; g.add(b, kit.rod([0, 0, .05], [.55, s * -.14, .05], .06, C.yellow), h); cutter.add(g); return g; });
  let made = 0, sel = N - 1, cut = null, snip = 0, plan = null, note = '', flash = 0;
  const cur = () => N - 1 - made, done = () => made >= N;
  function show() {
    const j = jobs[sel], first = made === 0;
    if (!done()) { const b = SEQ[cur()]; c.panel({ kicker: first ? 'Build the strand' : j.l, title: first ? 'Match each base to build the career, from training to today' : j.t, text: first ? '' : j.p, ask: note || `What pairs with ${b}?`, tools: [...'ATGC'].map(x => ({ id: x, t: x, bg: HEX[x], fg: DARK[x], big: 1 })).concat({ id: 'auto', t: 'Build it for me' }) }); }
    else c.panel({ kicker: j.l, title: j.t, text: j.p, ask: note, tools: cut ? [{ id: 'ligase', t: 'Ligase: rejoin', on: 1 }, { id: 'again', t: 'Start over' }] : [{ id: 'cas9', t: 'Cas9: cut here' }, ...(SITE >= 0 ? [{ id: 'ecori', t: 'EcoRI: cut at GAATTC' }] : []), { id: 'again', t: 'Start over' }], prev: sel < N - 1 ? () => go(sel + 1) : null, next: sel > 0 ? () => go(sel - 1) : null });
  }
  const go = i => { sel = clamp(i, 0, N - 1); note = ''; show(); };
  function match(b) { const want = PAIR[SEQ[cur()]]; if (b !== want) { note = `${SEQ[cur()]} doesn’t pair with ${b}. Try another.`; L[cur()].shake = 1; drum('tom'); return show(); } note = ''; Rt[cur()].on = true; sel = cur(); made++; blip(60 + [0, 2, 4, 7, 9][made % 5] + 12 * Math.floor(made / 5)); if (done()) note = 'Built. Now edit it with enzymes.'; show(); }
  function act(p) { plan = p; snip = .001; cutter.visible = true; }
  let auto = 0;
  return {
    group, shot: { w: 4.6, h: 4.3, bg: C.ink }, spin: 9,
    enter: show, leave() { auto = 0; },
    tool(id) { if ('ATGC'.includes(id)) return match(id); if (id === 'auto') auto = .01; if (id === 'again') { plan = null; snip = auto = 0; cutter.visible = false; made = 0; sel = N - 1; cut = null; note = ''; Rt.forEach(r => { r.on = false; }); show(); } if (id === 'cas9') act({ l: Math.min(sel, N - 2), r: Math.min(sel, N - 2), say: 'Cas9 cuts straight across both strands.' }); if (id === 'ecori') { sel = SITE + 2; act({ l: SITE, r: SITE + 4, say: 'EcoRI cuts GAATTC in a step, leaving sticky ends.' }); } if (id === 'ligase') { cut = null; note = 'Ligase sealed the strand.'; blip(79); show(); } },
    key(e) { const k = e.key.toUpperCase(); if (!done() && 'ATGC'.includes(k) && k.length === 1) { match(k); return true; } },
    tap(ray) { const h = ray.intersectObject(hx, true).find(x => x.object.visible); const i = h?.object.userData.rung; if (i !== undefined && i > cur()) go(i); },
    frame(tm, dt, rot) {
      if (auto) { auto += dt; if (auto > .32) { auto = .01; if (done()) auto = 0; else match(PAIR[SEQ[cur()]]); } }
      const focus = done() ? sel : cur(), want = focus * TURN + .28; hx.rotation.y += (want - hx.rotation.y) * (c.calm ? 1 : 1 - Math.exp(-dt * 4)); group.rotation.y = rot; const mid = cut ? (cut.l + cut.r) / 2 + .5 : focus; hx.position.y += (-hy(mid) - hx.position.y) * (c.calm ? 1 : 1 - Math.exp(-dt * 5));
      for (let i = 0; i < N; i++) { const l = L[i], r = Rt[i]; spring(r, 'p', r.on ? 1 : 0, dt, 70, 12); r.g.visible = r.p > .02; const th = -i * TURN, o = (1 - r.p) * 2.4; r.g.position.x = Math.cos(th) * o; r.g.position.z = -Math.sin(th) * o; l.shake *= Math.exp(-dt * 5); l.arm.position.x = Math.sin(tm * 46) * .07 * l.shake;
        for (const [q, k] of [[l, 'l'], [r, 'r']]) { spring(q, 'y', cut ? (i <= cut[k] ? .62 : -.62) : 0, dt, 60, 9); q.g.position.y = q.y; }
        const next = !done() && i === cur(); l.arm.children[0].userData.front.material.emissive.setHex(next || (done() && i === sel) ? 0x5a4a10 : 0); }
      if (snip) { snip += dt / (c.calm ? .05 : .95); const s = snip, x = s < .45 ? 3.6 - (3.6 - 1.45) * (s / .45) : s > .7 ? 1.45 + (s - .7) * 8 : 1.45, open = s < .45 ? .42 : s < .55 ? .42 * (1 - (s - .45) / .1) : s > .7 ? .3 : 0; cutter.position.set(x, 0, 1.25); blades[0].rotation.z = -open; blades[1].rotation.z = open; if (s > .53 && plan) { cut = plan; note = plan.say; plan = null; drum('snare', undefined, .5); show(); } if (s > 1) { snip = 0; cutter.visible = false; } }
    },
  };
};
