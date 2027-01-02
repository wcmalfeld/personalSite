// HTML for the portfolio pages. Styles are in css/style.css.
import { curve, flight, landingZone, stats, verdict, working } from '../../js/jump.js';
import { escAttr as a, escText, slugify, plainText } from '../writing/markdown.mjs';
import { layout, picture, imgUrl } from './layout.mjs';

export { imgUrl };
// Escape, and turn straight quotes and apostrophes into typographic ones.
const t = (s) => escText(plainText(String(s)));

// Project cards, rows and case-study headers follow the look of willbuilds.ai.
const arrow = '<span aria-hidden="true">&rarr;</span>';
const status = (p, label = '') => `<span class="status status--${p.status}">${label}${p.status}${p.statusNote ? `, ${t(p.statusNote.charAt(0).toLowerCase() + p.statusNote.slice(1))}` : ''}</span>`;
const flag = (p) => (p.unpublished ? '<p class="draft-flag">Preview only</p>' : '');
const filterKeys = (p) => [...p.categories.map(slugify), ...(p.type === 'experiment' ? ['experiments'] : [])].join(' ');

// The playable jump: a curve over the hero photo, in the photo's own pixels, and its controls.
const jumpArc = (jump) => `<svg class="arc" viewBox="0 0 1179 1474" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path class="arc-zone" d="${landingZone(jump)}"/>
      <path class="arc-path" d="${curve(jump, flight(jump, jump.mph))}" pathLength="1"/>
      <circle class="arc-dot" r="13"/>
    </svg>`;

function jumpControls(jump) {
  const f = flight(jump, jump.mph);
  const w = working(jump, f);
  const row = (label, key) => `<div><dt>${label}</dt><dd data-work="${key}">${t(w[key])}</dd></div>`;
  return `<div class="jump" data-jump="${a(JSON.stringify(jump))}" hidden>
      <div class="jump-row">
        <label for="jump-speed">Would you clear it?</label>
        <input id="jump-speed" type="range" min="14" max="26" step="1" value="${jump.mph}">
        <span class="jump-mph" data-mph>${jump.mph} mph</span>
      </div>
      <p class="jump-result"><strong data-verdict>${verdict(jump, f)}</strong> <span data-stats>${stats(f)}</span></p>
      <details>
        <summary>show the math</summary>
        <dl>
          ${row('Speed', 'speed')}
          ${row('Lip to lip', 'distance')}
          ${row('Air time', 'airtime')}
          ${row('Height', 'height')}
        </dl>
        <p>A ${jump.gap}-foot gap and a ${jump.lip}&deg; lip, with ${jump.zone} feet of good landing. It ignores air drag, and puts the lip and the top of the landing at the same height. The camera is looking along the jump, so the curve looks steeper than it is.</p>
      </details>
      ${jump.measured ? '' : '<p class="jump-note">Example numbers. The real jump hasn&rsquo;t been measured yet.</p>'}
    </div>`;
}

const projectHref = (p, root) => (p.page ? `${root}work/${p.slug}/` : p.links[0]?.url);

function projectCard(p, root) {
  return `<li class="card" data-cats="${a(filterKeys(p))}">
        ${p.cover ? `<div class="card-thumb">${picture(p.cover, root, '', { sizes: '(max-width: 760px) 100vw, 600px', position: p.coverPosition })}</div>` : ''}
        <div class="card-body">
          ${flag(p)}${p.type === 'client' ? `<p class="card-path">built for ${t(p.client)}</p>` : `<p class="card-path">${t(p.type)}</p>`}
          <h3><a class="proj-title" href="${a(projectHref(p, root))}">${t(p.title)}</a></h3>
          <p>${t(p.summary || p.shortDescription)}</p>
          <p class="card-meta">${status(p, 'status: ')}<span class="more" aria-hidden="true">${p.page ? 'read the case study' : 'open'} &rarr;</span></p>
        </div>
      </li>`;
}

