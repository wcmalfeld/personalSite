// Load + validate content/projects/*.md and content/pages/*, and render the
// portfolio pages into a Map of { "repo/relative/path": contents }.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { parseFrontmatter, renderBody } from '../writing/markdown.mjs';
import { imageSize } from '../writing/images.mjs';
import * as tpl from './templates.mjs';

export const STATUSES = ['active', 'live', 'pilot', 'completed', 'experiment', 'archived'];
const TYPES = ['client', 'product', 'education', 'personal', 'experiment'];
const CONTENT = ['ready', 'needs-content', 'draft'];
export const CATEGORIES = ['Software', 'Education', 'AI & Automation', 'Action Sports'];

const list = (v) => (Array.isArray(v) ? v : v ? [v] : []).map(String);
const oneOf = (v, options) => options.includes(v);

export function loadPortfolio({ root, includeDrafts = false }) {
  const warnings = [];
  const errors = [];
  const todos = [];
  const note = (file, items) => { if (list(items).length) todos.push({ file, items: list(items) }); };

  // Bare names live in assets/work/<slug>/; "assets/..." is a path from the site root.
  // A "name-800.webp" beside "name.webp" is picked up as the small-screen version.
  function image(src, slug, where) {
    const path = src.startsWith('assets/') ? src : `assets/work/${slug}/${src}`;
    const file = join(root, path);
    if (!existsSync(file)) {
      warnings.push(`${where}: image not found: ${path}`);
      return { path, missing: true };
    }
    const smallPath = path.replace(/(\.\w+)$/, '-800$1');
    const small = existsSync(join(root, smallPath)) ? { path: smallPath, ...imageSize(join(root, smallPath)) } : null;
    return { path, ...(imageSize(file) || {}), small };
  }
  const markdown = (body, slug, where, prefix) => renderBody(body, {
    image: (src) => { const img = image(src, slug, where); return { ...img, url: tpl.imgUrl(img, prefix) }; },
    warn: (msg) => warnings.push(`${where}: ${msg}`),
  });

  const projects = [];
  const dir = join(root, 'content/projects');
  for (const f of readdirSync(dir).sort()) {
    if (!f.endsWith('.md') || f.startsWith('_') || f === 'README.md') continue;
    const where = `content/projects/${f}`;
    let parsed;
    try { parsed = parseFrontmatter(readFileSync(join(dir, f), 'utf8'), where); } catch (e) { errors.push(e.message); continue; }
    const { data: d } = parsed;
    let { body } = parsed;
    const slug = basename(f, '.md');
    const bad = (msg) => errors.push(`${where}: ${msg}`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) bad('the file name must be lowercase words and hyphens (it becomes the URL)');
    if (!d.title) bad('missing "title"');
    if (!d.shortDescription) bad('missing "shortDescription"');
    if (!oneOf(d.status, STATUSES)) bad(`status "${d.status || ''}" should be one of: ${STATUSES.join(', ')}`);
    if (!oneOf(d.projectType, TYPES)) bad(`projectType "${d.projectType || ''}" should be one of: ${TYPES.join(', ')}`);
    if (!oneOf(d.contentStatus, CONTENT)) bad(`contentStatus "${d.contentStatus || ''}" should be one of: ${CONTENT.join(', ')}`);
    for (const c of list(d.categories)) if (!oneOf(c, CATEGORIES)) bad(`category "${c}" should be one of: ${CATEGORIES.join(', ')}`);
    if (d.coverImage && !d.coverAlt) bad('coverImage needs a coverAlt describing the picture');
    const links = list(d.externalLinks).map((l) => {
      const [label, url] = l.split(/\s+\|\s+/);
      if (!/^https:\/\//.test(url || '')) bad(`externalLinks entry "${l}" should look like "Label | https://..."`);
      return { label, url };
    });
    note(where, d.todo);

    if (d.contentStatus === 'draft' && !includeDrafts) continue;
    // Only finished entries get a page of their own on the live site.
    const page = d.page !== false && (d.contentStatus === 'ready' || includeDrafts);
    if (list(d.gallery).length) {
      const shots = list(d.gallery).map((g) => { const [src, alt = '', caption = ''] = g.split(/\s+\|\s+/); return `![${alt}](${src} "${caption}")`; });
      body += `\n\n::: gallery\n${shots.join('\n')}\n:::\n`;
    }
    if (d.videoUrl) body += `\n\n::: video\n${d.videoUrl}\n:::\n`;
    const rendered = page ? markdown(body, slug, where, '../../') : { html: '', headings: [] };
    projects.push({
      slug, page, links,
      title: String(d.title), shortDescription: String(d.shortDescription), summary: d.summary || '', access: d.access || '', tags: list(d.tags), problem: d.problem || '', solution: d.solution || '',
      role: d.role || '', client: d.clientOrOrganization || '', status: d.status, statusNote: d.statusNote || '', type: d.projectType,
      categories: list(d.categories), technologies: list(d.technologies), startDate: d.startDate || '', endDate: d.endDate || '',
      featured: d.featured === true, order: Number(d.order) || 99,
      cover: d.coverImage ? image(String(d.coverImage), slug, where) : null, coverAlt: d.coverAlt || '', coverCaption: d.coverCaption || '', coverPosition: d.coverPosition || '',
      unpublished: d.contentStatus === 'draft' || (d.contentStatus !== 'ready' && page),
      html: rendered.html, headings: rendered.headings,
    });
  }
  // Featured first, then by "order", then by name.
  projects.sort((x, y) => y.featured - x.featured || x.order - y.order || x.title.localeCompare(y.title));

  const json = (name) => {
    const where = `content/pages/${name}.json`;
    try {
      const data = JSON.parse(readFileSync(join(root, where), 'utf8'));
      note(where, data.todo);
      return data;
    } catch (e) { errors.push(`${where}: ${e.message}`); return {}; }
  };
  const md = (name) => {
    const where = `content/pages/${name}.md`;
    const { data, body } = parseFrontmatter(readFileSync(join(root, where), 'utf8'), where);
    note(where, data.todo);
    return { ...data, html: markdown(body, name, where, '../').html };
  };
  const home = json('home');
  if (home.heroImage) home.hero = image(home.heroImage, '', 'content/pages/home.json');
  if (home.portrait) home.portraitImg = image(home.portrait, '', 'content/pages/home.json');
  if (home.outside) {
    const where = 'content/pages/home.json';
    const { video, photos } = home.outside;
    if (video && !existsSync(join(root, video.src))) errors.push(`${where}: video not found: ${video.src}`);
    home.outside = { ...home.outside, video: video && { ...video, posterImg: image(video.poster, '', where) }, photos: (photos || []).map((p) => ({ ...p, img: image(p.src, '', where) })) };
  }
  // The homepage's "Current Projects" boxes. Without the file, the section is left out.
  if (existsSync(join(root, 'content/pages/clients.json'))) {
    const where = 'content/pages/clients.json';
    const data = json('clients');
    const img = (src) => image(src, '', where);
    home.current = { ...data, clients: (data.clients || []).map((c) => ({
      ...c, logoImg: c.logo && img(c.logo), img: c.image && img(c.image),
      spotlight: (c.spotlight || []).map((s) => ({ ...s, img: img(s.image.src) })),
      siteImg: c.business?.websiteImage && img(c.business.websiteImage.src),
    })) };
  }
  // A project with an entry there gets the client layout on its own page too.
  for (const p of projects) p.clientBox = home.current?.clients.find((c) => c.slug === p.slug);
  const resume = json('resume');
  if (resume.pdf && !existsSync(join(root, resume.pdf))) errors.push(`content/pages/resume.json: pdf not found: ${resume.pdf}`);
  const about = md('about');
  const now = md('now');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(now.lastUpdated || '')) errors.push('content/pages/now.md: "lastUpdated" must look like 2026-12-28');

  return { projects, home, resume, about, now, todos, warnings: [...new Set(warnings)], errors };
}

export function buildPortfolio(site, p) {
  const files = new Map();
  files.set('index.html', tpl.homePage(site, p));
  files.set('work/index.html', tpl.workPage(site, p));
  const pages = p.projects.filter((x) => x.page);
  pages.forEach((x, i) => files.set(`work/${x.slug}/index.html`, tpl.projectPage(site, x, pages.length > 1 ? pages[(i + 1) % pages.length] : null)));
  files.set('about/index.html', tpl.aboutPage(site, p));
  files.set('now/index.html', tpl.nowPage(site, p));
  files.set('resume/index.html', tpl.resumePage(site, p));
  files.set('contact/index.html', tpl.contactPage(site, p));
  return files;
}
