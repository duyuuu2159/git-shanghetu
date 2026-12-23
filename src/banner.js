// The README version: one SVG file, no script. A window that travels along the scroll.
import { paint, Y0 } from './scene.js';

export function banner(data, { theme = 'day', width = 1240, speed = 46, pan = true } = {}) {
  const p = paint(data, { theme, motion: 'lite' });
  const view = Math.min(width, p.W);
  const far = p.W - view;
  const secs = Math.max(20, Math.round(far / speed));
  const css = pan && far > 40
    ? `<style>@keyframes gp{0%,4%{transform:translateX(${-far}px)}96%,100%{transform:translateX(0)}}.pan{animation:gp ${secs}s steps(${secs * 15}) infinite alternate}</style>`
    : '';
  const label = `Git 上河圖 · ${data.login}`.replace(/[<>&"]/g, '');
  return p.svg({
    viewBox: `0 ${Y0} ${view} ${p.H}`,
    attrs: ` role="img" aria-label="${label}"`,
    // With motion switched off the window rests at the head of the scroll.
    wrap: (body) => `${css}<title>${label}</title><g class="pan" transform="translate(${-far} 0)">${body}</g>`,
  });
}
