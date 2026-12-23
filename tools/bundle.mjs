// Puts the page into one HTML file that opens with a double click.
//   node tools/bundle.mjs <out.html> [extra script to run first]
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const seen = new Map();
const order = [];
function visit(file) {
  if (seen.has(file)) return seen.get(file);
  const id = `m${seen.size}`;
  seen.set(file, id);
  let src = fs.readFileSync(file, 'utf8');
  const names = [];
  src = src.replace(/^import\s*\{([^}]*)\}\s*from\s*'([^']+)';?$/gm, (_, list, from) => {
    const dep = visit(path.resolve(path.dirname(file), from));
    return `const {${list.replace(/(\w+)\s+as\s+(\w+)/g, '$1: $2')}} = ${dep};`;
  });
  src = src.replace(/^export\s*\{([^}]*)\}\s*from\s*'([^']+)';?$/gm, () => { throw new Error('re-exports are not used on the page: ' + file); });
  src = src.replace(/^export\s*\{([^}]*)\};?$/gm, (_, list) => { list.split(',').map((s) => s.trim()).filter(Boolean).forEach((s) => names.push(s)); return ''; });
  src = src.replace(/^export\s+(async function|function|const|let|class)\s+(\w+)/gm, (_, kind, name) => { names.push(name); return `${kind} ${name}`; });
  if (/^\s*(import|export)\s/m.test(src)) throw new Error('could not bundle ' + file);
  order.push(`const ${id} = (() => {\n${src}\nreturn { ${[...new Set(names)].join(', ')} };\n})();`);
  return id;
}
export function bundle({ extra = '' } = {}) {
  seen.clear();
  order.length = 0;
  visit(path.join(root, 'web/app.js'));
  const js = order.join('\n').replace(/<\/script/gi, '<\\/script');
  return fs.readFileSync(path.join(root, 'index.html'), 'utf8')
    .replace('<link rel="stylesheet" href="web/style.css">', () => `<style>\n${fs.readFileSync(path.join(root, 'web/style.css'), 'utf8')}</style>`)
    .replace('<script type="module" src="web/app.js"></script>', () => `${extra ? `<script>\n${extra}\n</script>\n` : ''}<script>\n(() => {\n${js}\n})();\n</script>`);
}
if (process.argv[2]) {
  const html = bundle({ extra: process.argv[3] ? fs.readFileSync(process.argv[3], 'utf8') : '' });
  fs.mkdirSync(path.dirname(path.resolve(process.argv[2])), { recursive: true });
  fs.writeFileSync(process.argv[2], html);
  console.log(process.argv[2], Math.round(html.length / 1024) + ' KB');
}