function projectRow(p, root) {
  const href = projectHref(p, root);
  const name = `<span class="glyph" aria-hidden="true">&gt;</span>${t(p.title)}`;
  return `<li class="proj${p.cover ? ' proj--thumb' : ''}${href ? ' proj--link' : ''}" data-cats="${a(filterKeys(p))}">
        <div>
          ${flag(p)}<div class="proj-line"><h3>${href ? `<a class="proj-title" href="${a(href)}">${name}</a>` : name}</h3>${status(p)}</div>
          <p class="proj-summary">${t(p.summary || p.shortDescription)}${!p.page && href ? ` <span class="more">on ${new URL(href).hostname} &#8599;</span>` : ''}</p>
        </div>
        ${p.cover ? `<div class="proj-thumb">${picture(p.cover, root, '', { sizes: '(max-width: 600px) 100vw, 200px' })}</div>` : ''}
      </li>`;
}

// The first two featured projects get cards; everything after them is a row.
const FLAGSHIPS = 2;
const projectGroup = (featured, root) => `<ul class="card-grid" data-group>
      ${featured.slice(0, FLAGSHIPS).map((p) => projectCard(p, root)).join('\n      ')}
    </ul>
    ${featured.length > FLAGSHIPS ? `<ul class="proj-list" data-group>
      ${featured.slice(FLAGSHIPS).map((p) => projectRow(p, root)).join('\n      ')}
    </ul>` : ''}`;

const contactBand = (site, home) => `<section class="contact-band" aria-labelledby="contact-title">
  <div class="wrap"><div>
    <h2 id="contact-title">${t(home.contactTitle)}</h2>
    <p>${t(home.contactText)} <a class="link" href="mailto:${a(site.contact.email)}">${t(site.contact.email)}</a></p>
  </div></div>
</section>`;

const pageHead = (title, intro, extra = '') => `<div class="page-head">
  <div class="wrap">
    <h1>${t(title)}</h1>
    ${intro ? `<p class="lead">${t(intro)}</p>` : ''}${extra}
  </div>
</div>`;

// A silent clip and a few photos in one row. js/site.js plays the clip while it's on screen.
const outsideBand = ({ title, video, photos }) => `<section class="band" aria-labelledby="outside-title">
  <div class="wrap">
    <h2 class="outside-title" id="outside-title">${t(title)}</h2>
    <div class="outside">
      ${video ? `<div class="outside-clip" data-clip><video src="${a(video.src)}" poster="${a(video.posterImg.path || video.poster)}" width="${video.posterImg.width}" height="${video.posterImg.height}" aria-label="${a(video.alt)}" preload="none" muted loop playsinline controls></video></div>` : ''}
      ${photos.map((p) => picture(p.img, '', p.alt)).join('\n      ')}
    </div>
  </div>
</section>`;

// Pieces shared by the homepage client boxes and the client case studies.
const statsHtml = (stats) => (stats?.length ? `<dl class="stats">
            ${stats.map((s) => `<div><dt>${t(s.label)}</dt><dd>${escText(s.value)}</dd></div>`).join('\n            ')}
          </dl>` : '');
const logoHtml = (c, root) => (c.logoImg ? `<img class="biz-logo" src="${a(imgUrl(c.logoImg, root))}" alt="${a(c.name)}" width="${c.logoImg.width}" height="${c.logoImg.height}"${c.logoHeight ? ` style="max-height:${Number(c.logoHeight)}px"` : ''}>` : t(c.name));
const businessHtml = (c, root, top) => `<div class="${c.siteImg ? 'split' : 'split split--text'}">
            <div class="split-text">
              ${top}
              <p class="panel-desc">${t(c.business.about)}</p>
              ${c.business.website ? `<p class="biz-link"><a href="${a(c.business.website)}">visit ${t(new URL(c.business.website).hostname.replace(/^www\./, ''))} ${arrow}</a></p>` : ''}
            </div>
            ${c.siteImg ? `<div class="split-shot split-shot--site">${picture(c.siteImg, root, c.business.websiteImage.alt, { sizes: '(max-width: 640px) 100vw, 580px' })}</div>` : ''}
          </div>`;

// Current client projects, in the same boxes as the willbuilds.ai homepage: each scrolls sideways
// through its panels. js/site.js runs the tabs and arrows; without it the box still scrolls.
function clientBox(c) {
  const shot = (img, alt, attrs = '') => `<a class="split-shot" href="${a(c.caseStudy)}"${attrs}>${picture(img, '', alt, { sizes: '(max-width: 640px) 100vw, 580px' })}</a>`;
  const panels = [
    ['the project', `<div class="split">
            <div class="split-text">
              <h4 class="panel-title"><a href="${a(c.caseStudy)}">${t(c.title)}</a></h4>
              <p class="panel-desc">${t(c.description)}</p>
              <div class="panel-foot">
                <a class="btn btn--primary" href="${a(c.caseStudy)}">read the case study ${arrow}</a>
                ${status(c, 'status: ')}
              </div>
            </div>
            ${c.img ? shot(c.img, '', ' tabindex="-1" aria-hidden="true"') : ''}
          </div>`],
    ...c.spotlight.map((s) => [s.tab, `<div class="split">
            <div class="split-text">
              <h4 class="panel-title">${t(s.title)}</h4>
              <p class="panel-desc">${t(s.text)}</p>
            </div>
            ${shot(s.img, s.image.alt)}
          </div>`]),
    (c.highlights?.length || c.stats?.length) && ['what it does', `${c.highlights?.length ? `<dl class="points">
            ${c.highlights.map((h) => `<div><dt>${t(h.label)}</dt><dd>${t(h.text)}</dd></div>`).join('\n            ')}
          </dl>` : ''}
          ${statsHtml(c.stats)}`],
    c.business && ['the business', businessHtml(c, '', `<h4 class="panel-title">${t(c.name)}</h4>`)],
  ].filter(Boolean);
  const name = a(c.name);
  return `<section class="client" aria-labelledby="${a(c.slug)}-name" data-slider>
      <div class="client-head">
        <h3 class="client-name" id="${a(c.slug)}-name">${logoHtml(c, '')}</h3>
        <div class="slider-nav" data-slider-nav hidden>
          <div class="slider-tabs" role="group" aria-label="${name}: choose what to see">
            ${panels.map(([label], i) => `<button class="chip" type="button" data-slide-to="${i}" aria-pressed="${i === 0}">${t(label)}</button>`).join('\n            ')}
          </div>
          <div class="slider-arrows">
            <button class="btn" type="button" data-step="-1" aria-label="${name}: previous">&larr;</button>
            <button class="btn" type="button" data-step="1" aria-label="${name}: next">&rarr;</button>
          </div>
        </div>
      </div>
      <ul class="panels" tabindex="0" role="group" aria-label="${name}, scrolls left and right" data-track>
        ${panels.map(([, html]) => `<li class="panel">
          ${html}
        </li>`).join('\n        ')}
      </ul>
    </section>`;
}

const currentBand = ({ command, title, clients }) => `<section class="band clients" aria-labelledby="current-title">
  <div class="wrap">
    <p class="sect-cmd" aria-hidden="true">${escText(command)}</p>
    <h2 class="group-title" id="current-title">${t(title)}</h2>
    ${clients.map(clientBox).join('\n    ')}
  </div>
</section>

`;

// ---------- home ----------
export function homePage(site, { projects, home }) {
  const featured = projects.filter((p) => p.featured).slice(0, 6);
  const content = `
<section class="wrap hero">
  <div class="hero-text">
    <h1>${t(home.headline)}</h1>
    <p class="lead">${t(home.intro)}</p>
    <p class="actions"><a class="link" href="work/">Work</a> <a class="link" href="about/">About</a></p>
  </div>
  <div class="hero-photo">
    ${picture(home.hero, '', home.heroAlt, { eager: true, sizes: '(max-width: 860px) 100vw, 46vw' })}
    ${home.jump ? jumpArc(home.jump) : ''}
  </div>
  ${home.jump ? jumpControls(home.jump) : ''}
</section>

${home.current?.clients.length ? currentBand(home.current) : ''}<section class="band" aria-labelledby="work-title">
  <div class="wrap">
    <p class="sect-cmd" aria-hidden="true">$ ls ./work</p>
    <h2 class="group-title" id="work-title">Work</h2>
    ${projectGroup(featured, '')}
    <p class="all-projects"><a class="green-link" href="work/">all projects (${projects.length}) ${arrow}</a></p>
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
      <p><a class="link" href="about/">More about me</a></p>
    </div>
  </div>
</section>

${home.outside ? outsideBand(home.outside) : ''}

${contactBand(site, home)}`;
  const url = `${site.siteUrl}/`;
  return layout(site, {
    root: '', path: '', title: `${site.author} — Software engineer, educator, and builder`,
    description: 'Will Malfeld builds software and learning experiences where technology, education and action sports meet. See projects, case studies and background.',
    active: 'home:page', content, scripts: home.jump ? ['js/jump.js'] : [], source: 'content/projects/, content/pages/home.json and content/pages/clients.json',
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
  const content = `${pageHead('Work', 'Some of this is ongoing, some is finished, and some started as a question.')}
<div class="band work-index" data-projects>
  <div class="wrap">
    <div class="filters" role="group" aria-label="Filter projects" data-filters hidden>
      ${filters.map(([k, l]) => `<button type="button" class="chip" data-filter="${k}" aria-pressed="${!k}">${t(l)}</button>`).join('\n      ')}
    </div>
    <p class="visually-hidden" role="status" data-filter-status></p>
    <section aria-labelledby="main-title">
      <h2 class="group-title" id="main-title"><span class="hash" aria-hidden="true"># </span>Case studies</h2>
      ${projectGroup(main, root)}
    </section>
    ${small.length ? `<section aria-labelledby="small-title">
      <h2 class="group-title" id="small-title"><span class="hash" aria-hidden="true"># </span>Smaller builds</h2>
      <ul class="proj-list">
        ${small.map((p) => projectRow(p, root)).join('\n        ')}
      </ul>
    </section>` : ''}
  </div>
</div>
${contactBand(site, home)}`;
  return layout(site, {
    root, path: 'work/', title: `Work — ${site.author}`, active: 'work:page', content, source: 'content/projects/',
    description: 'Products, client projects, educational tools and experiments by Will Malfeld, including a training platform for University Bicycles and a math program for World Class Academy.',
  });
}

// A client case study opens like the ones on willbuilds.ai: screenshot, numbers, then the business.
const clientIntro = (p, root) => `${p.cover ? `<figure class="fig fig--wide">${picture(p.cover, root, p.coverAlt, { eager: true, sizes: '(max-width: 940px) 100vw, 880px' })}${p.coverCaption ? `<figcaption>${t(p.coverCaption)}</figcaption>` : ''}</figure>` : ''}
    ${statsHtml(p.clientBox.stats)}
    ${p.clientBox.business ? `<h2 id="about-the-business">about ${t(p.clientBox.name)}</h2>
    ${businessHtml(p.clientBox, root, logoHtml(p.clientBox, root))}` : ''}`;

export function projectPage(site, p, next) {
  const root = '../../';
  const dates = [p.startDate, p.endDate].filter(Boolean).join(' – ');
  const rows = [['Status', status(p)], ['Role', t(p.role)], ['Built for', p.client && p.client !== p.title ? t(p.client) : ''], ['Access', t(p.access)], ['Dates', t(dates)], ['Built with', t(p.technologies.join(', '))]].filter(([, v]) => v);
  const box = p.clientBox;
  const showCover = !box && p.cover && !p.html.includes(imgUrl(p.cover, root));
  const long = !box && p.headings.length >= 4;
  const content = `<article class="project">
<div class="page-head case-head">
  <div class="wrap">
    <p class="crumb"><a href="../">work</a> / ${p.slug}</p>
    ${flag(p)}<h1>${t(p.title)}</h1>
    <p class="lead">${t(p.shortDescription)}</p>
    <dl class="case-meta">
      ${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('\n      ')}
    </dl>
    ${p.links.length ? `<p class="actions">${p.links.map((l) => `<a class="box-link" href="${a(l.url)}">${t(l.label)} ${arrow}</a>`).join(' ')}</p>` : ''}
  </div>
</div>
${showCover ? `<div class="wrap case-cover">${picture(p.cover, root, p.coverAlt, { eager: true, sizes: '(max-width: 1240px) 100vw, 1240px' })}</div>` : ''}
<div class="wrap case${long ? ' case--long' : ''}${box ? ' case--client' : ''}">
  ${long ? `<nav class="toc" aria-label="On this page"><ul>${p.headings.map((h) => `<li><a href="#${h.id}">${t(h.text)}</a></li>`).join('')}</ul></nav>` : ''}
  <div class="copy" data-gallery>
    ${p.problem && p.solution ? `<dl class="brief"><div><dt>Problem</dt><dd>${t(p.problem)}</dd></div><div><dt>Approach</dt><dd>${t(p.solution)}</dd></div></dl>` : ''}
    ${box ? clientIntro(p, root) : ''}
${p.html}
    ${box && p.tags.length ? `<h2 id="tags">tags</h2>\n    <ul class="tags">${p.tags.map((x) => `<li>${t(x)}</li>`).join('')}</ul>` : ''}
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
${contactBand(site, home)}`;
  return layout(site, {
    root, path: 'about/', title: `About — ${site.author}`, active: 'about:page', content, source: 'content/pages/about.md',
    description: 'How Will Malfeld got from BMX to computer science to teaching math and physics to student-athletes, and why he built a math program for World Class Academy.',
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
${contactBand(site, home)}`;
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
    <p class="actions">${resume.pdf ? `<a class="link" href="${root}${a(resume.pdf)}">Download PDF</a> ` : ''}<a class="link" href="${a(site.contact.linkedin)}">LinkedIn</a>${site.contact.github ? ` <a class="link" href="${a(site.contact.github)}">GitHub</a>` : ''}</p>`)}
<div class="band"><div class="wrap">
  ${block('res-now', 'Current work', resume.current)}
  ${block('res-exp', 'Experience', resume.experience)}
  ${block('res-edu', 'Education', resume.education)}
  <section class="res" aria-labelledby="res-skills"><h2 id="res-skills">Skills</h2><dl class="skills">
    ${resume.skills.map((s) => `<div><dt>${t(s.name)}</dt><dd>${s.items.map(t).join(', ')}</dd></div>`).join('\n    ')}
  </dl></section>
</div></div>
${contactBand(site, home)}`;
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
    ['World Class Academy Math Program', 'https://www.mathletemtb.com/', 'Math and physics courses and coaching'],
  ].filter(Boolean);
  const content = `<div class="page-head contact-page">
  <div class="wrap">
    <h1>Contact</h1>
    <p class="lead">Email is best.</p>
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
