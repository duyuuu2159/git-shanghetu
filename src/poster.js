// A long scroll does not fit a phone screen, so the poster cuts it into rows,
// read from the top right, the way it is printed in books.
import { paint, Y0 } from './scene.js';
import { text, glyphDefs, measure } from './text.js';
import { seal } from './scene.js';
import { n } from './pen.js';

export function poster(data, { theme = 'day', rows = 0, note = '' } = {}) {
  const p = paint(data, { theme, motion: 'none' });
  const R = rows || Math.min(7, Math.max(2, Math.round(p.W / 1900)));
  const rw = p.W / R;
  const PW = 1500;
  const m = 64;
  const s = (PW - m * 2) / rw;
  const rh = p.H * s;
  const top = 236;
  const gap = 22;
  const PH = top + R * (rh + gap) + (note ? 74 : 44);
  let rowsSvg = '';
  for (let i = 0; i < R; i++) {
    const y = top + i * (rh + gap);
    rowsSvg += `<svg x="${m}" y="${n(y)}" width="${PW - m * 2}" height="${n(rh)}" viewBox="${n(p.W - (i + 1) * rw)} ${Y0} ${n(rw)} ${p.H}"><use href="#all"/></svg><rect class="fr0" x="${m}" y="${n(y)}" width="${PW - m * 2}" height="${n(rh)}"/>`;
  }
  const size = Math.min(54, (54 * 760) / Math.max(760, measure(data.login, 54)));
  const head = text('Git', m, 168, 120, { cls: 'ti' }) + text('上河圖', m + measure('Git', 120) + 26, 170, 124, { cls: 'ti' }) +
    text(data.login, PW - m - 96, 128, size, { anchor: 'end', cls: 'ti' }) + seal('開源之印', PW - m - 72, 82, 32).svg;
  const facts = `${data.repoTotal} repos   ${data.stars} stars   ${data.followers} followers`;
  const sub = text(facts, PW - m - 96, 178, 25, { anchor: 'end', cls: 'ti' });
  const foot = note ? text(note, PW / 2, PH - 44, 26, { anchor: 'middle', cls: 'ti' }) : '';
  return {
    W: PW, H: Math.round(PH),
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${Math.round(PH)}">${p.css}<style>.fr0{fill:none;stroke:${theme === 'day' ? '#33271b' : '#d9b36a'};stroke-width:2.4}</style>${p.defs.replace('</defs>', '')}${glyphDefs()}<g id="all">${p.body}</g></defs><rect width="${PW}" height="${Math.round(PH)}" fill="${p.pal.silk[1]}"/>${head}${sub}${rowsSvg}${foot}</svg>`,
  };
}
