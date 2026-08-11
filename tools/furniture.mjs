/* THE CAIRO COPY — press furniture that has to appear on every page.
   Writes the foot index, the share metadata and the two theme colours into
   all 21 inside pages. Idempotent: re-running replaces its own blocks. */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';

import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://omarelewa.github.io/portfolio';

const WORK = [
  { file:'work/akleh-shawarma.html',      page:'2',  label:'Akleh Shawarma' },
  { file:'work/tajed.html',               page:'3',  label:'Tajed', live:true },
  { file:'work/ava-rumor.html',           page:'4',  label:'Ava' },
  { file:'work/zahran.html',              page:'5',  label:'Zahran' },
  { file:'work/motion.html',              page:'6',  label:'Motion' },
  { file:'work/sweep.html',               page:'7',  label:'Sweep' },
  { file:'work/beauty-brand.html',        page:'8',  label:'A beauty shortlist' },
  { file:'work/italian-deli.html',        page:'9',  label:'An Italian deli' },
  { file:'work/lebanese-restaurant.html', page:'10', label:'A Lebanese restaurant' },
  { file:'work/alexandria.html',          page:'11', label:'Alexandria' },
  { file:'work/story-and-salt.html',      page:'12', label:'Story &amp; Salt' },
  { file:'work/twenty-six-names.html',    page:'13', label:'Twenty-six names' },
  { file:'work/wellness-compound.html',   page:'14', label:'A wellness compound' },
];

const SERVICES = [
  { file:'services/naming.html',               page:'B1', label:'Naming' },
  { file:'services/brand-strategy.html',       page:'B2', label:'Brand strategy' },
  { file:'services/verbal-identity.html',      page:'B3', label:'Verbal identity' },
  { file:'services/brand-messaging.html',      page:'B4', label:'Brand messaging' },
  { file:'services/campaign-platforms.html',   page:'B5', label:'Campaign platforms' },
  { file:'services/advertising-concepts.html', page:'B6', label:'Advertising concepts' },
  { file:'services/creative-direction.html',   page:'B7', label:'Creative direction' },
];

const ALL = [...WORK, ...SERVICES];
export { WORK, SERVICES, ALL, SITE, ROOT };

/* ---------- the index ---------- */
const row = (pad, to, label, page, live, self) => {
  const t = `<span class="ix-t">${label}${live ? '<span class="ix-live">live</span>' : ''}</span><span class="ix-d"></span><span class="ix-p">${page}</span>`;
  // the page you are on is listed, but not as a link back to itself
  return self
    ? `${pad}  <span class="ix-row" aria-current="page">${t}</span>`
    : `${pad}  <a class="ix-row" href="${to}">${t}</a>`;
};

function indexMarkup(depth, currentFile, indent = 2) {
  const up = depth ? '../' : '';
  const pad = '  '.repeat(indent);
  const lines = [];
  const sec = (head, rows) => {
    lines.push(`${pad}<div class="ix-sec">`);
    lines.push(`${pad}  <h4>${head}</h4>`);
    lines.push(...rows);
    lines.push(`${pad}</div>`);
  };
  sec('The work', WORK.map(p => row(pad, up + p.file, p.label, p.page, p.live, p.file === currentFile)));
  sec('Section B &middot; services', SERVICES.map(p => row(pad, up + p.file, p.label, p.page, false, p.file === currentFile)));
  sec('The paper', [
    row(pad, depth ? '../index.html' : '#top', 'The front page', '1', false, false),
    row(pad, depth ? '../index.html#letters' : '#letters', 'Letters to the editor', '1', false, false),
  ]);
  return lines.join('\n');
}

function footIndex(currentFile) {
  return `    <nav class="foot-index rv" aria-label="Index of every page">
      <p class="ixhead">Index<span class="ixsub">Every page in this edition. No page is more than one turn away.</span></p>
      <div class="ix-cols">
${indexMarkup(1, currentFile, 4)}
      </div>
    </nav>`;
}

/* ---------- the front-page index, by desk ---------- */
const DESKS = [
  { head:'Naming desk',      pages:['3','6','7','8','9','10','11','12','13','14'] },
  { head:'Advertising desk', pages:['2','4'] },
  { head:'Strategy desk',    pages:['5'] },
  { head:'Section B &middot; services', pages:['B1','B2','B3','B4','B5','B6','B7'] },
];

