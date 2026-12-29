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
    'bad.md': project({ status: 'live', projectType: 'startup', categories: '[Synergy]', coverImage: 'x.jpg', externalLinks: '"No link"' }),
  }) });
  for (const word of ['status "live"', 'projectType "startup"', 'category "Synergy"', 'coverAlt', 'externalLinks']) {
    assert.ok(errors.some((e) => e.includes(word)), word);
  }
});

test('featured projects come first, then by order', () => {
  const { projects } = loadPortfolio({ root: fixture({
    'a.md': project({ order: 1 }), 'b.md': project({ order: 9, featured: true }), 'c.md': project({ order: 2, featured: true }),
  }) });
  assert.deepEqual(projects.map((x) => x.slug), ['c', 'b', 'a']);
});
