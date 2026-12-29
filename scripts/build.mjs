// Buduje pliki gry z katalogu src/. Użycie: npm run build  (albo: npm run build -- --check, --dev katalog)
import { build, transform } from 'esbuild';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..'),
  src = path.join(root, 'src'),
  args = process.argv.slice(2),
  dev = args.includes('--dev'),
  check = args.includes('--check'),
  out = dev ? path.resolve(args[args.indexOf('--dev') + 1]) : root,
  target = ['safari15', 'chrome100', 'firefox100'];
const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8')),
  tag = 'v' + version;
const stamp = (text) => text.replaceAll('__VERSION__', tag);
const concat = async (dir, ext) => {
  const names = (await readdir(path.join(src, dir))).filter((n) => n.endsWith(ext)).sort();
  return (await Promise.all(names.map((n) => readFile(path.join(src, dir, n), 'utf8')))).join('\n');
};

// Moduły gry z src/js dzielą jeden zakres (wspólny stan S), a czysta logika z src/logic to zwykłe moduły ES.
// selektor FE0F wymusza kolorowe emoji, a gra rysuje znaki własną, jednokolorową czcionką
const plain = (text) => text.replaceAll('\uFE0F', '');
const js =
  Object.entries({ Lines: 'lines', Save: 'save', Gab: 'gablota', Mk: 'market', Lad: 'ladder', Gm: 'games' })
    .map(([name, file]) => `import * as ${name} from './logic/${file}.js';\n`)
    .join('') +
  plain(stamp(await concat('js', '.js'))) +
  (dev ? '\nwindow.__E = (code) => eval(code);\n' : '');
const app = await build({
  stdin: { contents: js, resolveDir: src, sourcefile: 'app.js' },
  bundle: true,
  format: 'iife',
  minify: !dev,
  charset: 'utf8',
  target,
  write: false,
  logLevel: 'error',
});
const css = await transform(await concat('css', '.css'), { loader: 'css', minify: !dev, target, charset: 'utf8' });
const gl = await build({
  entryPoints: [path.join(src, 'gl.js')],
  bundle: true,
  format: 'iife',
  minify: true,
  charset: 'utf8',
  target,
  legalComments: 'none',
  write: false,
  logLevel: 'error',
});
const net = await transform(await readFile(path.join(src, 'net.js'), 'utf8'), { minify: !dev, target, charset: 'utf8' });

const files = {
  'app.js': app.outputFiles[0].text,
  'app.css': css.code,
  'net.js': net.code,
  'gl.js': gl.outputFiles[0].text,
  'index.html': plain(stamp(await readFile(path.join(src, 'index.html'), 'utf8'))),
  'sw.js': stamp(await readFile(path.join(src, 'sw.js'), 'utf8')),
  'ver.txt': tag,
};
let stale = 0;
await mkdir(out, { recursive: true });
for (const [name, text] of Object.entries(files)) {
  const file = path.join(out, name);
  if (check) {
    if ((await readFile(file, 'utf8').catch(() => '')) !== text) {
      stale++;
      console.error(`${name} nie zgadza się ze źródłami. Uruchom: npm run build`);
    }
  } else await writeFile(file, text);
}
if (stale) process.exit(1);
console.log(check ? `Pliki zgodne ze źródłami (${tag})` : `Zbudowano ${tag}: ${out}`);
