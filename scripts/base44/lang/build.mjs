// i18n/site.txt -> the files the website serves: ssk-lang.js, ssk-lang-<lang>.js, ssk-lang.css, and the dictionaries for the server.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), out = process.argv[2] || join(here, 'dist'); mkdirSync(out, { recursive: true });
export const dictionaries = { en: {}, de: {}, it: {}, es: {} };
for (const [n, line] of readFileSync(join(here, '../../../i18n/site.txt'), 'utf8').trim().split('\n').entries()) {
  const [nl, ...rest] = line.split('|'); if (rest.length !== 4 || rest.some(x => !x || x.split('#').length !== nl.split('#').length)) throw Error(`i18n/site.txt line ${n + 1}: ${line.slice(0, 60)}`);
  Object.keys(dictionaries).forEach((l, i) => { dictionaries[l][nl] = rest[i]; });
}
const core = readFileSync(join(here, 'core.js'), 'utf8').replace('export function', 'function');
for (const [l, d] of Object.entries(dictionaries)) writeFileSync(join(out, `ssk-lang-${l}.js`), `(()=>{${core}\nwindow.SSK_TR=translator(${JSON.stringify(d).replace(/</g, '\\u003c')},'${l}');})();`);
writeFileSync(join(out, 'ssk-lang.js'), readFileSync(join(here, 'browser.js'))); writeFileSync(join(out, 'ssk-lang.css'), readFileSync(join(here, 'lang.css'))); writeFileSync(join(out, 'dictionaries.json'), JSON.stringify(dictionaries));
