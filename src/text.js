// Calligraphy: all lettering is outlines, so it looks the same everywhere,
// with no font to load, also inside an <img>.
import { glyphs, EM } from './glyphs.js';
import { n } from './pen.js';

const wide = (ch) => ch > '\u2e7f' || ch === '〇';
const known = (ch) => (glyphs[ch] ? ch : wide(ch) ? '' : '-');

let used = new Set();
export const resetGlyphs = () => { used = new Set(); };
export const glyphDefs = () => [...used].sort().map((ch) => `<path id="g${ch.codePointAt(0).toString(16)}" d="${glyphs[ch][1]}"/>`).join('');

export function measure(str, size) {
  let w = 0;
  for (const c of String(str)) {
    const ch = known(c);
    if (ch) w += glyphs[ch][0];
  }
  return (w * size) / EM;
}

export function text(str, x, y, size, { anchor = 'start', cls = 'tx', rot = 0 } = {}) {
  const w = measure(str, size);
  const k = size / EM;
  const ox = anchor === 'middle' ? -w / 2 : anchor === 'end' ? -w : 0;
  let cx = 0;
  let s = '';
  for (const c of String(str)) {
    const ch = known(c);
    if (!ch) continue;
    if (glyphs[ch][1]) {
      used.add(ch);
      s += `<use href="#g${ch.codePointAt(0).toString(16)}"${cx ? ` x="${cx}"` : ''}/>`;
    }
    cx += glyphs[ch][0];
  }
  return `<g class="${cls}" transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${rot})` : ''} translate(${n(ox)} 0) scale(${Math.round(k * 1e4) / 1e4})">${s}</g>`;
}

/** Vertical column of characters; `x` is the centre, `y` the top. Latin runs turn sideways. */
export function column(str, x, y, size, { cls = 'tx', lead = 1.08 } = {}) {
  const parts = Array.isArray(str) ? str : [str];
  let cy = y;
  let s = '';
  for (const p of parts) {
    if (typeof p === 'string') {
      for (const ch of p) {
        if (!glyphs[ch]) continue;
        s += text(ch, x, cy + size * 0.87, size, { anchor: 'middle', cls });
        cy += size * lead;
      }
    } else {
      const w = measure(p.latin, size * 0.95);
      cy += size * 0.2;
      s += text(p.latin, x - size * 0.3, cy, size * 0.95, { cls, rot: 90 });
      cy += w + size * 0.3;
    }
  }
  return { svg: s, end: cy };
}

/** The same lettering as bare paths, for use outside a scroll. */
export function outlines(str, x, y, size) {
  const k = size / EM;
  let cx = 0;
  let s = '';
  for (const c of String(str)) {
    const ch = known(c);
    if (!ch) continue;
    if (glyphs[ch][1]) s += `<path transform="translate(${n(x + cx * k)} ${n(y)}) scale(${Math.round(k * 1e4) / 1e4})" d="${glyphs[ch][1]}"/>`;
    cx += glyphs[ch][0];
  }
  return s;
}
