// Builds the 3D site. read.html, topology.html and src/data.json are generated from the main site's own pages.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const [, , root, out, prefix, inline, mods] = process.argv; // main site, output folder, path from output to main site, inline images?, node_modules
const req = createRequire(mods + '/'); const { parse } = req('node-html-parser'); const esbuild = req('esbuild');
const here = import.meta.dirname, src = path.join(here, 'src');
const txt = n => parse('<i>' + (n?.innerHTML || '') + '</i>').textContent.replace(/\s+/g, ' ').trim();
const html = fs.readFileSync(root + '/index.html', 'utf8'), doc = parse(html);
const topo = fs.readFileSync(root + '/topology/index.html', 'utf8');
const STOPS = ['about', 'convergence', 'roles', 'career', 'informed', 'research', 'finance', 'music', 'boards', 'topology', 'contact'];
const names = {}; for (const id of STOPS) { const s = doc.querySelector('#' + id); if (!s) throw new Error('Section missing from the main site: ' + id); names[id] = txt(s.querySelector('.section-title')); }
const anchors = {}; for (const id of STOPS) for (const e of doc.querySelector('#' + id).querySelectorAll('[id]')) anchors[e.id] = id;
const papers = [], seen = new Set(), programs = []; let prog = -1;
for (const e of doc.querySelector('#research').querySelectorAll('h3, a.research-pub')) {
  if (e.tagName === 'H3') { if (e.classList.contains('research-subsection-title')) { const n = txt(e); if (!/Mapping/.test(n)) { programs.push(n); prog = programs.length - 1; } } continue; }
  const u = e.getAttribute('href'); if (seen.has(u)) continue; seen.add(u);
  const [j, y] = txt(e.querySelector('.research-journal')).split(' · '); papers.push({ t: txt(e.querySelector('.research-pub-title')), j, y: +y || null, u, g: prog });
}
const jobs = doc.querySelectorAll('.timeline-item').map(e => ({ l: txt(e.querySelector('.timeline-label')), t: txt(e.querySelector('h3')), p: txt(e.querySelector('p')) }));
const themes = doc.querySelectorAll('.theme-row').map(e => ({ a: e.getAttribute('href').split('#')[1], t: txt(e.querySelector('.theme-name')), p: txt(e.querySelector('.theme-desc')) }));
const roles = doc.querySelectorAll('.role-card').map(e => ({ t: txt(e.querySelector('h3')), p: txt(e.querySelector('.role-position')), d: txt(e.querySelectorAll('p').at(-1)), u: e.querySelector('a.role-link')?.getAttribute('href') }));
const boards = doc.querySelectorAll('.board-item').map(e => ({ t: txt(e.querySelector('.board-head span')), d: txt(e.querySelector('.board-detail p')), u: e.querySelector('.board-detail a')?.getAttribute('href') }));
const pillars = doc.querySelectorAll('.pillar').map(e => ({ t: txt(e.querySelector('h4')), p: txt(e.querySelector('p')) }));
fs.writeFileSync(src + '/data.json', JSON.stringify({ STOPS, names, anchors, programs, papers, jobs, themes, roles, boards, pillars }));

const common = `<style>:root{--nav-h:0px!important}html{scroll-behavior:auto}.nav,.hero,.section-band,.section-runner,body>.footer{display:none!important}.fade-in{opacity:1!important;transform:none!important;transition:none!important}.section{padding:36px 0 72px!important}</style>`;
const bridge = `<script>(function(){document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');
if(/^https?:/.test(h)){a.target='_blank';a.rel='noopener';return}
if(/^(mailto|tel):/.test(h)||/\\.pdf/.test(h)){a.target='_blank';return}
var id=h.split('#')[1]||'';if(h[0]==='#'&&PAGE==='topology')return;
if(h[0]==='#'&&/^venn-/.test(id))return;
e.preventDefault();var topo=/topology/.test(h)||(PAGE==='topology'&&h.indexOf('..')!==0);
parent.postMessage({site3d:1,topo:topo,anchor:id},'*')},true)})();</script>`;
const alone = `<script>if(parent===window)location.replace('SITE'+location.hash)</script>`; // opened on its own: go to the real page
const fix = (h, up, site) => h.replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex">' + alone.replace('SITE', site)).replace(/<script async src="https:\/\/www\.googletagmanager[^]*?<\/script>\s*<script>[^]*?<\/script>/, '').replace(/<script type="application\/ld\+json">[^]*?<\/script>/, '')
  .replace(/((?:src|href)=")(?!https?:|#|mailto:|tel:|data:)([^"]*)"/g, (m, a, u) => /\.(css|js|jpe?g|png|svg|ico|pdf|webp)(\?|$)/.test(u) ? `${a}${prefix}${u.replace(/^\//, '').replace(up, '')}"` : m);
let read = fix(html, /^\.\//, 'https://seankhozin.com/')
  .replace('</head>', common + `<style>.section{display:none}.section.show{display:block}</style></head>`)
  .replace(/<script src="[^"]*script\.js/, m => `<script>var PAGE='home';(function(){var id=location.hash.slice(1),t=id&&document.getElementById(id),s=t&&t.closest('.section')||document.querySelector('.section');s.classList.add('show');if(t&&t!==s)addEventListener('load',function(){setTimeout(function(){t.scrollIntoView()},150)});
var L=['dev','cost','profit','market','r'],send=function(){var v={};L.forEach(function(k){v[k]=+document.getElementById('lever-'+k).value});parent.postMessage({site3d:1,levers:v},'*')};addEventListener('load',function(){if(s.id!=='finance')return;L.forEach(function(k){document.getElementById('lever-'+k).addEventListener('input',send)});send()});
var f=document.getElementById('contact-form');if(f)f.target='_blank';addEventListener('message',function(e){if(e.source!==parent||!e.data||e.data.site3d!==1||e.data.open!=='contact')return;var b=document.getElementById('contact-form-trigger')||document.querySelector('.contact-form-trigger');if(b&&b.getAttribute('aria-expanded')!=='true')b.click();if(f)setTimeout(function(){f.scrollIntoView({block:'center'})},250)})})();</script>` + bridge + m);
let t2 = fix(topo, /^\.\.\//, 'https://seankhozin.com/topology/').replace('</head>', common + '</head>').replace(/<script src="/, m => `<script>var PAGE='topology'</script>` + bridge + m);
fs.mkdirSync(out + '/img', { recursive: true });
fs.writeFileSync(out + '/read.html', read); fs.writeFileSync(out + '/topology.html', t2);
await esbuild.build({ entryPoints: [src + '/scene.js'], bundle: true, minify: true, target: 'es2022', outdir: out, loader: { '.webp': inline === 'yes' ? 'dataurl' : 'file' }, assetNames: 'img/[name]', publicPath: '.', nodePaths: [mods], legalComments: 'none' });
console.log('programs', programs, 'papers', papers.length, 'without year', papers.filter(p => !p.y).length, 'jobs', jobs.length, 'themes', themes.length, 'anchors', Object.keys(anchors).length);
