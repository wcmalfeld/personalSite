# willmalfeld.com — site guide

A static site hosted on GitHub Pages. Pages are generated from the files in `content/` by a small, dependency-free Node script (Node 18+). The generated pages are committed, so hosting needs no build step.

```sh
nvm use 20
npm run dev      # preview at http://localhost:4000, drafts included; refresh to see edits
npm run build    # regenerate the pages after editing content
npm run check    # confirm the build is current and no internal links are broken
npm run todo     # list the details still to confirm
npm test
```

Then commit and push. Don't edit the generated HTML by hand: the next build overwrites it.

## Where things live

```
content/projects/      one Markdown file per project
content/pages/         home.json, about.md, now.md, resume.json
content/writing/       Field Notes essays + config.json (contact links, site URL)
assets/work/<slug>/    images for each project
assets/site/           hero photo, portrait, social share image, icon
css/style.css          colors, type, and everything except essays
css/writing.css        essay pages
js/site.js             menu, filters, photo viewer
scripts/               the generator
index.html, work/, about/, now/, resume/, contact/, writing/, 404.html, sitemap.xml ...   GENERATED
```

## Update the Now page

Edit `content/pages/now.md`, change `lastUpdated` to today, and run `npm run build`. The date never changes on its own. The homepage's "What I'm working on now" list is separate: it comes from the `currentFocus` line in each project file.

## Add a project

1. Copy `content/projects/_template.md` to `content/projects/your-project.md`. The file name becomes the URL.
2. Put its images in `assets/work/your-project/`.
3. Fill in the header, write the story underneath, set `contentStatus: ready`, and run `npm run build`.

| Field | What it does |
|---|---|
| `contentStatus` | `ready` publishes it. `needs-content` lists it without a page of its own. `draft` hides it everywhere except the local preview. |
| `status` | `active`, `pilot`, `completed`, `experiment` or `archived`. `statusNote` adds a short detail. |
| `projectType` | `client`, `product`, `education`, `personal` or `experiment` (experiments get their own filter). |
| `categories` | Any of `Software`, `Education`, `AI & Automation`, `Action Sports`. |
| `featured`, `order` | Featured projects come first, lowest `order` first. The homepage shows the first six. |
| `page: false` | A smaller build: listed on the Work page with its links, but no page of its own. |
| `coverImage`, `coverAlt` | Screenshots sit on a `tone` background. Use `coverFit: fill` for photos and diagrams. |
| `todo` | Things to confirm. Shown by `npm run todo`, never on the site. This repository is public, so keep anything confidential out of it. |

Photo layouts (`::: wide`, `::: pair`, `::: gallery`, `::: pullquote`, `::: video`) work the same as in essays. See [content/writing/README.md](content/writing/README.md).

## Images

JPG, PNG, WebP and SVG all work. Export photos at about 1600px wide. To serve phones a smaller file, save an 800px version beside it with `-800` in the name (`cover.jpg` and `cover-800.jpg`); it's picked up automatically.

The lime curve on the homepage hero is drawn to fit that exact photo. If you replace `assets/site/ride-jump.webp`, adjust or remove `ARC` in `scripts/site/templates.mjs`. `assets/site/share.jpg` is the 1200×630 link-preview image.