const byPage = Object.fromEntries(ALL.map(p => [p.page, p]));
const plain = (s) => s.replace(/&amp;/g, '&').replace(/&middot;/g, '·');

function frontIndex() {
  const rows = DESKS.map(d => {
    const chips = d.pages.map(n => {
      const p = byPage[n];
      // a bare "3" is meaningless announced on its own; the label names the page
      return `<a href="${p.file}" aria-label="Page ${n}, ${plain(p.label)}">${n}</a>`;
    }).join('');
    return `      <div class="ix-row--desk">
        <span class="ix-t">${d.head}</span>
        <span class="ix-d" aria-hidden="true"></span>
        <span class="ix-pages">${chips}</span>
      </div>`;
  });
  rows.push(`      <div class="ix-row--desk">
        <span class="ix-t">Letters to the editor</span>
        <span class="ix-d" aria-hidden="true"></span>
        <span class="ix-pages"><a href="#letters" aria-label="Letters to the editor, Page 1">1</a></span>
      </div>`);

  return `<nav class="ixbox ixbox--front box rv" id="index" aria-label="Inside today">
    <p class="bhead">Inside today</p>
    <div class="ix-desks">
${rows.join('\n')}
    </div>
  </nav>`;
}

/* ---------- share metadata ---------- */
const slug = (file) => file.replace(/^.*\//, '').replace(/\.html$/, '');

function meta(p, title, description) {
  const url = `${SITE}/${p.file}`;
  const img = `${SITE}/assets/cards/${slug(p.file)}.jpg`;
  const isWork = p.file.startsWith('work/');
  const alt = `THE CAIRO COPY, Page ${p.page}: ${title.replace(/"/g, '&quot;')}`;
  return `<link rel="canonical" href="${url}">
<meta name="theme-color" content="#F3EDDC" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#16130C" media="(prefers-color-scheme: dark)">

<!-- Open Graph -->
<meta property="og:type" content="${isWork ? 'article' : 'website'}">
<meta property="og:site_name" content="THE CAIRO COPY">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:locale" content="en">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${img}">`;
}

/* ---------- write ---------- */
const B = { open: '<!-- press furniture: generated -->', close: '<!-- /press furniture -->' };
const F = { open: '<!-- foot index: generated -->', close: '<!-- /foot index -->' };

const wrap = (m, body) => `${m.open}\n${body}\n${m.close}`;
const replaceBlock = (html, m, body) => {
  const re = new RegExp(`${m.open}[\\s\\S]*?${m.close}`);
  return re.test(html) ? html.replace(re, wrap(m, body)) : null;
};

let changed = 0;
for (const p of ALL) {
  const path = join(ROOT, p.file);
  let html = readFileSync(path, 'utf8');

  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1].replace(/\s+/g, ' ').trim();
  const description = (html.match(/<meta name="description" content="([\s\S]*?)">/) || [])[1].replace(/\s+/g, ' ').trim();

  /* head: metadata */
  const metaBody = meta(p, title, description);
  let next = replaceBlock(html, B, metaBody);
  if (next === null) {
    // first run: drop it in after the existing theme-color, which we replace
    next = html.replace(
      /<meta name="theme-color" content="#F3EDDC">/,
      wrap(B, metaBody)
    );
    if (next === html) throw new Error(`no theme-color anchor in ${p.file}`);
  }
  html = next;

  /* body: the foot index, just before the sign-off */
  const idxBody = footIndex(p.file);
  next = replaceBlock(html, F, idxBody);
  if (next === null) {
    next = html.replace(
      /(\n(\s*)<p class="thirty">)/,
      `\n${wrap(F, idxBody)}$1`
    );
    if (next === html) throw new Error(`no -30- anchor in ${p.file}`);
  }
  html = next;

  writeFileSync(path, html);
  changed++;
}

/* the front page gets the desk index, between the lead and the wall */
{
  const path = join(ROOT, 'index.html');
  let html = readFileSync(path, 'utf8');
  const body = `<div class="page">\n  ${frontIndex()}\n</div>`;
  let next = replaceBlock(html, F, body);
  if (next === null) {
    next = html.replace(
      /(\n<!-- ===================== THE WORK)/,
      `\n${wrap(F, body)}\n$1`
    );
    if (next === html) throw new Error('no THE WORK anchor in index.html');
  }
  writeFileSync(path, next);
  changed++;
}

console.log(`furniture written into ${changed} pages`);
