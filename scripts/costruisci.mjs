// Mette tutto in un solo file, docs/index.html, con le connessioni chiuse dalla Content-Security-Policy.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const r = await build({ entryPoints: ['src/app.js'], bundle: true, minify: true, format: 'esm', write: false, target: ['es2022'], platform: 'browser', external: ['fs', 'module', 'url', 'path', 'canvas', 'node:*'], loader: { '.pdf': 'binary' }, charset: 'utf8', legalComments: 'none', logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '\\x3c!--');
const font = readFileSync('node_modules/@fontsource-variable/gabarito/files/gabarito-latin-wght-normal.woff2').toString('base64');
const css = readFileSync('src/stile.css', 'utf8').replace('__FONT__', `data:font/woff2;base64,${font}`);
const h = x => `'sha256-${createHash('sha256').update(x).digest('base64')}'`;
const csp = ["default-src 'none'", `script-src ${h(js)}`, `style-src ${h(css)}`, "style-src-attr 'unsafe-inline'", "img-src data:", "font-src data:", "connect-src 'none'", "form-action 'none'", "base-uri 'none'"].join('; ');
const html = readFileSync('src/pagina.html', 'utf8').replace('__CSP__', () => csp).replace('__CSS__', () => css).replace('__JS__', () => js);
mkdirSync('docs', { recursive: true });
writeFileSync('docs/index.html', html); writeFileSync('docs/.nojekyll', '');
console.log(`docs/index.html: ${(html.length / 1024).toFixed(0)} KB`);
