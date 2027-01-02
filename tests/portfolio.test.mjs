// Run with: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadPortfolio, buildPortfolio } from '../scripts/site/portfolio.mjs';

const site = {
  ...JSON.parse(readFileSync(new URL('../content/writing/config.json', import.meta.url), 'utf8')),
  year: 2026, shareImage: { path: 'assets/site/share.jpg' },
};
const project = (over = {}) => {
  const f = { title: 'A Project', shortDescription: 'Short.', status: 'active', projectType: 'product', categories: '[Software]', contentStatus: 'ready', ...over };
  return `---\n${Object.entries(f).map(([k, v]) => `${k}: ${v}`).join('\n')}\ntodo:\n  - SECRET-TODO\n---\n\nBody text.\n`;
};
function fixture(projects) {
  const root = mkdtempSync(join(tmpdir(), 'portfolio-'));
  mkdirSync(join(root, 'content/projects'), { recursive: true });
  mkdirSync(join(root, 'content/pages'), { recursive: true });
  for (const [name, body] of Object.entries(projects)) writeFileSync(join(root, 'content/projects', name), body);
  const pages = {
    'home.json': '{"headline":"H","descriptor":"D","intro":"I","throughline":"T","throughlineMore":"M","facts":[],"contactTitle":"C","contactText":"X","todo":["SECRET-TODO"]}',
    'resume.json': '{"summary":"S","current":[],"experience":[],"education":[],"skills":[],"todo":["SECRET-TODO"]}',
    'about.md': '---\ntitle: About\nintro: Hi\n---\n\nStory.',
    'now.md': '---\nlastUpdated: 2026-12-01\nintro: Now\n---\n\n## Building\n\n- A thing',
  };
  for (const [name, body] of Object.entries(pages)) writeFileSync(join(root, 'content/pages', name), body);
  return root;
}

test('drafts are hidden, needs-content is listed without a page, ready gets a page', () => {
  const root = fixture({
    'ready.md': project({ title: 'Ready One', featured: true }),
    'waiting.md': project({ title: 'Waiting One', contentStatus: 'needs-content', featured: true }),
    'hidden.md': project({ title: 'Hidden One', contentStatus: 'draft', featured: true }),
  });
  const p = loadPortfolio({ root });
  assert.deepEqual(p.errors, []);
  const files = buildPortfolio(site, p);
  assert.ok(files.has('work/ready/index.html'));
  assert.ok(!files.has('work/waiting/index.html'));
  assert.ok(!files.has('work/hidden/index.html'));
  const work = files.get('work/index.html');
  assert.match(work, /Waiting One/);
  assert.doesNotMatch(work, /work\/waiting/);
  assert.doesNotMatch([...files.values()].join(''), /Hidden One/);

  const preview = buildPortfolio(site, loadPortfolio({ root, includeDrafts: true }));
  assert.match(preview.get('work/hidden/index.html'), /noindex[\s\S]*Preview only/);
});

test('todo notes are collected but never rendered', () => {
  const root = fixture({ 'a.md': project() });
  const p = loadPortfolio({ root });
  assert.equal(p.todos.length, 3);
  assert.doesNotMatch([...buildPortfolio(site, p).values()].join(''), /SECRET-TODO/);
});

test('invalid project details are reported clearly', () => {
  const { errors } = loadPortfolio({ root: fixture({
    'bad.md': project({ status: 'shipped', projectType: 'startup', categories: '[Synergy]', coverImage: 'x.jpg', externalLinks: '"No link"' }),
  }) });
  for (const word of ['status "shipped"', 'projectType "startup"', 'category "Synergy"', 'coverAlt', 'externalLinks']) {
    assert.ok(errors.some((e) => e.includes(word)), word);
  }
});

test('featured projects come first, then by order', () => {
  const { projects } = loadPortfolio({ root: fixture({
    'a.md': project({ order: 1 }), 'b.md': project({ order: 9, featured: true }), 'c.md': project({ order: 2, featured: true }),
  }) });
  assert.deepEqual(projects.map((x) => x.slug), ['c', 'b', 'a']);
});

test('clients.json adds a Current Projects box per client, and is optional', () => {
  const root = fixture({ 'a.md': project() });
  assert.doesNotMatch(buildPortfolio(site, loadPortfolio({ root })).get('index.html'), /data-slider/);
  writeFileSync(join(root, 'content/pages/clients.json'), JSON.stringify({ command: '$ ls --current', title: 'Current Projects', clients: [{
    slug: 'shop', name: 'Shop', title: 'Shop App', description: 'D', status: 'live', caseStudy: 'https://example.com/shop/',
    stats: [{ value: '3"', label: 'grid' }], business: { about: 'A shop.' },
  }] }));
  const p = loadPortfolio({ root });
  assert.deepEqual(p.errors, []);
  const html = buildPortfolio(site, p).get('index.html');
  assert.match(html, /\$ ls --current[\s\S]*Current Projects[\s\S]*Shop App[\s\S]*status: live[\s\S]*<dd>3"<\/dd>/);
  assert.equal(html.match(/data-slide-to/g).length, 3);

  // A project with the same slug gets the client layout on its own page.
  writeFileSync(join(root, 'content/projects/shop.md'), project({ title: 'Shop App', status: 'live', projectType: 'client', access: 'private', tags: '[retail]' }));
  const page = buildPortfolio(site, loadPortfolio({ root })).get('work/shop/index.html');
  assert.match(page, /<dd>private<\/dd>[\s\S]*case--client[\s\S]*<dd>3"<\/dd>[\s\S]*about Shop[\s\S]*Body text[\s\S]*<li>retail<\/li>/);
});
