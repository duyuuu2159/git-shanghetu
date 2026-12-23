// What stands in and in front of each shop. Local coordinates of the house:
// (0,0) is the front-left foot of the wall, y grows downwards onto the street.
import { n, line, brush, curve, el, lerp } from './pen.js';
import { text } from './text.js';

const P = (x, y) => `${n(x)} ${n(y)}`;
const both = (cls, d, ink = 'i2') => el(cls, d) + el(ink, d);

const table = (x, y, w = 34, h = 13) =>
  both('wd', `M${P(x, y - h)}h${n(w)}l5-5h${n(-w)}Z`) + el('i3', `M${P(x + 2, y - h)}V${n(y)}M${P(x + w - 2, y - h)}V${n(y)}`) + el('i2', `M${P(x + w + 3, y - h - 4)}V${n(y - 5)}`);
const counter = (r, x, y, w, h = 20) =>
  both('wd', `M${P(x, y)}v${n(-h)}h${n(w)}v${n(h)}Z`) + both('pl', `M${P(x - 2, y - h)}h${n(w + 4)}l3-4h${n(-w - 4)}Z`) + el('i1', line(r, x + 3, y - h / 2, x + w - 3, y - h / 2, 0.4) + `M${P(x + w / 3, y)}v${n(-h)}M${P(x + (w * 2) / 3, y)}v${n(-h)}`);
const jar = (x, y, s = 1, cls = 'st') => {
  const d = `M${P(x - 5 * s, y)}C${P(x - 11 * s, y - 7 * s)} ${P(x - 8 * s, y - 15 * s)} ${P(x - 4 * s, y - 16 * s)}H${n(x + 4 * s)}C${P(x + 8 * s, y - 15 * s)} ${P(x + 11 * s, y - 7 * s)} ${P(x + 5 * s, y)}Z`;
  return both(cls, d) + both('cr', `M${P(x - 4 * s, y - 15.6 * s)}q${n(4 * s)} ${n(-6 * s)} ${n(8 * s)} 0Z`);
};
const crate = (r, x, y, w, h) => both('wd', `M${P(x, y)}h${n(w)}v${n(-h)}h${n(-w)}Z`) + both('pl', `M${P(x, y - h)}l6-5h${n(w)}l-6 5Z`) + both('wk', `M${P(x + w, y)}l6-5v${n(-h)}l-6 5Z`) + el('i1', `M${P(x, y)}l${n(w)} ${n(-h)}M${P(x, y - h)}l${n(w)} ${n(h)}M${P(x + 2, y - 3)}h${n(w - 4)}M${P(x + 2, y - h + 3)}h${n(w - 4)}`);
const basket = (x, y, s = 1, fill = 'cg') => el(fill, `M${P(x - 9 * s, y - 8 * s)}q${n(9 * s)} ${n(-10 * s)} ${n(18 * s)} 0Z`) + both('mt', `M${P(x - 10 * s, y - 8 * s)}h${n(20 * s)}l${n(-3 * s)} ${n(8 * s)}h${n(-14 * s)}Z`) + el('i1', `M${P(x - 9 * s, y - 5 * s)}h${n(18 * s)}M${P(x - 8 * s, y - 2.4 * s)}h${n(16 * s)}`);
export const lantern = (x, y, s = 1, ch = '') => {
  const d = `M${P(x - 4 * s, y - 7 * s)}Q${P(x - 11 * s, y)} ${P(x - 4 * s, y + 7 * s)}H${n(x + 4 * s)}Q${P(x + 11 * s, y)} ${P(x + 4 * s, y - 7 * s)}Z`;
  return `<circle class="hl" cx="${n(x)}" cy="${n(y)}" r="${n(34 * s)}"/>` + el('i1', `M${P(x, y - 13 * s)}v${n(6 * s)}M${P(x, y + 7 * s)}v${n(7 * s)}`) + both('lm', d) + el('i1', `M${P(x, y - 7 * s)}v${n(14 * s)}M${P(x - 4 * s, y - 7 * s)}Q${P(x - 7 * s, y)} ${P(x - 3 * s, y + 7 * s)}M${P(x + 4 * s, y - 7 * s)}Q${P(x + 7 * s, y)} ${P(x + 3 * s, y + 7 * s)}`) + el('wk', `M${P(x - 4.6 * s, y - 8.4 * s)}h${n(9.2 * s)}v${n(1.8 * s)}h${n(-9.2 * s)}ZM${P(x - 4.6 * s, y + 6.6 * s)}h${n(9.2 * s)}v${n(1.8 * s)}h${n(-9.2 * s)}Z`) + (ch ? text(ch, x, y + 4 * s, 9 * s, { anchor: 'middle', cls: 'tg' }) : '');
};
const smoke = (c, x, y, s = 1) => c.anim('smoke', el('sm', `M${P(x, y)}q${n(-8 * s)} ${n(-12 * s)} 0 ${n(-22 * s)}t${n(2 * s)} ${n(-24 * s)}q${n(-10 * s)} ${n(-10 * s)} ${n(-2 * s)} ${n(-22 * s)}M${P(x + 5 * s, y - 6 * s)}q${n(8 * s)} ${n(-10 * s)} 0 ${n(-20 * s)}t0 ${n(-22 * s)}`), { o: 0.8 });
const pole = (r, x, y0, y1) => el('i3', line(r, x, y0, x + r.n(1), y1, 0.6));

