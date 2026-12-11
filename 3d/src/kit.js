// Paper-collage building blocks shared by every scene.
import * as T from 'three';
export const C = { ink: 0x0a0a0a, navy: 0x34465c, blue: 0x5876a3, slate: 0x7b8794, ochre: 0xe7a52a, cream: 0xf3ecdc, yellow: 0xffe202, cobalt: 0x0b379e };
let seed = 91; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
/* damped spring on o[k] */
export function spring(o, k, to, dt, stiff = 120, damp = 13) { const v = k + 'V', n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; o[v] = o[v] || 0; for (let i = 0; i < n; i++) { o[v] += ((to - o[k]) * stiff - o[v] * damp) * h; o[k] += o[v] * h; } return o[k]; }
const RATIO = { table: 680 / 626, molecule: 680 / 653, dome: 680 / 512, mic: 661 / 680, record: 625 / 680, watch: 299 / 680, brain: 680 / 624, mailbox: 529 / 680, lung: 680 / 660, colon: 624 / 680, thyroid: 680 / 622, ribbon: 467 / 680, ruler: 680 / 533, molkey: 421 / 680, crowd: 1 / (598 / 680), balance: 680 / 584, bass: 288 / 680, sax: 327 / 680 };

export function makeKit(loader, grain, IMG) {
  const paper = (color, o) => new T.MeshStandardMaterial({ color, map: grain, roughness: .95, ...o });
  const uv = (g, k = .45) => { g.attributes.uv.array.forEach((u, i, a) => a[i] = u * k); return g; };
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, typeof m === 'number' ? paper(m) : m); o.castShadow = o.receiveShadow = true; o.position.set(x, y, z); return o; };
  const poly = pts => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
  const solid = (pts, d, m, b = .015) => mesh(uv(new T.ExtrudeGeometry(poly(pts), { depth: d, bevelSize: b, bevelThickness: b, bevelSegments: 2 })), m);
  /* a cut shape lying on a slightly larger sheet with a torn cream edge */
  function torn(pts, color, { d = .1, rim = .05, n = 90 } = {}) {
    const g = new T.Group(), raw = poly(pts).getSpacedPoints(n), edge = [];
    const area = raw.reduce((s, p, i) => { const q = raw[(i + 1) % raw.length]; return s + p.x * q.y - q.x * p.y; }, 0), sg = area > 0 ? 1 : -1;
    for (let i = 0; i < raw.length - 1; i++) { const a = raw[(i + raw.length - 2) % (raw.length - 1)], b = raw[(i + 1) % (raw.length - 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, w = rim * (.45 + rnd() * .75); edge.push([raw[i].x + dy / l * w * sg, raw[i].y - dx / l * w * sg]); }
    const back = solid(edge, d * .75, C.cream, .004), front = solid(pts, d, color); back.position.z = 0; front.position.z = d * .3; g.add(back, front); g.userData.front = front; return g;
  }
  const blob = (r, n = 34, rough = .09) => { const f = [rnd() * 6, rnd() * 6, rnd() * 6]; return Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = r * (1 + rough * (Math.sin(a * 2 + f[0]) + .6 * Math.sin(a * 3 + f[1]) + .35 * Math.sin(a * 5 + f[2])) + (rnd() - .5) * .03); return [Math.cos(a) * k, Math.sin(a) * k]; }); };
  const rect = (w, h, r = .04) => [[-w / 2 + r, -h / 2], [w / 2 - r, -h / 2], [w / 2, -h / 2 + r], [w / 2, h / 2 - r], [w / 2 - r, h / 2], [-w / 2 + r, h / 2], [-w / 2, h / 2 - r], [-w / 2, -h / 2 + r]];
  const ring = (r, n = 28) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r]);
  /* a picture cut out of thick paper */
  const maps = {};
  function pic(name, h, { tint, w } = {}) {
    const map = maps[name] ||= (() => { const t = loader.load(IMG[name]); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; })();
    if (w) h = w / RATIO[name]; const g = new T.Group(), geo = new T.PlaneGeometry(h * RATIO[name], h), o = { map, alphaTest: .5, roughness: .95, side: T.DoubleSide };
    const f = new T.Mesh(geo, new T.MeshStandardMaterial({ ...o, color: tint ?? 0xffffff, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: tint === undefined ? .16 : 0 })); f.castShadow = true; g.add(f);
    const e = new T.MeshStandardMaterial({ ...o, color: 0xb9b09c }); for (let i = 1; i < 4; i++) { const b = new T.Mesh(geo, e); b.position.z = -i * .014; g.add(b); }
    g.userData.face = f; g.userData.w = h * RATIO[name]; g.userData.h = h; return g;
  }
  /* printed text: write([[text, size, weight, colour?], ...], { bg, align, pad }) */
  function sign(w, h, px = 512, o = {}) {
    const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * h / w); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, ...o }));
    m.userData.write = (rows, { bg, align = 'center', pad = .06, top } = {}) => {
      const c = cv.getContext('2d'), W = cv.width, H = cv.height, p = W * pad, out = []; c.clearRect(0, 0, W, H); if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); }
      for (const [s, size, wt = 700, col = '#0a0a0a'] of rows) { const z = size * W; c.font = `${wt} ${z}px Archivo, sans-serif`; let l = ''; for (const word of String(s).split(' ')) { if (l && c.measureText(l + ' ' + word).width > W - 2 * p) { out.push([l, z, wt, col]); l = word; } else l = l ? l + ' ' + word : word; } out.push([l, z, wt, col]); }
      let y = top !== undefined ? top * W : H / 2 - out.reduce((s, l) => s + l[1] * 1.18, 0) / 2; c.textAlign = align; c.textBaseline = 'middle';
      for (const [l, z, wt, col] of out) { c.font = `${wt} ${z}px Archivo, sans-serif`; c.fillStyle = col; y += z * .59; c.fillText(l, align === 'left' ? p : W / 2, y); y += z * .59; }
      t.needsUpdate = true; return m;
    };
    return m;
  }
  const rod = (a, b, r, m) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), o = mesh(new T.CylinderGeometry(r, r, A.distanceTo(B), 8), m); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return o; };
  const person = (() => { const body = [[-.09, 0], [-.02, 0], [0, .3], [.02, 0], [.09, 0], [.13, .52], [.1, .6], [-.1, .6], [-.13, .52]]; return (color, s = 1) => { const g = new T.Group(), b = solid(body, .07, color, .012), h = mesh(new T.CylinderGeometry(.1, .1, .09, 22), b.material, 0, .74, .035); h.rotation.x = Math.PI / 2; g.add(b, h); g.scale.setScalar(s); g.userData.mat = b.material; return g; }; })();
  return { paper, uv, mesh, solid, torn, blob, rect, ring, pic, sign, rod, person };
}
