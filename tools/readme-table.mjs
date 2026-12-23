// Prints the shop table for the READMEs:  node tools/readme-table.mjs zh|en
import { trades } from '../src/trades.js';
const zh = process.argv[2] !== 'en';
console.log(zh ? '| 语言 | 店铺 | 缘由 |\n|---|---|---|' : '| Language | Shop | Why |\n|---|---|---|');
for (const t of trades) console.log(`| ${t.langs.slice(0, 4).join(', ')}${t.langs.length > 4 ? '…' : ''} | ${t.sign} ${zh ? '' : t.en} | ${zh ? t.whyZh : t.whyEn} |`.replace(/ +\|/g, ' |'));
