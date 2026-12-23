#!/usr/bin/env node
// node cli.js <username> [--theme day|night|both] [--kind banner|scroll|poster] [--out dir] [--shops n] [--sample]
import fs from 'node:fs';
import path from 'node:path';
import { banner, fetchProfile, paint, poster, profile, samples } from './src/index.js';

export async function run(argv, env = process.env) {
  const flag = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
  const values = new Set(['theme', 'kind', 'out', 'shops'].map((k) => argv.indexOf('--' + k) + 1).filter(Boolean));
  const login = argv.find((a, i) => !a.startsWith('--') && !values.has(i));
  if (!login) throw new Error('usage: git-shanghetu <username> [--theme day|night|both] [--kind banner|scroll|poster] [--out dir] [--shops n]');
  const kind = flag('kind', 'banner');
  const theme = flag('theme', 'both');
  const out = flag('out', 'dist');
  const max = Number(flag('shops', kind === 'banner' ? 14 : 36));
  let data;
  if (argv.includes('--sample')) {
    if (!samples[login]) throw new Error(`no sample called ${login}; try ${Object.keys(samples).join(', ')}`);
    data = profile(samples[login].user, samples[login].repos, { max });
  } else data = await fetchProfile(login, { token: env.GITHUB_TOKEN || '', api: env.GITHUB_API_URL || 'https://api.github.com', max });
  fs.mkdirSync(out, { recursive: true });
  const files = [];
  for (const t of theme === 'both' ? ['day', 'night'] : [theme]) {
    const svg = kind === 'banner' ? banner(data, { theme: t }) : kind === 'poster' ? poster(data, { theme: t }).svg : paint(data, { theme: t }).svg();
    const file = path.join(out, t === 'day' ? 'shanghetu.svg' : 'shanghetu-night.svg');
    fs.writeFileSync(file, svg);
    files.push(file);
    console.log(`${file}  ${Math.round(svg.length / 1024)} KB`);
  }
  return files;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(new URL(import.meta.url).pathname)) {
  run(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exit(1); });
}
