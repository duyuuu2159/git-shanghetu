// After forking or first publishing: node tools/set-owner.mjs <your-github-login>
// Fills your login into the links of both READMEs and the page.
import fs from 'node:fs';
const who = process.argv[2];
if (!/^[a-z\d-]{1,39}$/i.test(who || '')) { console.error('usage: node tools/set-owner.mjs <github-login>'); process.exit(1); }
for (const f of ['README.md', 'README.zh-CN.md', 'index.html']) fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replaceAll('OWNER', who));
console.log('done');
