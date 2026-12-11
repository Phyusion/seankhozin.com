// A small synthesiser. Nothing sounds until the visitor plays something.
let ac, out, wet, vol, quiet = false; try { quiet = localStorage.getItem('site3d-muted') === '1'; } catch {}
export const muted = () => quiet;
export function mute(on) { quiet = on; if (vol) vol.gain.setTargetAtTime(on ? 0 : .8, ac.currentTime, .015); try { localStorage.setItem('site3d-muted', on ? '1' : '0'); } catch {} }
export function audio() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.threshold.value = -14; vol = ac.createGain(); vol.gain.value = quiet ? 0 : .8; out.connect(vol).connect(ac.destination);
    const n = ac.sampleRate * 2.2, buf = ac.createBuffer(2, n, ac.sampleRate); for (let k = 0; k < 2; k++) { const d = buf.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
    const rv = ac.createConvolver(); rv.buffer = buf; wet = ac.createGain(); wet.gain.value = .22; wet.connect(rv).connect(out);
  }
  if (ac.state !== 'running') ac.resume().catch(() => {}); return ac;
}
const off = () => quiet || navigator.userActivation?.hasBeenActive === false; // muted, or the browser won't allow sound yet
export const hz = n => 440 * 2 ** ((n - 69) / 12);
const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); };
const voice = (t, d, peak, a = .004, cut = 4000) => { const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(Math.max(200, cut * .18), t + d); f.connect(g); g.connect(out); g.connect(wet); env(g, t, a, peak, d); return f; };
const osc = (type, f, t, d, to, k = 1) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.value = k; o.connect(g).connect(to); o.start(t); o.stop(t + d + .05); return o; };
export function piano(n, t, v = .3) { if (off()) return; audio(); t ??= ac.currentTime; const f = hz(n), d = 2.4 - (n - 48) * .03, to = voice(t, d, v, .003, 1400 + f * 4); osc('triangle', f, t, d, to); osc('sine', f * 2.003, t, d * .5, to, .35); osc('sine', f * 3.01, t, d * .3, to, .14); osc('sine', f * .999, t, d, to, .4); }
export function bass(n, t, v = .5) { if (off()) return; audio(); t ??= ac.currentTime; const f = hz(n), to = voice(t, 1.5, v, .006, 900); osc('triangle', f, t, 1.5, to); osc('sawtooth', f, t, .5, to, .18); osc('sine', f * 2, t, .9, to, .4); }
export function drum(k, t, v = 1) {
  if (off()) return; audio(); t ??= ac.currentTime; const noise = (d, type, fr, peak, q = 1) => { const n = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = fr; f.Q.value = q; const g = ac.createGain(); env(g, t, .001, peak * v, d); s.connect(f).connect(g); g.connect(out); g.connect(wet); s.start(t); };
  const thump = (a, b, d, peak) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d * .6); env(g, t, .002, peak * v, d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); };
  if (k === 'kick') { thump(140, 46, .36, .9); noise(.02, 'lowpass', 1800, .2); } else if (k === 'snare') { noise(.2, 'highpass', 1600, .32); thump(210, 150, .12, .4); } else if (k === 'tom') thump(170, 88, .4, .7); else if (k === 'hat') noise(.07, 'highpass', 8200, .22); else if (k === 'ride') { noise(.7, 'bandpass', 7200, .13, .8); for (const f of [2430, 3170, 4110]) { const g = ac.createGain(); env(g, t, .001, .022 * v, .6); osc('sine', f, t, .6, g); g.connect(out); } }
}
let reed = null;
export function sax(n) { // call with a note to start or slide, null to stop
  if (n === null && !reed) return; const t = audio().currentTime;
  if (n === null) { if (reed) { const r = reed; reed = null; r.g.gain.cancelScheduledValues(t); r.g.gain.setTargetAtTime(0, t, .06); r.o.forEach(o => o.stop(t + .5)); } return; }
  if (!reed) { const g = ac.createGain(), f = ac.createBiquadFilter(), o = [ac.createOscillator(), ac.createOscillator()], lfo = ac.createOscillator(), lg = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 1500; f.Q.value = 2.5; o[0].type = 'sawtooth'; o[1].type = 'square'; const sq = ac.createGain(); sq.gain.value = .35; o[0].connect(f); o[1].connect(sq).connect(f); f.connect(g); g.connect(out); g.connect(wet); lfo.frequency.value = 5.2; lg.gain.value = 7; lfo.connect(lg); o.forEach(x => { lg.connect(x.detune); x.frequency.value = hz(n); x.start(); }); lfo.start(); g.gain.value = 0; g.gain.setTargetAtTime(.17, t, .035); f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1700, t + .12); reed = { g, o: [...o, lfo], v: o }; }
  else reed.v.forEach(x => x.frequency.setTargetAtTime(hz(n), t, .018));
}
export const blip = (n, v = .14) => piano(n, undefined, v);
