// Movement. `css` writes keyframe animations (web page, README image);
// `frame` freezes the scene at a moment, for GIF and video; `none` is still.
import { n } from './pen.js';

export const liteCss = `
@keyframes gw{0%{transform:translateX(0);opacity:0}4%{opacity:1}96%{opacity:1}100%{transform:translateX(var(--d));opacity:0}}
.aw{animation-name:gw;animation-iteration-count:infinite}
@media (prefers-reduced-motion:reduce){.aw,.pan{animation:none!important}}
`;

export const motionCss = `
@keyframes gw{0%{transform:translateX(0);opacity:0}4%{opacity:1}96%{opacity:1}100%{transform:translateX(var(--d));opacity:0}}
@keyframes gb{50%{transform:translateY(-1.3px)}}
@keyframes go{0%,100%{transform:translateY(0) rotate(-.35deg)}50%{transform:translateY(-2.6px) rotate(.35deg)}}
@keyframes gs{0%,100%{transform:rotate(calc(var(--a)*-1deg))}50%{transform:rotate(calc(var(--a)*1deg))}}
@keyframes gm{0%{transform:translateY(8px) scale(.8);opacity:0}30%{opacity:var(--o)}100%{transform:translate(-12px,-26px) scale(1.25);opacity:0}}
@keyframes gf{0%,100%{opacity:1}30%{opacity:.82}55%{opacity:.96}75%{opacity:.76}}
@keyframes gh{0%,60%,100%{transform:rotate(0)}75%{transform:rotate(-9deg)}}
@keyframes gx{0%{transform:scale(.05);opacity:0}6%{opacity:1}38%{transform:scale(1);opacity:1}70%,100%{transform:scale(1.06) translateY(7px);opacity:0}}
@keyframes gr{0%,100%{transform:translateX(0)}50%{transform:translateX(var(--d))}}
.aw,.ab,.ao,.as,.am,.af,.ah,.ar,.ax{animation-iteration-count:infinite;animation-timing-function:ease-in-out;transform-box:fill-box}
.aw{animation-name:gw;animation-timing-function:linear}.ab{animation:gb .5s ease-in-out infinite}.ao{animation-name:go;transform-origin:50% 100%}
.as{animation-name:gs;transform-origin:50% 0}.sway{animation:gs 6s ease-in-out infinite;--a:1;transform-box:fill-box;transform-origin:50% 0}.am{animation-name:gm;transform-origin:50% 100%}.af{animation-name:gf}.ah{animation-name:gh;transform-origin:60% 100%}.ar{animation-name:gr}.ax{animation-name:gx;transform-origin:50% 36%;animation-timing-function:ease-out}
@media (prefers-reduced-motion:reduce){.aw,.ab,.ao,.as,.am,.af,.ah,.ar,.ax,.sway{animation:none!important}}
`;

const wave = (t, dur, ph) => Math.sin(((t / dur + ph) % 1) * Math.PI * 2);

export function animator({ mode, time }) {
  let k = 0;
  // Every mode draws the same random numbers, so a saved picture matches the moving one.
  const next = (r) => (r ? r.next() : ((k = (k + 0.37) % 1)));
  if (mode === 'none') {
    return (type, inner, o = {}) => {
      if (o.delay === undefined) next(o.r);
      return type === 'smoke' ? `<g opacity="${o.o ?? 0.5}">${inner}</g>` : inner;
    };
  }
  if (mode === 'lite') {
    // For README images: a browser repaints the whole picture on every change, so move
    // few things, and move them in steps, like the frames of a hand-drawn film.
    return (type, inner, o = {}) => {
      const ph = o.delay ?? next(o.r);
      if (type !== 'walk' && type !== 'drift') return type === 'smoke' ? `<g opacity="${o.o ?? 0.5}">${inner}</g>` : inner;
      return `<g class="aw" style="animation-duration:${n(o.dur)}s;animation-delay:${n(-o.dur * ph)}s;animation-timing-function:steps(${Math.round(o.dur * 4)});--d:${n(o.d)}px">${inner}</g>`;
    };
  }
  if (mode === 'css') {
    const w = (cls, dur, ph, vars, inner) => `<g class="${cls}" style="animation-duration:${n(dur)}s;animation-delay:${n(-dur * ph)}s${vars}">${inner}</g>`;
    return (type, inner, o = {}) => {
      const ph = o.delay ?? next(o.r);
      switch (type) {
        case 'walk': return w('aw', o.dur, ph, `;--d:${n(o.d)}px`, `<g class="ab">${inner}</g>`);
        case 'drift': case 'birds': return w('aw', o.dur, ph, `;--d:${n(o.d)}px`, inner);
        case 'bob': return w('ao', 5 + ph * 2.5, ph, '', inner);
        case 'sway': return w('as', 4 + ph * 3, ph, `;--a:${o.a ?? 3}`, inner);
        case 'bird': return w('as', 5, ph, ';--a:6', inner);
        case 'smoke': return w('am', 6 + ph * 2, ph, `;--o:${o.o ?? 0.5}`, inner);
        case 'flick': return w('af', 1.8 + ph, ph, '', inner);
        case 'hammer': case 'saw': return w('ah', 1.6 + ph * 0.5, ph, '', inner);
        case 'burst': return w('ax', 5.5 + ph * 3, ph, '', inner);
        case 'ripple': return w('ar', 9, ph, `;--d:${n(o.a)}px`, inner);
        default: return inner;
      }
    };
  }
  // frame: approximate the same motion with plain transforms
  return (type, inner, o = {}) => {
    const ph = o.delay ?? next(o.r);
    const g = (tr, op) => `<g transform="${tr}"${op === undefined ? '' : ` opacity="${Math.round(op * 100) / 100}"`}>${inner}</g>`;
    switch (type) {
      case 'walk': case 'drift': case 'birds': {
        const t = (time / o.dur + ph) % 1;
        const op = Math.min(1, t / 0.04, (1 - t) / 0.04);
        const by = type === 'walk' ? -1.3 * Math.abs(Math.sin(time * Math.PI * 2 + ph * 6)) : 0;
        return g(`translate(${Math.round(o.d * t * 100) / 100} ${Math.round(by * 100) / 100})`, op);
      }
      case 'bob': return g(`translate(0 ${Math.round((-1.3 + 1.3 * wave(time, 5 + ph * 2.5, ph)) * 100) / 100})`);
      case 'smoke': {
        const t = (time / (6 + ph * 2) + ph) % 1;
        return g(`translate(${n(-12 * t)} ${n(8 - 34 * t)})`, Math.max(0, (o.o ?? 0.5) * Math.min(1, t / 0.3) * (1 - Math.max(0, (t - 0.3) / 0.7))));
      }
      case 'flick': return g('', 0.88 + 0.12 * wave(time, 1.8 + ph, ph));
      case 'burst': {
        const t = (time / (5.5 + ph * 3) + ph) % 1;
        const z = 1 - (1 - Math.min(1, t / 0.38)) ** 3;
        return g(`translate(${n(o.x)} ${n(o.y + 7 * t)}) scale(${Math.round((0.05 + 0.95 * z) * 100) / 100}) translate(${n(-o.x)} ${n(-o.y)})`, t < 0.06 ? t / 0.06 : t < 0.38 ? 1 : Math.max(0, 1 - (t - 0.38) / 0.32));
      }
      case 'ripple': return g(`translate(${n((o.a / 2) * (1 + wave(time, 9, ph)))} 0)`);
      default: return inner;
    }
  };
}