export const props = {
  tavern(r, c) {
    let s = counter(r, 8, -2, c.w * 0.42);
    s += jar(c.w * 0.62, -2, 1.1) + jar(c.w * 0.62 + 19, -2, 1.1, 'mt') + jar(c.w * 0.62 + 9, -19, 1);
    s += c.use('lean2', 16, -22) + table(6, 24) + c.use('sit', 40, 24) + c.use('sitR', 6, 20);
    return s + jar(c.w - 10, 14, 1.2, 'cb');
  },
  winehouse(r, c) {
    let s = counter(r, c.w * 0.5, -2, c.w * 0.4, 22) + c.use('lean', c.w * 0.62, -24) + c.use('lean2', c.w * 0.8, -24);
    for (let i = 0; i < 4; i++) s += jar(14 + i * 19, -2, 1.15, i % 2 ? 'cb' : 'st');
    for (let i = 0; i < 3; i++) s += jar(23 + i * 19, -20, 1.1, i % 2 ? 'mt' : 'st');
    return s + c.use('bow', 6, 16) + c.use('scholar', -16, 20) + jar(c.w - 4, 16, 1.4, 'cr');
  },
  herbs(r, c) {
    const x = 7;
    const w = c.w * 0.5;
    let d = '';
    for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) d += `M${P(x + (w * j) / 7, -20 - i * 6)}h${n(w / 7)}v-6h${n(-w / 7)}ZM${P(x + (w * (j + 0.5)) / 7, -22.6 - i * 6)}h.1`;
    let s = el('wd', `M${P(x, -20)}h${n(w)}v-30h${n(-w)}Z`) + el('i1', d) + counter(r, x, -2, w, 18) + c.use('lean', x + w * 0.4, -20);
    // the snake in the jar, and the one that is not
    s += both('cw', `M${P(c.w * 0.66, -2)}v-24q10-5 20 0v24Z`) + el('ig', `M${P(c.w * 0.66 + 3, -5)}q14-3 13 -7t-12-6q0-6 9-5`) + c.use('sitR', c.w - 14, 0);
    s += c.anim('sway', el('ig', `M${P(c.w * 0.5, 20)}q8-7 14 0t14-2q4-10-3-13q-6 0-4-6l-6 1`), { a: 3 }) + c.use('back', c.w * 0.3, 18);
    return s;
  },
  smith(r, c) {
    const x = c.w * 0.52;
    let s = both('br', `M${P(x, 0)}V-26L${P(x + 8, -40)}V-60h16v20L${P(x + 34, -26)}V0Z`) + el('i1', `M${P(x, -9)}h34M${P(x, -18)}h34M${P(x + 4, -30)}h26M${P(x + 10, 0)}v-9M${P(x + 22, -9)}v-9M${P(x + 8, -18)}v-8`);
    s += el('k', `M${P(x + 7, -4)}v-12q10-9 20 0v12Z`) + c.anim('flick', `<circle class="hl" cx="${n(x + 17)}" cy="-10" r="40"/>` + el('fr', `M${P(x + 9, -4)}q-1-9 5-10q0-5 4-7q0 5 4 7q4 3 3 10Z`) + el('fy', `M${P(x + 13, -4)}q0-6 4-8q4 4 4 8Z`));
    s += both('k', `M${P(16, 6)}h16v-3l-4-3v-4l9-5h-28q1 5 6 6v3l-4 3Z`) + both('wk', `M15 6h18v9h-18Z`);
    s += c.anim('hammer', c.use('point', 46, 12) + el('i3', 'M38-17L24-30') + both('k', 'M20-34l9-3l3 6l-9 4Z')) + c.use('worker', 4, 13);
    s += el('i2', `M${P(6, -30)}v-9M${P(12, -30)}v-12M${P(18, -30)}v-8M${P(24, -30)}v-11M4-42h26`) + el('k', 'M3-30h6l-3 6ZM10-30h5v7h-5ZM16-30l5 0l-1 8h-3ZM22-30h5l-2 9Z');
    return s + (c.chimney ? smoke(c, c.chimney[0], c.chimney[1] + 6, 1.2) : smoke(c, x + 16, -c.H - 40, 1));
  },
  weiqi(r, c) {
    const x = c.w * 0.34;
    let s = '';
    s += c.use('sitR', x - 6, 13) + c.use('sit', x + 52, 13);
    s += both('pl', `M${P(x, -4)}h36l9-13h-34Z`) + both('wd', `M${P(x, -4)}h36v5h-36Z`) + both('wk', `M${P(x + 36, -4)}l9-13v5l-9 13Z`);
    let gr = '';
    for (let i = 1; i < 6; i++) gr += `M${P(x + i * 6, -4)}l${n(9 + i * 0.2)}-13M${P(x + i * 1.8, -4 - i * 2.2)}h35`;
    s += el('i0', gr);
    let b = '';
    let w = '';
    for (let i = 0; i < 11; i++) {
      const u = r.i(1, 5);
      const v = r.i(1, 4);
      const q = `M${P(x + u * 6 + v * 1.8 - 1.5, -4 - v * 2.4)}a1.6 1.1 0 1 0 3.2 0a1.6 1.1 0 1 0 -3.2 0Z`;
      if (i % 2) b += q; else w += q;
    }
    s += el('k', b) + both('cw', w, 'i0') + el('i3', `M${P(x + 4, 1)}v12M${P(x + 32, 1)}v12`);
    if (c.deck) s += c.use('sitR', c.deck.x + c.deck.w * 0.24, c.deck.y - 6) + table(c.deck.x + c.deck.w * 0.36, c.deck.y - 4, c.deck.w * 0.22, 12) + c.use('sit', c.deck.x + c.deck.w * 0.8, c.deck.y - 6);
    return s + c.use('fan', x + 24, -4 - 14).replace('<use', '<use opacity=".96"') + c.use('back', x + 70, 18) + c.use('scholar', x - 28, 16) + basket(c.w - 12, 0, 0.7, 'cw');
  },
  tea(r, c) {
    let s = counter(r, c.w * 0.58, -2, c.w * 0.34, 20) + c.use('lean2', c.w * 0.72, -22);
    const cup = (x, y) => both('cw', `M${P(x - 2.6, y - 4)}h5.2l-1.2 4h-2.8Z`, 'i1');
    s += c.use('sitR', 4, 2) + table(12, 2, 30) + cup(20, -13) + cup(32, -13) + c.use('sit', 50, 2);
    s += c.use('sitR', 18, 26) + table(28, 26, 32) + cup(36, 11) + cup(50, 11) + c.use('sit', 72, 26);
    s += both('k', `M${P(c.w * 0.8, -22)}q-8-4-6-11h13q2 7-6 11Z`) + el('i2', `M${P(c.w * 0.8 - 7, -30)}q-5-1-6-5M${P(c.w * 0.8 - 5, -33)}q5-8 11 0`);
    if (c.deck) s += c.use('sitR', c.deck.x + c.deck.w * 0.24, c.deck.y - 6) + table(c.deck.x + c.deck.w * 0.36, c.deck.y - 4, c.deck.w * 0.22, 12) + c.use('sit', c.deck.x + c.deck.w * 0.8, c.deck.y - 6);
    return s + smoke(c, c.w * 0.8, -36, 0.55) + smoke(c, 21, -20, 0.4);
  },
  ferry(r, c) {
    let s = both('wd', `M-8 26H${n(c.w)}l12-14H4Z`);
    let d = '';
    for (let i = 1; i < 12; i++) d += `M${P(-8 + (i * (c.w + 8)) / 12, 26)}l12-14`;
    s += el('i1', d) + el('i3', `M-2 26v14M${P(c.w * 0.5, 26)}v14M${P(c.w - 4, 26)}v14`);
    s += both('mt', `M${P(c.w * 0.7, -2)}q-9-3 0-6q-8-4 1-6q8-4 14 0q8 3 0 6q9 3 0 6Z`) + el('i3', 'M10-2L22-48M18-2L28-50') + both('wd', 'M20-46l4-12l5 2l-3 12ZM26-48l4-12l5 2l-3 12Z');
    return s + c.use('porter', c.w * 0.36, 18) + c.use('point', c.w * 0.76, 22);
  },
  bricks(r, c) {
    const stack = (x, y, cols, rows, cls) => {
      let d = '';
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) d += `M${P(x + i * 9 + (j % 2 ? 3 : 0), y - j * 5)}h9v-5h-9Z`;
      return both(cls, d, 'i1');
    };
    let s = stack(8, -1, 5, 7, 'br') + stack(c.w * 0.52, -1, 4, 5, 'st');
    s += stack(-4, 22, 5, 4, 'br') + stack(c.w * 0.62, 24, 4, 6, 'st');
    return s + c.use('porter', c.w * 0.45, 20) + c.use('worker', c.w * 0.52, -2) + c.use('lean', c.w - 14, -8);
  },
  scaffold(r, c) {
    const top = c.top - 16;
    let d = '';
    const xs = [-10, c.w * 0.32, c.w * 0.68, c.w + 10];
    xs.forEach((x) => { d += line(r, x, 14, x + r.n(3), top - r.f(0, 14), 0.8); });
    const lv = [];
    for (let y = -34; y > top; y -= 40) lv.push(y);
    let pl = '';
    lv.forEach((y) => { d += line(r, -16, y, c.w + 16, y, 0.8); pl += `M${P(-14, y)}h${n(c.w + 28)}l6-5h${n(-c.w - 28)}Z`; });
    d += line(r, xs[0], -34, xs[1], top + 12, 0.8) + line(r, xs[2], top + 12, xs[3], -34, 0.8);
    let s = both('pl', pl, 'i1') + el('ip', d);
    let ld = `M${P(c.w * 0.4, 14)}L${P(c.w * 0.46, -36)}M${P(c.w * 0.4 + 10, 14)}L${P(c.w * 0.46 + 10, -36)}`;
    for (let i = 1; i < 8; i++) ld += `M${P(lerp(c.w * 0.4, c.w * 0.46, i / 8), 14 - i * 6.2)}h10`;
    s += el('i2', ld);
    lv.slice(0, 3).forEach((y, i) => { s += c.use(['worker', 'point', 'haul'][i % 3], c.w * (0.2 + i * 0.3), y - 3) + c.use(['haul', 'worker', 'point'][i % 3], c.w * (0.72 - i * 0.2), y - 3); });
    return s + crate(r, c.w * 0.7, 20, 22, 10) + c.use('firewood', c.w * 0.2, 22);
  },
  knives(r, c) {
    let s = counter(r, 8, -2, c.w * 0.44, 20);
    let bl = '';
    let hd = '';
    for (let i = 0; i < 7; i++) {
      const x = 12 + (i * c.w * 0.8) / 7;
      bl += `M${P(x, -40)}l5-1v${n(14 + (i % 3) * 3)}q-4 1-5-5Z`;
      hd += `M${P(x + 1, -40)}v-6h3v6Z`;
    }
    s += both('cw', bl, 'i1') + both('wk', hd, 'i1') + el('i2', `M8-46h${n(c.w * 0.82)}`);
    s += '<g transform="translate(' + P(c.w * 0.72, 4) + ')">' + both('st', 'M0-20a13 13 0 1 0 .1 0Z') + el('i2', 'M0-11a4 4 0 1 0 .1 0Z') + el('i3', 'M-14 8L-4-6M14 8L4-6M-16 8H16') + '</g>' + c.use('sit', c.w * 0.72 + 24, 14) + c.anim('flick', el('fy2', `M${P(c.w * 0.72 - 14, -6)}l-10-5M${P(c.w * 0.72 - 14, -4)}l-12 0M${P(c.w * 0.72 - 14, -2)}l-9 5`));
    return s + c.use('worker', 14, 18);
  },
  jewels(r, c) {
    let s = counter(r, 10, -2, c.w * 0.72, 20) + c.use('lean', c.w * 0.3, -22) + c.use('lean2', c.w * 0.62, -22);
    for (let i = 0; i < 7; i++) {
      const x = 16 + (i * c.w * 0.64) / 7;
      s += both(['cr', 'cw', 'cb'][i % 3], `M${P(x, -25)}l3.4-4h4l3.4 4l-5.4 6Z`, 'i1') + el('i0', `M${P(x, -25)}h10.8`);
    }
    let bd = '';
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) bd += `M${P(14 + j * (c.w - 26) / 3 + (i % 2), -50 + i * 3)}h.1`;
    return s + el('pr', bd) + c.use('lady', c.w * 0.36, 16) + c.use('lady', c.w * 0.52, 18) + c.use('bow', c.w * 0.86, 15);
  },
  elephant(r, c) {
    const body = 'M-30-52C-44-56-52-48-53-36C-54-22-60-16-66-15L-64-10C-54-10-47-20-46-30L-42-26L-41 0H-29L-28-20C-14-15 6-15 18-20L20 0H32L34-26C40-40 32-56 14-59C-2-62-18-60-30-52Z';
    let s = `<g transform="translate(${P(c.w * 0.56, 22)})">`;
    s += both('mt', 'M-14-20L-16 0H-6L-5-18ZM6-20L6 0H15L15-20Z') + both('eg', body) + both('eg', 'M-32-53C-24-58-14-52-16-40C-18-30-26-26-31-31C-36-37-38-48-32-53Z') + both('cw', 'M-50-28q-10 6-15 0q8 0 13-5Z', 'i1') + el('k', 'M-45-42a1.4 1.4 0 1 0 .1 0Z') + el('i1', 'M-50-26l5 1M-52-22l5 2M-55-18l4 3M35-40q6 10 2 22M-4-58q-6 6-4 12');
    s += both('cr', 'M-12-59Q4-64 20-57L24-34Q6-28-14-33Z') + el('ig2', 'M-10-52Q6-57 21-50M-13-39Q6-34 23-40') + '</g>';
    return s + c.use('point', c.w * 0.56 - 2, -40) + c.use('child', 8, 18) + c.use('child', 20, 20) + c.use('scholar', c.w - 4, 12) + c.use('worker', -8, 22);
  },
  courier(r, c) {
    let s = counter(r, 8, -2, c.w * 0.36, 20) + c.use('lean', 20, -22);
    s += both('wd', `M${P(c.w * 0.56, -2)}v-26h${n(c.w * 0.36)}v26Z`) + el('i1', `M${P(c.w * 0.56, -10)}h${n(c.w * 0.36)}M${P(c.w * 0.56, -19)}h${n(c.w * 0.36)}M${P(c.w * 0.68, -2)}v-26M${P(c.w * 0.8, -2)}v-26`) + both('cw', `M${P(c.w * 0.58, -12)}h7v5h-7ZM${P(c.w * 0.71, -21)}h8v5h-8ZM${P(c.w * 0.83, -4)}h7v4h-7Z`, 'i1');
    // swallows
    const sw = (x, y, k) => el('k', `M${P(x, y)}q${n(-9 * k)} ${n(-6 * k)} ${n(-15 * k)} ${n(-1 * k)}q${n(8 * k)} ${n(-1 * k)} ${n(12 * k)} ${n(4 * k)}l${n(-4 * k)} ${n(8 * k)}l${n(6 * k)} ${n(-6 * k)}q${n(6 * k)} ${n(1 * k)} ${n(13 * k)} ${n(8 * k)}q${n(-3 * k)} ${n(-10 * k)} ${n(-12 * k)} ${n(-13 * k)}Z`);
    s += c.anim('bird', sw(c.w * 0.3, c.top - 26, 1) + sw(c.w * 0.3 + 34, c.top - 44, 0.8) + sw(c.w * 0.3 + 60, c.top - 22, 0.7));
    return s + c.use('horse', c.w * 0.42, 26) + c.use('scroll', c.w - 2, 16);
  },
  archery(r, c) {
    let bw = '';
    let st = '';
    for (let i = 0; i < 6; i++) {
      const x = 12 + (i * (c.w - 24)) / 6;
      bw += `M${P(x, -52)}q10 7 4 16q6 10-4 16`;
      st += `M${P(x, -52)}V-20`;
    }
    let s = el('i3', bw) + el('i1', st) + counter(r, 10, -2, c.w * 0.5, 14);
    s += `<g transform="translate(${P(c.w - 8, 4)})">` + both('cw', 'M0-34a17 17 0 1 0 .1 0Z') + both('cr', 'M0-28a11 11 0 1 0 .1 0Z') + both('cw', 'M0-22a5 5 0 1 0 .1 0Z') + el('i2', 'M-9 0L-13 14M9 0L13 14') + el('i2', 'M0-17L-22-21M4-12L-18-16') + '</g>';
    s += c.use('fan', c.w * 0.32, 20).replace('f-fan', 'f-point') + el('i3', `M${P(c.w * 0.32 - 10, -20)}q-12 14 -2 30`) + el('i1', `M${P(c.w * 0.32 - 10, -20)}l8 14l-10 16`);
    return s + c.use('worker', c.w * 0.5, 18);
  },
  seafood(r, c) {
    const shell = (x, y, k) => both('sk', `M${P(x, y)}q${n(-8 * k)} ${n(-5 * k)} ${n(-6 * k)} ${n(-10 * k)}q${n(6 * k)} ${n(-6 * k)} ${n(12 * k)} 0q${n(2 * k)} ${n(5 * k)} ${n(-6 * k)} ${n(10 * k)}Z`, 'i1') + el('i0', `M${P(x, y)}l${n(-4 * k)} ${n(-11 * k)}M${P(x, y)}v${n(-13 * k)}M${P(x, y)}l${n(4 * k)} ${n(-11 * k)}`);
    let s = counter(r, 8, -2, c.w * 0.8, 16) + c.use('lean2', c.w * 0.5, -18);
    for (let i = 0; i < 7; i++) s += shell(16 + (i * c.w * 0.72) / 7, -19, 0.75 + (i % 3) * 0.12);
    const fish = (x) => both('cw', `M${P(x, -52)}q-5 9 0 20l-4 5h8l-4-5q5-11 0-20Z`, 'i1') + el('k', `M${P(x - 0.6, -47)}h1.2v1.2h-1.2Z`);
    s += fish(14) + fish(24) + fish(c.w - 26) + fish(c.w - 16);
    s += basket(4, 22, 1.2, 'cw') + shell(0, 14, 0.7) + shell(9, 15, 0.6) + shell(c.w * 0.7, 26, 1.3);
    return s + c.use('lady', c.w * 0.36, 17) + c.use('farmer', c.w * 0.92, 18);
  },
  scrolls(r, c) {
    let s = '';
    const m = Math.floor((c.w - 12) / 24);
    for (let i = 0; i < m; i++) {
      const x = 8 + i * 24;
      const h = 32 + (i % 3) * 5;
      s += both('cb', `M${P(x, -56)}h18v${n(h)}h-18Z`) + both('cw', `M${P(x + 3, -51)}h12v${n(h - 10)}h-12Z`, 'i1') + el('i3', `M${P(x - 1.6, -56 + h)}h21`);
      const q = i % 4;
      s += el('g1', q === 0 ? `M${P(x + 4, -38)}q4-9 6-3t5 2` : q === 1 ? `M${P(x + 9, -30)}v-16M${P(x + 9, -40)}l5-3M${P(x + 9, -36)}l-4-3` : q === 2 ? `M${P(x + 6, -48)}v14M${P(x + 9, -48)}v11M${P(x + 12, -48)}v13` : `M${P(x + 6, -46)}h6v6h-6Z`);
    }
    // frames inside frames
    s += both('pl', 'M-6 20h40v-34h-40Z') + el('i1', 'M-2 16h32v-26h-32ZM2 12h24v-18h-24ZM6 8h16v-10h-16ZM10 5h8v-4h-8Z') + el('i2', 'M-2 20l-4 8M30 20l4 8');
    return s + c.use('scroll', c.w * 0.62, 18) + c.use('back', c.w * 0.4, 14) + c.use('lean', c.w * 0.8, -6);
  },
  dye(r, c) {
    let s = '';
    const top = -c.H - 78;
    const cols = ['cr', 'cb', 'cy', 'cg', 'cr', 'cw'];
    s += pole(r, -8, 18, top + 4) + pole(r, c.w + 14, 10, top) + el('i3', line(r, -14, top + 8, c.w + 20, top + 2, 0.6));
    const m = Math.min(6, Math.floor(c.w / 22));
    for (let i = 0; i < m; i++) {
      const x = -4 + (i * (c.w + 14)) / m;
      const L = r.f(70, 104);
      const w = (c.w + 14) / m - 5;
      const d = `M${P(x, top + 7)}h${n(w)}q${n(3)} ${n(L / 2)} ${n(-1)} ${n(L)}q${n(-w / 2)} ${n(6)} ${n(-w + 1)} ${n(r.n(4))}q${n(-3)} ${n(-L / 2)} 0 ${n(-L)}Z`;
      s += c.anim('sway', both(cols[(i + c.k) % 6], d) + el('i0', `M${P(x + w * 0.35, top + 9)}q2 ${n(L / 2)} -1 ${n(L - 4)}M${P(x + w * 0.7, top + 9)}q-2 ${n(L / 2)} 1 ${n(L - 6)}`), { a: 2.2 });
    }
    const vat = (x, y, k) => both('wd', `M${P(x - 13, y)}l-3-16h32l-3 16Z`) + both(k, `M${P(x - 16, y - 16)}q16-6 32 0q-16 6-32 0Z`) + el('i1', `M${P(x - 15, y - 9)}h30`);
    s += vat(14, 24, 'cb') + vat(50, 26, 'cr') + vat(c.w - 14, 22, 'cy');
    return s + c.use('poler', 34, 18).replace('f-poler', 'f-worker') + c.use('haul', c.w - 34, 20);
  },
  tower(r, c) {
    const x = c.w * 0.5;
    const h = 190;
    let s = '';
    let d = line(r, x - 26, 6, x - 15, -h, 0.8) + line(r, x + 26, 6, x + 15, -h, 0.8) + line(r, x - 10, -4, x - 7, -h, 0.8) + line(r, x + 12, -4, x + 8, -h, 0.8);
    for (let i = 0; i < 5; i++) {
      const a = 26 - (11 * i) / 5;
      const b = 26 - (11 * (i + 1)) / 5;
      const y = 6 - ((h + 6) * i) / 5;
      const y2 = 6 - ((h + 6) * (i + 1)) / 5;
      d += line(r, x - a, y, x + b, y2, 0.8) + line(r, x + a, y, x - b, y2, 0.8) + line(r, x - b, y2, x + b, y2, 0.8);
    }
    s += el('ip', d);
    s += both('wd', `M${P(x - 24, -h)}h48l8-6h-48Z`) + c.use('point', x - 6, -h - 2) + c.use('lean', x + 12, -h - 4);
    s += el('ir', `M${P(x - 24, -h - 11)}h48M${P(x - 24, -h - 5)}h48M${P(x - 24, -h)}v-13M${P(x - 8, -h)}v-13M${P(x + 8, -h)}v-13M${P(x + 24, -h)}v-13`) + el('ip', `M${P(x - 21, -h)}v-44M${P(x + 21, -h)}v-44`);
    s += both('rf', `M${P(x - 34, -h - 40)}Q${P(x - 10, -h - 48)} ${P(x, -h - 72)}Q${P(x + 10, -h - 48)} ${P(x + 34, -h - 40)}Q${P(x, -h - 34)} ${P(x - 34, -h - 40)}Z`) + el('rt', `M${P(x, -h - 70)}Q${P(x - 8, -h - 48)} ${P(x - 22, -h - 39)}M${P(x, -h - 70)}Q${P(x - 4, -h - 50)} ${P(x - 9, -h - 37)}M${P(x, -h - 70)}Q${P(x + 4, -h - 50)} ${P(x + 9, -h - 37)}M${P(x, -h - 70)}Q${P(x + 8, -h - 48)} ${P(x + 22, -h - 39)}`) + el('k', `M${P(x, -h - 82)}a4 4 0 1 0 .1 0Z`);
    return s + c.use('scholar', x + 44, 14) + c.use('fan', x - 40, 16);
  },
  tailor(r, c) {
    let s = '';
    const m = Math.floor((c.w - 10) / 30);
    for (let i = 0; i < m; i++) {
      const x = 22 + i * 30;
      s += both(['cr', 'cb', 'cy', 'cg', 'cw'][(i + c.k) % 5], `M${P(x - 3, -54)}h6l10 5l-2 6l-6-2v10q-1 5 3 13h-16q4-8 3-13v-10l-6 2l-2-6Z`) + el('i1', `M${P(x - 3, -54)}l3 7l3-7M${P(x - 5, -35)}h10`);
    }
    s += counter(r, 10, -2, c.w * 0.46, 17) + both('cr', 'M18-22h24l5-3h-24Z') + c.use('lean', 34, -19);
    return s + c.use('lady', c.w * 0.66, 16) + c.use('bow', c.w * 0.86, 15);
  },
  lanterns(r, c) {
    let s = el('i2', `M-10-58Q${P(c.w / 2, -44)} ${P(c.w + 12, -60)}`);
    const m = Math.floor(c.w / 22);
    for (let i = 0; i <= m; i++) {
      const t = i / m;
      s += c.anim('sway', lantern(lerp(-8, c.w + 8, t), -44 + 12 * Math.sin(t * Math.PI), 0.85), { a: 4 });
    }
    s += lantern(16, 8, 1.25) + lantern(40, 12, 1) + both('cw', `M${P(c.w * 0.6, -2)}a14 14 0 1 1 .1 0Z`) + el('i0', `M${P(c.w * 0.6, -30)}v28M${P(c.w * 0.6 - 9, -26)}q-6 10 0 20M${P(c.w * 0.6 + 9, -26)}q6 10 0 20`);
    return s + c.use('sit', c.w * 0.86, 6) + c.use('child', c.w * 0.46, 20) + c.use('child', c.w * 0.72, 22);
  },
  spice(r, c) {
    let s = '';
    const cls = ['cy', 'cr', 'wd', 'cg', 'mt'];
    for (let i = 0; i < 5; i++) {
      const x = 14 + (i * (c.w - 22)) / 5;
      s += basket(x + 6, -1, 1.25, cls[(i + c.k) % 5]) + el(cls[(i + c.k) % 5], `M${P(x - 4, -11)}q10-16 20 0Z`) + el('i1', `M${P(x - 4, -11)}q10-16 20 0`);
    }
    s += both('cb', `M${P(c.w * 0.4, 22)}l-4-12q-4-10 6-10h14q10 0 6 10l-4 12Z`) + el('i1', `M${P(c.w * 0.4 - 3, 12)}h24`) + smoke(c, c.w * 0.4 + 9, -2, 0.9);
    return s + c.use('lean2', c.w * 0.5, -18) + c.use('scholar', c.w * 0.74, 18) + c.use('monk', 6, 20);
  },
  fortune(r, c) {
    const x = c.w * 0.3;
    let s = both('cy', `M${P(x, 16)}v-18h44v18q-22 5-44 0Z`) + both('pl', `M${P(x - 2, -2)}h48l4-5h-46Z`);
    // eight trigram ring
    let b = '';
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      b += `M${P(x + 22 + Math.cos(a) * 8 - 2, 8 + Math.sin(a) * 6)}h4`;
    }
    s += el('i3', b) + el('i2', `M${P(x + 22, 5)}a3.4 3 0 1 0 .1 0Z`);
    s += c.use('sitR', x - 8, 12) + c.use('sit', x + 62, 16) + el('i2', `M${P(x + 8, -6)}l-3-12M${P(x + 10, -6)}l0-13M${P(x + 12, -6)}l3-12`) + both('wd', `M${P(x + 6, -6)}h8v-7h-8Z`, 'i1');
    return s + c.use('fan', x + 84, 18) + c.use('back', x + 34, 26) + c.use('scholar', c.w * 0.86, 0);
  },
  observatory(r, c) {
    const x = c.w * 0.5;
    const y = c.top + 6;
    let s = both('st', `M${P(x - 34, y + 10)}l6-24h56l6 24Z`) + el('i1', `M${P(x - 32, y + 2)}h64M${P(x - 30, y - 6)}h60`);
    s += el('i3', `M${P(x, y - 72)}a26 26 0 1 0 .1 0Z`) + el('i2', `M${P(x - 26, y - 46)}a26 9 0 1 0 52 0a26 9 0 1 0-52 0ZM${P(x, y - 72)}a9 26 0 1 0 .1 0ZM${P(x - 20, y - 62)}L${P(x + 20, y - 30)}`) + el('i3', `M${P(x, y - 20)}v6M${P(x - 16, y - 26)}L${P(x - 22, y - 14)}M${P(x + 16, y - 26)}L${P(x + 22, y - 14)}`) + both('cy', `M${P(x, y - 51)}a5 5 0 1 0 .1 0Z`);
    s += c.use('point', x + 40, y - 13) + c.use('scroll', x - 34, y - 13);
    return s + counter(r, 10, -2, c.w * 0.4, 18) + c.use('lean', 26, -20) + both('cw', `M14-24h22v-4h-22Z`, 'i1') + c.use('fan', c.w * 0.7, 16) + c.use('scholar', c.w * 0.9, 14);
  },
  stage(r, c) {
    let s = both('wd', `M-8 8H${n(c.w + 6)}V-6H-8Z`) + el('i1', `M-8 1H${n(c.w + 6)}M20 8V-6M${P(c.w * 0.5, 8)}V-6M${P(c.w - 20, 8)}V-6`);
    s += both('cr', `M2-58h22q-2 24-20 50ZM${P(c.w - 2, -58)}h-22q2 24 20 50Z`) + el('ig2', `M4-50q8 0 18-2M${P(c.w - 4, -50)}q-8 0-18-2`);
    s += c.anim('sway', c.use('lady', c.w * 0.42, -6), { a: 3 }) + c.use('fan', c.w * 0.6, -6) + c.use('monk', c.w * 0.74, -8);
    for (let i = 0; i < 5; i++) s += c.use('back', 6 + (i * c.w) / 5, 28 + (i % 2) * 5);
    return s;
  },
  elixir(r, c) {
    const x = c.w * 0.46;
    let s = both('cg', `M${P(x - 18, -14)}q-2 16 18 16t18-16Z`) + both('cg', `M${P(x - 20, -14)}h40v-5h-40ZM${P(x - 16, -19)}v-7h5v7M${P(x + 11, -19)}v-7h5v7`) + el('i3', `M${P(x - 12, 0)}l-4 16M${P(x + 12, 0)}l4 16M${P(x, 3)}v13`);
    s += c.anim('flick', `<circle class="hl" cx="${n(x)}" cy="12" r="36"/>` + el('fr', `M${P(x - 9, 16)}q-1-8 4-10q1 3 3 4q0-6 4-8q1 6 4 7q4 3 2 7Z`));
    s += smoke(c, x, -24, 1.1);
    const gourd = (gx, gy, k) => both('cy', `M${P(gx, gy)}q${n(-9 * k)} ${n(-1 * k)} ${n(-8 * k)} ${n(-9 * k)}q${n(2 * k)} ${n(-6 * k)} ${n(4 * k)} ${n(-7 * k)}q${n(-3 * k)} ${n(-7 * k)} ${n(4 * k)} ${n(-8 * k)}q${n(7 * k)} ${n(1 * k)} ${n(4 * k)} ${n(8 * k)}q${n(2 * k)} ${n(1 * k)} ${n(4 * k)} ${n(7 * k)}q${n(1 * k)} ${n(8 * k)} ${n(-8 * k)} ${n(9 * k)}Z`) + el('cr', `M${P(gx - 5 * k, gy - 17 * k)}h${n(10 * k)}v${n(2 * k)}h${n(-10 * k)}Z`);
    return s + gourd(c.w - 16, -2, 1.1) + gourd(c.w - 32, -2, 0.8) + gourd(14, -2, 1) + c.use('monk', x - 34, 18) + c.use('sit', x + 40, 16);
  },
  cooper(r, c) {
    const tub = (x, y, k) => both('wd', `M${P(x - 12 * k, y - 20 * k)}q${n(-3 * k)} ${n(10 * k)} ${n(2 * k)} ${n(20 * k)}h${n(20 * k)}q${n(5 * k)} ${n(-10 * k)} ${n(2 * k)} ${n(-20 * k)}Z`) + both('pl', `M${P(x - 12 * k, y - 20 * k)}q${n(12 * k)} ${n(-6 * k)} ${n(24 * k)} 0q${n(-12 * k)} ${n(6 * k)} ${n(-24 * k)} 0Z`, 'i1') + el('i3', `M${P(x - 13 * k, y - 14 * k)}q${n(13 * k)} ${n(5 * k)} ${n(26 * k)} 0M${P(x - 12 * k, y - 5 * k)}q${n(12 * k)} ${n(5 * k)} ${n(24 * k)} 0`) + el('i1', `M${P(x - 6 * k, y)}v${n(-18 * k)}M${P(x, y)}v${n(-17 * k)}M${P(x + 6 * k, y)}v${n(-18 * k)}`);
    let s = tub(20, -2, 1) + tub(44, -2, 1) + tub(32, -23, 0.9) + tub(4, 24, 1.1);
    s += el('i3', `M${P(c.w * 0.7, -52)}a13 13 0 1 0 .1 0ZM${P(c.w * 0.7 + 12, -46)}a11 11 0 1 0 .1 0Z`) + tub(c.w * 0.64, 22, 1.3);
    return s + c.anim('hammer', c.use('haul', c.w * 0.64 + 26, 20)) + c.use('worker', c.w * 0.4, 18);
  },
  crates(r, c) {
    let s = crate(r, 8, -1, 28, 18) + crate(r, 40, -1, 28, 18) + crate(r, 22, -19, 28, 17) + crate(r, c.w * 0.62, -1, 30, 22);
    s += crate(r, -8, 24, 30, 18) + crate(r, 24, 26, 26, 14) + crate(r, 4, 6, 28, 16);
    s += c.use('firewood', c.w * 0.5, 20) + c.use('porter', c.w * 0.82, 22) + c.use('scroll', c.w * 0.98, 10);
    return s;
  },
  abacus(r, c) {
    const x = 10;
    const w = c.w * 0.62;
    let s = both('pl', `M${P(x, -18)}h${n(w)}v-34h${n(-w)}Z`) + el('i3', `M${P(x, -18)}h${n(w)}v-34h${n(-w)}ZM${P(x, -40)}h${n(w)}`);
    let rod = '';
    let bead = '';
    const m = Math.floor(w / 9);
    for (let i = 1; i < m; i++) {
      const bx = x + (i * w) / m;
      rod += `M${P(bx, -18)}v-34`;
      const u = r.i(0, 4);
      for (let j = 0; j < 5; j++) bead += `M${P(bx - 3.2, -21 - j * 3 - (j >= u ? 3 : 0))}h6.4`;
      bead += `M${P(bx - 3.2, -44 - r.i(0, 1) * 4)}h6.4`;
    }
    s += el('i0', rod) + el('bd', bead) + counter(r, x, -2, w, 13);
    return s + c.use('sit', c.w - 16, 0) + c.use('child', 16, 18) + c.use('child', 32, 20) + c.use('scroll', c.w * 0.62, 16);
  },
  jiaozi(r, c) {
    let s = '';
    const m = Math.floor((c.w - 10) / 17);
    for (let i = 0; i < m; i++) {
      const x = 7 + i * 17;
      s += c.anim('sway', both('cw', `M${P(x, -52)}h12v21h-12Z`, 'i1') + el('cr', `M${P(x + 3, -38)}h6v5h-6Z`) + el('i0', `M${P(x + 3, -49)}h6M${P(x + 3, -46)}h6M${P(x + 3, -43)}h6`), { a: 4 });
    }
    s += counter(r, 10, -2, c.w * 0.7, 20) + c.use('lean', c.w * 0.36, -22);
    const coin = (x, y, k) => both('cy', `M${P(x, y - 7 * k)}a${n(7 * k)} ${n(7 * k)} 0 1 0 .1 0Z`) + both('k', `M${P(x - 2 * k, y - 2 * k)}h${n(4 * k)}v${n(4 * k)}h${n(-4 * k)}Z`, 'i0');
    s += coin(c.w * 0.6, -29, 0.7) + coin(c.w * 0.6 + 8, -28, 0.7) + coin(4, 14, 1.5) + coin(24, 18, 1.1);
    return s + c.use('bow', c.w * 0.52, 16) + c.use('scholar', c.w * 0.72, 18) + c.use('worker', c.w * 0.9, 14);
  },
  ice(r, c) {
    const cube = (x, y, a) => both('ic', `M${P(x, y)}h${n(a)}v${n(-a * 0.8)}h${n(-a)}Z`, 'i1') + both('cw', `M${P(x, y - a * 0.8)}l5-5h${n(a)}l-5 5Z`, 'i1') + both('ic', `M${P(x + a, y)}l5-5v${n(-a * 0.8)}l-5 5Z`, 'i1');
    let s = cube(12, -2, 22) + cube(38, -2, 22) + cube(25, -20, 20) + cube(c.w * 0.62, -2, 26) + cube(2, 24, 24) + cube(30, 26, 18);
    // a snowflake sign
    let f = '';
    const x = c.w * 0.76;
    const y = -44;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const u = (d, o = 0) => P(x + Math.cos(a + o) * d, y + Math.sin(a + o) * d);
      f += `M${P(x, y)}L${u(12)}M${u(7)}L${u(11, 0.42)}M${u(7)}L${u(11, -0.42)}`;
    }
    return s + el('sn', f) + c.use('lady', c.w * 0.62, 18) + c.use('child', c.w * 0.76, 20) + c.use('umbrella', c.w * 0.98, 20);
  },
  puppets(r, c) {
    const w = c.w * 0.72;
    let s = c.anim('flick', `<circle class="hl" cx="${n(12 + w / 2)}" cy="-28" r="70"/>` + both('sc', `M12-6h${n(w)}v-46h${n(-w)}Z`));
    s += `<g opacity=".88"><g transform="translate(${P(12 + w * 0.3, -9)}) scale(1.05)" class="r9"><use href="#f-point"/></g><g transform="translate(${P(12 + w * 0.68, -9)}) scale(.8)" class="r9"><use href="#f-horse"/></g></g>`;
    s += el('i1', `M${P(12 + w * 0.3, -9)}V-2M${P(12 + w * 0.66, -9)}V-2`) + both('cr', `M8-52h${n(w + 8)}v-5h${n(-w - 8)}ZM8-6h${n(w + 8)}v6h${n(-w - 8)}Z`);
    for (let i = 0; i < 5; i++) s += c.use(i % 2 ? 'child' : 'back', 10 + (i * c.w) / 5.4, 24 + (i % 2) * 4);
    return s;
  },
  press(r, c) {
    const x = 8;
    let t = '';
    for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) t += `M${P(x + 4 + i * 5.4 + j * 1.6, -6 - j * 5)}h4v-4h-4Z`;
    let s = both('wd', `M${P(x, -2)}h52l9-24h-52Z`) + both('pl', t, 'i0') + el('i3', `M${P(x + 2, -2)}v14M${P(x + 50, -2)}v14`);
    s += el('i2', `M${P(x + 58, -48)}H${n(c.w - 4)}`);
    for (let i = 0; i < 4; i++) {
      const sx = x + 60 + i * 15;
      if (sx + 12 > c.w) break;
      s += both('cw', `M${P(sx, -48)}h12v22h-12Z`, 'i1') + el('i0', `M${P(sx + 3, -45)}v15M${P(sx + 6, -45)}v17M${P(sx + 9, -45)}v13`);
    }
    return s + c.use('haul', x + 72, 14) + c.use('worker', 2, 16) + c.use('scroll', c.w - 4, 16);
  },
  camels(r, c) {
    let s = counter(r, 8, -2, c.w * 0.4, 18) + c.use('lean', 26, -20);
    s += both('mt', `M${P(c.w * 0.56, -2)}q-4-16 10-18t16 18Z`) + both('mt', `M${P(c.w * 0.74, -2)}q-4-16 10-18t16 18Z`);
    return s + c.use('camel', c.w * 0.42, 24) + c.use('camel', c.w * 0.42 + 84, 28) + c.use('point', -16, 26);
  },
  zither(r, c) {
    const z = (x, y, w) => both('wk', `M${P(x, y)}q${n(w * 0.2)}-4 ${n(w)}-3v6q${n(-w * 0.8)} 1 ${n(-w)}4Z`) + el('ig2', `M${P(x + 4, y + 1)}L${P(x + w - 2, y - 1.6)}M${P(x + 4, y + 3)}L${P(x + w - 2, y + 0.4)}`);
    let s = z(12, -50, c.w * 0.34) + z(12, -38, c.w * 0.34) + z(c.w * 0.54, -46, c.w * 0.36);
    s += table(c.w * 0.3, 14, 44) + z(c.w * 0.3, -3, 48) + c.use('sit', c.w * 0.3 + 60, 12);
    return s + c.use('scholar', 6, 16) + c.use('lady', c.w * 0.9, 16) + c.use('lean', c.w * 0.7, -4);
  },
  joinery(r, c) {
    let s = '';
    for (let i = 0; i < 6; i++) s += both('wd', `M${P(10 + i * 6, -2)}l4-52h5l-3 52Z`, 'i1');
    s += both('wd', `M-6 14h62l5-4h-62Z`) + el('i3', 'M4 14l-4 12M8 14l4 12M44 14l-4 12M48 14l4 12');
    s += c.anim('saw', both('cw', 'M20 8l26-14l2 4l-24 15Z', 'i1') + el('i1', 'M22 11l3 0l1-3l3 0l1-3l3 0l1-3l3 0l1-3l3 0l1-3l3 0'));
    s += both('wd', `M${P(c.w * 0.58, -2)}h30v-20h-30Z`) + both('pl', `M${P(c.w * 0.58 + 6, -22)}h5v-7h-5ZM${P(c.w * 0.58 + 18, -22)}h5v-7h-5Z`, 'i1') + el('i1', `M${P(c.w * 0.58, -9)}h30`);
    return s + c.use('worker', 60, 24) + c.use('haul', c.w * 0.9, 16) + c.use('firewood', c.w * 0.72, 22);
  },
  stone(r, c) {
    let s = both('st', `M10-2l3-36q12-10 24 0l3 36Z`) + el('i1', 'M17-30h16M17-24h16M17-18h16M17-12h16') + both('st', `M${P(c.w * 0.52, -2)}h34v-22h-34ZM${P(c.w * 0.52 + 6, -24)}h20v-14h-20Z`);
    // a stone lion, half out of the block
    s += `<g transform="translate(${P(6, 24)})">` + both('st', 'M-10 0V-8H26V0ZM-6-8C-8-20-2-24 0-26C-4-34 4-40 11-37C18-36 19-28 15-24C22-20 23-14 22-8Z') + el('i1', 'M2-31a2 2 0 1 1 .1 0ZM8-31a2 2 0 1 1 .1 0ZM-2-27q8 5 16-1M4-8v-7M12-8v-6') + '</g>';
    return s + c.anim('hammer', c.use('point', 44, 24) + el('i3', 'M36-5L26-13')) + c.use('sit', c.w * 0.86, 14);
  },
  books(r, c) {
    let s = '';
    const cls = ['cb', 'cy', 'cr', 'cw', 'cg'];
    for (let j = 0; j < 3; j++) {
      let x = 8;
      while (x < c.w - 12) {
        const w = r.f(9, 15);
        const h = r.f(3, 9);
        s += both(cls[r.i(0, 4)], `M${P(x, -18 - j * 13)}h${n(w)}v${n(-h)}h${n(-w)}Z`, 'i1');
        x += w + r.f(1, 5);
      }
      s += el('i2', line(r, 5, -17.4 - j * 13, c.w - 5, -17.4 - j * 13, 0.3));
    }
    s += counter(r, 10, -1, c.w * 0.5, 14) + both('cw', 'M16-19h14l3-3h-14ZM36-19h12l3-3h-12Z', 'i1');
    return s + c.use('scroll', c.w * 0.7, 14) + c.use('scholar', c.w * 0.86, 16) + c.use('bow', c.w * 0.3, 18);
  },
  goods(r, c) {
    let s = counter(r, 10, -2, c.w * 0.5, 18) + c.use('lean2', c.w * 0.3, -20) + jar(c.w * 0.68, -2, 1, 'cb') + jar(c.w * 0.82, -2, 1.2);
    s += basket(6, 20, 1.1, 'cg') + basket(30, 22, 1.1, 'cr') + basket(18, 27, 1, 'cy');
    s += el('i1', `M${P(c.w * 0.6, -52)}v10M${P(c.w * 0.72, -52)}v7M${P(c.w * 0.84, -52)}v11`) + both('mt', `M${P(c.w * 0.6 - 7, -36)}q7-10 14 0Z`) + both('cr', `M${P(c.w * 0.72 - 4, -45)}h8v9h-8Z`) + both('wd', `M${P(c.w * 0.84 - 4, -41)}h8l-2 8h-4Z`);
    return s + c.use('lady', c.w * 0.56, 18) + c.use('child', c.w * 0.68, 20);
  },
  home(r, c) {
    return c.use(r.pick(['dog', 'cat', 'goose']), c.w * 0.8, 16) + c.use(r.pick(['child', 'farmer', 'lady']), c.w * 0.42, 16) + basket(c.w * 0.62, 6, 0.9, 'cg');
  },
};
