// HTML for the portfolio pages. Styles are in css/style.css.
import { escAttr as a, escText, slugify, plainText } from '../writing/markdown.mjs';
import { layout, picture, imgUrl } from './layout.mjs';

export { imgUrl };
// Escape, and turn straight quotes and apostrophes into typographic ones.
const t = (s) => escText(plainText(String(s)));

const STATUS_LABEL = { active: 'Active', pilot: 'Pilot', completed: 'Completed', experiment: 'Experiment', archived: 'Archived' };
const arrow = '<span class="arrow" aria-hidden="true">&rarr;</span>';

// Status is always written out; the marker's shape is a second cue, not the only one.
const status = (p) => `<p class="status status--${p.status}">${STATUS_LABEL[p.status]}${p.statusNote ? `<span class="status-note">${t(p.statusNote)}</span>` : ''}</p>`;
const tags = (p) => (p.categories.length ? `<ul class="tags" aria-label="Categories">${p.categories.map((c) => `<li>${t(c)}</li>`).join('')}</ul>` : '');
const flag = (p) => (p.unpublished ? '<p class="draft-flag">Preview only</p>' : '');
const filterKeys = (p) => [...p.categories.map(slugify), ...(p.type === 'experiment' ? ['experiments'] : [])].join(' ');

// The trajectory drawn over the hero photo, in the photo's own pixel coordinates.
const ARC = `<svg class="arc" viewBox="0 0 1179 1474" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M430 1205Q804.5 38 1179 904" pathLength="1"/>
        <path class="arc-axis" d="M860 535V1000"/>
        <circle cx="860" cy="535" r="11"/>
        <text x="850" y="392" text-anchor="middle">y = ax² + bx + c</text>
      </svg>`;

function media(p, root, sizes, eager = false) {
  if (!p.cover) return '';
  return `<div class="shot${p.coverFill ? ' shot--fill' : ''}" style="--tone:${a(p.tone)}">${picture(p.cover, root, p.coverAlt, { sizes, eager, position: p.coverPosition })}</div>`;
}

function projectTile(p, root, { cls = '', sizes = '(max-width: 760px) 100vw, 50vw', level = 3 } = {}) {
  const href = p.page ? `${root}work/${p.slug}/` : p.links[0]?.url;
  const title = href ? `<a href="${a(href)}">${t(p.title)}</a>` : t(p.title);
  return `<article class="tile${p.cover ? '' : ' tile--text'}${cls ? ` ${cls}` : ''}" data-cats="${a(filterKeys(p))}">
      ${media(p, root, sizes)}
      <div class="tile-body">
        ${flag(p)}${status(p)}
        <h${level} class="tile-title">${title}</h${level}>
        <p class="tile-desc">${t(p.shortDescription)}</p>
        ${tags(p)}
      </div>
    </article>`;
}

const contactBand = (site, home, root) => `<section class="contact-band" aria-labelledby="contact-title">
  <div class="wrap">
    <h2 id="contact-title">${t(home.contactTitle)}</h2>
    <div>
      <p>${t(home.contactText)}</p>
      <p class="actions"><a class="btn" href="mailto:${a(site.contact.email)}">Email me</a> <a class="link" href="${root}contact/">Other ways to reach me</a></p>
    </div>
  </div>
</section>`;

const pageHead = (title, intro, extra = '') => `<div class="page-head">
  <div class="wrap">
    <h1>${t(title)}</h1>
    ${intro ? `<p class="lead">${t(intro)}</p>` : ''}${extra}
  </div>
</div>`;

