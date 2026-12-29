#!/usr/bin/env node
// Site build tool: portfolio pages and the writing section. No dependencies; needs Node 18+.
//
//   node scripts/writing/build.mjs          build the site (home, work/, about/, now/, resume/, contact/, writing/, ...)
//   node scripts/writing/build.mjs serve    local preview at http://localhost:4000 (includes drafts, rebuilds on refresh)
//   node scripts/writing/build.mjs check    verify generated files are up to date and every internal link resolves
//   node scripts/writing/build.mjs todo     list the details still to confirm (the todo: lines in content/)
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSite, buildFiles } from './site.mjs';
import { loadPortfolio, buildPortfolio } from '../site/portfolio.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const command = process.argv[2] || 'build';

const [major] = process.versions.node.split('.').map(Number);
if (major < 18) {
  console.error(`Node 18 or newer is required (you have ${process.version}). Try: nvm use 20`);
  process.exit(1);
}

// Load all content and render every page. Throws if any content is invalid.
function assemble(includeDrafts) {
  const writing = loadSite({ root: ROOT, includeDrafts });
  const portfolio = loadPortfolio({ root: ROOT, includeDrafts });
  const warnings = [...writing.warnings, ...portfolio.warnings];
  const errors = [...writing.errors, ...portfolio.errors];
  if (errors.length) return { warnings, errors };
  const pages = buildPortfolio(writing.site, portfolio);
  const urls = [...pages].filter(([, html]) => !html.includes('name="robots" content="noindex"')).map(([p]) => p.replace(/index\.html$/, ''));
  return { warnings, errors, articles: writing.articles, portfolio, files: new Map([...pages, ...buildFiles({ ...writing, pages: urls })]) };
}

function generate({ includeDrafts }) {
  const result = assemble(includeDrafts);
  for (const w of result.warnings) console.warn(`  warning  ${w}`);
  if (result.errors.length) {
    for (const e of result.errors) console.error(`  error    ${e}`);
    const err = new Error(`${result.errors.length} problem(s) in content/. Fix them and run again.`);
    err.content = true;
    throw err;
  }
  return result;
}

function build() {
  const { articles, portfolio, files } = generate({ includeDrafts: false });
  // writing/ and work/ are entirely generated, so clear them to drop pages for deleted or unpublished pieces.
  for (const dir of ['writing', 'work']) rmSync(join(ROOT, dir), { recursive: true, force: true });
  for (const [path, contents] of files) {
    const out = join(ROOT, path);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, contents);
  }
  console.log(`Built ${files.size} files: ${portfolio.projects.length} project(s), ${articles.length} published piece(s) of writing.`);
}

function todo() {
  for (const { file, items } of loadPortfolio({ root: ROOT, includeDrafts: true }).todos) {
    console.log(`\n${file}`);
    for (const item of items) console.log(`  - ${item}`);
  }
}

// ---------- link checking ----------
function checkLinks(files) {
  const exists = (p) => files.has(p) || (existsSync(join(ROOT, p)) && statSync(join(ROOT, p)).isFile());
  const broken = [];
  const pages = [...files.keys()].filter((p) => p.endsWith('.html'));
  for (const page of pages) {
    const html = files.get(page) ?? readFileSync(join(ROOT, page), 'utf8');
    if (/http-equiv="refresh"/.test(html)) continue;
    const refs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
    for (const m of html.matchAll(/\ssrcset="([^"]+)"/g)) refs.push(...m[1].split(',').map((x) => x.trim().split(/\s+/)[0]));
    for (const ref of refs) {
      let url = ref.replace(/&amp;/g, '&');
      if (/^(https?:|mailto:|tel:|data:|#)/.test(url)) continue;
      url = url.split(/[?#]/)[0];
      if (!url) continue;
      let target = url.startsWith('/') ? url.slice(1) : normalize(join(dirname(page), decodeURIComponent(url)));
      if (target === '.' || target.endsWith('/') || url.endsWith('/')) target = join(target, 'index.html');
      if (!exists(target)) broken.push(`${page} → ${ref}`);
    }
  }
  return broken;
}

function check() {
  const { files } = generate({ includeDrafts: false });
  const stale = [...files].filter(([path, contents]) => {
    const file = join(ROOT, path);
    return !existsSync(file) || readFileSync(file, 'utf8') !== contents;
  }).map(([path]) => path);
  const broken = checkLinks(files);
  for (const p of stale) console.error(`  stale    ${p}`);
  for (const b of broken) console.error(`  broken   ${b}`);
  if (stale.length) console.error('Generated files are out of date — run: node scripts/writing/build.mjs');
  if (stale.length || broken.length) process.exit(1);
  console.log(`OK — ${files.size} generated files up to date, no broken internal links.`);
}

// ---------- local preview server ----------
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.xml': 'application/xml', '.txt': 'text/plain', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif', '.mp4': 'video/mp4', '.webm': 'video/webm',
};

function serve() {
  const port = Number(process.env.PORT) || 4000;
  let files = new Map();
  let lastWarnings = '';
  const rebuild = () => {
    // Rebuild on every page load so edits show up on refresh. Drafts are included here only.
    const result = assemble(true);
    const report = [...result.warnings.map((w) => `  warning  ${w}`), ...result.errors.map((e) => `  error    ${e}`)].join('\n');
    if (report !== lastWarnings) { if (report) console.warn(report); lastWarnings = report; }
    if (result.errors.length) throw new Error(result.errors.join('\n'));
    files = result.files;
  };

  createServer((req, res) => {
    let path = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '');
    try {
      if (!extname(path) || /\.(html|xml)$/.test(path)) rebuild();
    } catch (e) {
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
      res.end(`Content problems:\n\n${e.message}`);
      return;
    }
    const isDir = (p) => files.has(`${p}/index.html`) || (existsSync(join(ROOT, p)) && statSync(join(ROOT, p)).isDirectory());
    if (path && !path.endsWith('/') && !extname(path) && isDir(path)) {
      res.writeHead(301, { location: `/${path}/` });
      res.end();
      return;
    }
    if (path === '' || path.endsWith('/')) path += 'index.html';
    const file = join(ROOT, path);
    let body = files.get(path);
    if (body === undefined && file.startsWith(ROOT + '/') && existsSync(file) && statSync(file).isFile()) body = readFileSync(file);
    if (body === undefined) {
      res.writeHead(404, { 'content-type': TYPES['.html'] });
      res.end(files.get('404.html'));
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[extname(path).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  }).listen(port, () => {
    console.log(`Previewing at http://localhost:${port}/  (drafts included — Ctrl+C to stop)`);
  });
}

try {
  if (command === 'build') build();
  else if (command === 'check') check();
  else if (command === 'serve') serve();
  else if (command === 'todo') todo();
  else {
    console.error(`Unknown command "${command}". Use: build | serve | check | todo`);
    process.exit(1);
  }
} catch (e) {
  console.error(e.content ? e.message : e);
  process.exit(1);
}