// ---------- home ----------
export function homePage(site, { projects, home }) {
  const featured = projects.filter((p) => p.featured).slice(0, 6);
  const focus = projects.filter((p) => p.currentFocus).slice(0, 4);
  const content = `
<section class="hero">
  <div class="hero-text">
    <p class="descriptor">${t(home.descriptor)}</p>
    <h1>${t(home.headline)}</h1>
    <p class="lead">${t(home.intro)}</p>
    <p class="actions"><a class="btn" href="work/">Explore the work</a> <a class="link" href="about/">About me</a></p>
  </div>
  <div class="hero-photo">
    ${picture(home.hero, '', home.heroAlt, { eager: true, sizes: '(max-width: 860px) 100vw, 46vw' })}
    ${ARC}
  </div>
</section>

<section class="band" aria-labelledby="work-title">
  <div class="wrap">
    <div class="band-head"><h2 id="work-title">Selected work</h2><a class="link" href="work/">All projects</a></div>
    <div class="mosaic">
    ${featured.map((p, i) => projectTile(p, '', { sizes: i === 0 ? '(max-width: 760px) 100vw, 66vw' : undefined })).join('\n    ')}
    </div>
  </div>
</section>

<section class="band band--dark" aria-labelledby="now-title">
  <div class="wrap">
    <div class="band-head"><h2 id="now-title">What I&rsquo;m working on now</h2><a class="link" href="now/">The full now page</a></div>
    <ul class="focus">
      ${focus.map((p) => `<li>
        <h3>${p.page ? `<a href="work/${p.slug}/">${t(p.title)}</a>` : t(p.title)}</h3>
        <p>${t(p.currentFocus)}</p>
        <p class="focus-label">${p.status === 'completed' ? 'Continuing through a pilot' : 'In progress'}</p>
      </li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="band" aria-labelledby="thread-title">
  <div class="wrap thread">
    <figure>${picture(home.portraitImg, '', home.portraitAlt)}</figure>
    <div>
      <h2 class="statement" id="thread-title">${t(home.throughline)}</h2>
      <p class="lead">${t(home.throughlineMore)}</p>
      <dl class="facts">
        ${home.facts.map((f) => `<div><dt>${t(f.label)}</dt><dd>${t(f.text)}</dd></div>`).join('\n        ')}
      </dl>
      <p><a class="link" href="about/">The longer story</a></p>
    </div>
  </div>
</section>

${contactBand(site, home, '')}`;
  const url = `${site.siteUrl}/`;
  return layout(site, {
    root: '', path: '', title: `${site.author} — Software engineer, educator, and builder`,
    description: 'Will Malfeld builds software and learning experiences where technology, education and action sports meet. See projects, case studies and background.',
    active: 'home:page', content, source: 'content/projects/ and content/pages/home.json',
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'WebSite', name: site.author, url },
      { '@context': 'https://schema.org', '@type': 'Person', name: site.author, url, jobTitle: 'Software engineer and educator', sameAs: [site.contact.linkedin, site.contact.github].filter(Boolean) },
    ],
  });
}

// ---------- work ----------
export function workPage(site, { projects, home }) {
  const root = '../';
  const main = projects.filter((p) => p.featured);
  const small = projects.filter((p) => !p.featured);
  const labels = ['Software', 'Education', 'AI & Automation', 'Action Sports'].filter((c) => projects.some((p) => p.categories.includes(c)));
  const filters = [['', 'All'], ...labels.map((l) => [slugify(l), l]), ...(projects.some((p) => p.type === 'experiment') ? [['experiments', 'Experiments']] : [])];
  const content = `${pageHead('Work', 'A collection of products, client projects, educational tools, and experiments. Some are ongoing, some are finished, and some started with a question I wanted to explore.')}
<div class="band" data-projects>
  <div class="wrap">
    <div class="filters" role="group" aria-label="Filter projects" data-filters hidden>
      ${filters.map(([k, l]) => `<button type="button" class="chip" data-filter="${k}" aria-pressed="${!k}">${t(l)}</button>`).join('\n      ')}
    </div>
    <p class="visually-hidden" role="status" data-filter-status></p>
    <section aria-labelledby="main-title">
      <h2 class="visually-hidden" id="main-title">Main projects</h2>
      <div class="grid-2">
    ${main.map((p) => projectTile(p, root)).join('\n    ')}
      </div>
    </section>
    <section class="small-builds" aria-labelledby="small-title">
      <div class="band-head"><h2 id="small-title">Smaller builds</h2></div>
      <ul>
        ${small.map((p) => `<li data-cats="${a(filterKeys(p))}">
          <div class="small-thumb" style="--tone:${a(p.tone)}">${p.cover ? picture(p.cover, root, '', { sizes: '180px' }) : ''}</div>
          <div><h3>${t(p.title)}</h3><p>${t(p.shortDescription)}</p>${p.links.map((l) => `<p><a class="link" href="${a(l.url)}">${t(l.label)}</a></p>`).join('')}</div>
          <div>${flag(p)}${status(p)}</div>
        </li>`).join('\n        ')}
      </ul>
    </section>
  </div>
</div>
${contactBand(site, home, root)}`;
  return layout(site, {
    root, path: 'work/', title: `Work — ${site.author}`, active: 'work:page', content, source: 'content/projects/',
    description: 'Products, client projects, educational tools and experiments by Will Malfeld, including Mathlete MTB and a training platform for University Bicycles.',
  });
}

export function projectPage(site, p, next) {
  const root = '../../';
  const dates = [p.startDate, p.endDate].filter(Boolean).join(' – ');
  const rows = [['Role', p.role], ['Organization', p.client], ['Dates', dates], ['Built with', p.technologies.join(', ')]].filter(([, v]) => v);
  const showCover = p.cover && !p.html.includes(imgUrl(p.cover, root));
  const long = p.headings.length >= 4;
  const content = `<article>
<div class="page-head case-head">
  <div class="wrap">
    <p class="crumb"><a href="../">Work</a></p>
    ${flag(p)}<h1>${t(p.title)}</h1>
    <p class="lead">${t(p.shortDescription)}</p>
    ${status(p)}
    <dl class="case-meta">
      ${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${t(v)}</dd></div>`).join('\n      ')}
    </dl>
    ${p.links.length ? `<p class="actions">${p.links.map((l) => `<a class="btn" href="${a(l.url)}">${t(l.label)}</a>`).join(' ')}</p>` : ''}
  </div>
</div>
${showCover ? `<div class="case-cover" style="--tone:${a(p.tone)}"><div class="wrap">${picture(p.cover, root, p.coverAlt, { eager: true, sizes: '(max-width: 1240px) 100vw, 1100px' })}</div></div>` : ''}
<div class="wrap case${long ? ' case--long' : ''}">
  ${long ? `<nav class="toc" aria-label="On this page"><ul>${p.headings.map((h) => `<li><a href="#${h.id}">${t(h.text)}</a></li>`).join('')}</ul></nav>` : ''}
  <div class="copy" data-gallery>
    ${p.problem && p.solution ? `<dl class="brief"><div><dt>Problem</dt><dd>${t(p.problem)}</dd></div><div><dt>Approach</dt><dd>${t(p.solution)}</dd></div></dl>` : ''}
${p.html}
  </div>
</div>
</article>
${next ? `<nav class="next" aria-label="Next project"><a href="../${next.slug}/"><span class="wrap"><span class="next-label">Next project</span><span class="next-title">${t(next.title)} ${arrow}</span></span></a></nav>` : ''}`;
  const url = `${site.siteUrl}/work/${p.slug}/`;
  return layout(site, {
    root, path: `work/${p.slug}/`, title: `${p.title} — ${site.author}`, ogTitle: p.title, description: p.shortDescription, ogType: 'article',
    image: p.cover, imageAlt: p.coverAlt, active: 'work', content, noindex: p.unpublished, source: `content/projects/${p.slug}.md`,
    jsonLd: { '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.title, description: p.shortDescription, url, author: { '@type': 'Person', name: site.author, url: `${site.siteUrl}/` } },
  });
}

// ---------- about, now, résumé, contact ----------
export function aboutPage(site, { about, home }) {
  const root = '../';
  const content = `${pageHead(about.title, about.intro)}
<div class="wrap case case--about">
  <figure class="about-photo">${picture(home.portraitImg, root, home.portraitAlt, { eager: true })}</figure>
  <div class="copy" data-gallery>
${about.html}
  </div>
</div>
<figure class="full-photo">${picture(home.hero, root, home.heroAlt)}</figure>
${contactBand(site, home, root)}`;
  return layout(site, {
    root, path: 'about/', title: `About — ${site.author}`, active: 'about:page', content, source: 'content/pages/about.md',
    description: 'How Will Malfeld got from BMX to computer science to teaching math and physics to student-athletes, and why he started Mathlete MTB.',
  });
}

export function nowPage(site, { now, home }) {
  const root = '../';
  const [y, m, d] = now.lastUpdated.split('-').map(Number);
  const when = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  // Each "## Heading" and what follows it becomes one row.
  const rows = now.html.split(/(?=<h2 )/).filter((s) => s.trim()).map((s) => `<section class="now-row">${s.trim()}</section>`).join('\n  ');
  const content = `${pageHead('Now', now.intro, `\n    <p class="updated">Last updated <time datetime="${now.lastUpdated}">${when}</time></p>`)}
<div class="band"><div class="wrap">
  ${rows}
</div></div>
${contactBand(site, home, root)}`;
  return layout(site, {
    root, path: 'now/', title: `Now — ${site.author}`, active: 'now:page', content, source: 'content/pages/now.md',
    description: 'What Will Malfeld is building, exploring and doing outside right now.',
  });
}

export function resumePage(site, { resume, home }) {
  const root = '../';
  const entry = (e) => `<li>
          <p class="when">${t(e.dates || 'Now')}</p>
          <div><h3>${t(e.role)}</h3><p class="org">${e.link ? `<a href="${root}${a(e.link)}">${t(e.org)}</a>` : t(e.org)}</p>${e.note ? `<p>${t(e.note)}</p>` : ''}</div>
        </li>`;
  const block = (id, title, items) => `<section class="res" aria-labelledby="${id}"><h2 id="${id}">${title}</h2><ol>
        ${items.map(entry).join('\n        ')}
      </ol></section>`;
  const content = `${pageHead('Résumé', resume.summary, `
    <p class="actions">${resume.pdf ? `<a class="btn" href="${root}${a(resume.pdf)}">Download PDF</a> ` : ''}<a class="link" href="${a(site.contact.linkedin)}">LinkedIn</a>${site.contact.github ? ` <a class="link" href="${a(site.contact.github)}">GitHub</a>` : ''}</p>`)}
<div class="band"><div class="wrap">
  ${block('res-now', 'Current work', resume.current)}
  ${block('res-exp', 'Experience', resume.experience)}
  ${block('res-edu', 'Education', resume.education)}
  <section class="res" aria-labelledby="res-skills"><h2 id="res-skills">Skills</h2><dl class="skills">
    ${resume.skills.map((s) => `<div><dt>${t(s.name)}</dt><dd>${s.items.map(t).join(', ')}</dd></div>`).join('\n    ')}
  </dl></section>
</div></div>
${contactBand(site, home, root)}`;
  return layout(site, {
    root, path: 'resume/', title: `Résumé — ${site.author}`, active: 'resume:page', content, source: 'content/pages/resume.json',
    description: 'Experience, education and skills: software engineering, math and physics teaching, and current projects.',
  });
}

export function contactPage(site) {
  const root = '../';
  const c = site.contact;
  const rows = [
    ['LinkedIn', c.linkedin, 'Work history and messages'],
    c.github && ['GitHub', c.github, 'Code and side projects'],
    ['willbuilds.ai', 'https://willbuilds.ai/', 'My software work for businesses'],
    ['Mathlete MTB', 'https://www.mathletemtb.com/', 'Math and physics coaching'],
  ].filter(Boolean);
  const content = `<div class="page-head contact-page">
  <div class="wrap">
    <h1>Have an interesting problem, product, or idea?</h1>
    <p class="lead">Get in touch. Email is the best way to reach me.</p>
    <p><a class="email" href="mailto:${a(c.email)}">${t(c.email)}</a></p>
    <ul class="elsewhere">
      ${rows.map(([label, url, text]) => `<li><a href="${a(url)}">${t(label)}</a><span>${t(text)}</span></li>`).join('\n      ')}
    </ul>
  </div>
</div>`;
  return layout(site, {
    root, path: 'contact/', title: `Contact — ${site.author}`, active: 'contact:page', content, source: 'content/writing/config.json',
    description: 'Get in touch with Will Malfeld about software, education or action-sports projects.',
  });
}
