/* THE CAIRO COPY — the share cards.
   Every page gets its own clipping, set in the same furniture as the front
   card: ears, nameplate, the ruled bar, the headline, the deck, the address.
   Rendered 1200x630 through headless Chrome so the real fonts do the work,
   then written to assets/cards/<page>.jpg.

     node tools/cards.mjs

   Needs Google Chrome installed and a network connection (the fonts come
   from Google Fonts, same as the site). Nothing else. */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets/cards');
const TMP = join(tmpdir(), 'cairo-copy-cards');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

mkdirSync(TMP, { recursive: true });
mkdirSync(OUT, { recursive: true });

const DESK = {
  'akleh-shawarma': 'Advertising desk', 'tajed': 'Naming desk', 'ava-rumor': 'Advertising desk',
  'zahran': 'Strategy desk', 'motion': 'Naming desk', 'sweep': 'Naming desk',
  'beauty-brand': 'Naming desk', 'italian-deli': 'Naming desk', 'lebanese-restaurant': 'Naming desk',
  'alexandria': 'Naming desk', 'story-and-salt': 'Naming desk', 'twenty-six-names': 'Naming desk',
  'wellness-compound': 'Naming desk',
};

const clean = (s) => s.replace(/<[^>]+>/g, '')
  .replace(/&middot;/g, '·').replace(/&amp;/g, '&')
  .replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”').replace(/&rsquo;/g, '’')
  .replace(/&nbsp;/g, ' ').replace(/&ndash;/g, '–').replace(/&deg;/g, '°')
  .replace(/\s+/g, ' ').trim();

function read(rel) {
  const html = readFileSync(join(ROOT, rel), 'utf8');
  const g = (re, raw) => { const m = html.match(re); return m ? (raw ? m[1].replace(/\s+/g, ' ').trim() : clean(m[1])) : ''; };
  const slug = rel.replace(/^.*\//, '').replace(/\.html$/, '');
  const strip = g(/<div class="pgstrip">([\s\S]*?)<\/div>/);
  const kick = g(/<p class="ikick kick[^"]*"[^>]*>([\s\S]*?)<\/p>/);
  return {
    slug,
    isWork: rel.startsWith('work/'),
    pageNo: (strip.match(/Page (B?\d+)/) || [])[1],
    bar: kick.replace(/^The work · /, '').replace(/^Situations offered · /, ''),
    ear: rel.startsWith('work/') ? DESK[slug] : 'Section B · Services',
    headline: g(/<h1 class="headline[^"]*"[^>]*>([\s\S]*?)<\/h1>/, true),
    deck: g(/<p class="deck[^"]*"[^>]*>([\s\S]*?)<\/p>/, true),
  };
}

const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

const page = (c) => `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Old+Standard+TT:ital,wght@0,400;0,700;1,400&family=Oswald:wght@400;500;600&display=block" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=UnifrakturMaguntia&text=TheCairopy.&display=block" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=block" rel="stylesheet">
<style>
  *{ box-sizing:border-box; margin:0; padding:0; }
  :root{
    --paper:#F3EDDC; --ink:#1E1B15; --ink-soft:#4A4438; --ink-mid:#6E6654;
    --rule:#C9BEA0; --red:#A93226;
    --serif:"Old Standard TT",Georgia,serif; --gothic:"Oswald",sans-serif;
    --black:"UnifrakturMaguntia",serif; --arabic:"Amiri",serif;
  }
  html,body{ width:1200px; height:630px; }
  body{
    background:var(--paper); color:var(--ink); font-family:var(--serif);
    position:relative; overflow:hidden;
    display:flex; flex-direction:column; padding:44px 64px 40px;
    -webkit-font-smoothing:antialiased;
  }
  body::before{ content:""; position:absolute; inset:0; z-index:0;
    background-image:${GRAIN}; opacity:.055; mix-blend-mode:multiply; }
  body::after{ content:""; position:absolute; inset:0; z-index:0; background:
      radial-gradient(120% 90% at 50% -10%, rgba(167,140,60,.07), transparent 55%),
      radial-gradient(150% 60% at 50% 115%, rgba(30,27,21,.06), transparent 60%); }
  .z{ position:relative; z-index:1; }
  .ears{ display:flex; justify-content:space-between; align-items:baseline;
    font-family:var(--gothic); font-weight:500; font-size:17px;
    letter-spacing:.22em; text-transform:uppercase; color:var(--ink-mid); }
  .ears .pg{ color:var(--ink); font-weight:600; }
  .nameplate{ text-align:center; font-family:var(--black); font-size:66px; line-height:1; margin-top:12px; }
  .nameplate .red{ color:var(--red); }
  .bar{ margin-top:20px; border-top:1px solid var(--ink); border-bottom:1px solid var(--ink);
    position:relative; padding:9px 0 8px; display:flex; justify-content:space-between;
    align-items:baseline; gap:20px; font-family:var(--gothic); font-weight:500; font-size:16px;
    letter-spacing:.2em; text-transform:uppercase; color:var(--ink-soft); }
  .bar::before{ content:""; position:absolute; left:0; right:0; top:2px; border-top:1px solid var(--ink); }
  .bar .motto{ color:var(--ink); font-weight:600; }
  .body{ flex:1; display:flex; flex-direction:column; justify-content:center; min-height:0; overflow:hidden; }
  h1{ font-family:var(--serif); font-weight:700; text-transform:uppercase; line-height:1.03;
    letter-spacing:.005em; text-align:center; font-size:76px; max-width:980px; margin:0 auto; text-wrap:balance; }
  .deck{ font-family:var(--serif); font-style:italic; font-size:27px; line-height:1.42;
    color:var(--ink-soft); text-align:center; max-width:700px; margin:22px auto 0; text-wrap:pretty; }
  .ar{ font-family:var(--arabic); direction:rtl; unicode-bidi:isolate; font-style:normal; }
  .foot{ display:flex; align-items:center; gap:22px; justify-content:center;
    font-family:var(--gothic); font-weight:600; font-size:15px;
    letter-spacing:.24em; text-transform:uppercase; color:var(--ink-mid); }
  .foot::before, .foot::after{ content:""; flex:1; border-top:1px solid var(--rule); max-width:230px; }
</style></head><body>
<div class="ears z"><span>${c.ear}</span><span class="pg">Page ${c.pageNo}</span></div>
<div class="nameplate z">The Cairo Copy<span class="red">.</span></div>
<div class="bar z"><span>${c.bar}</span><span class="motto">All the news that's fit to cut<span style="color:var(--red)">.</span></span><span>Cairo</span></div>
<div class="body z"><h1 id="h">${c.headline}</h1><p class="deck">${c.deck}</p></div>
<div class="foot z">omarelewa.github.io/portfolio</div>
<script>
  /* Fit the headline to its box. Headlines run from four words to eight, and a
     card that spills the headline through the deck is not a clipping, it is a
     mistake. This MUST wait for document.fonts.ready: measured against the
     fallback the loop sees Georgia's metrics, decides 76px fits, and ships a
     card that overflows the moment Old Standard TT arrives. */
  function fit(){
    var box=document.querySelector('.body'), h=document.getElementById('h'), d=document.querySelector('.deck');
    var avail=box.clientHeight;
    for(var s=78;s>28;s-=1){ h.style.fontSize=s+'px'; if(h.offsetHeight+d.offsetHeight+22<=avail) break; }
  }
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit); else addEventListener('load',fit);
</script></body></html>`;

const pages = [
  ...readdirSync(join(ROOT, 'work')).filter(f => f.endsWith('.html')).map(f => `work/${f}`),
  ...readdirSync(join(ROOT, 'services')).filter(f => f.endsWith('.html')).map(f => `services/${f}`),
].map(read);

let n = 0;
for (const c of pages) {
  const f = join(TMP, `${c.slug}.html`);
  const png = join(TMP, `${c.slug}.png`);
  writeFileSync(f, page(c));
  execFileSync(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars',
    '--force-device-scale-factor=1', '--window-size=1200,630',
    '--virtual-time-budget=6000', `--screenshot=${png}`, 'file://' + f,
  ], { stdio: 'pipe' });
  // PNG is 370K a card because newsprint grain does not compress; JPEG q90 is
  // visually identical at 140K, and every platform that reads og:image takes it
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '90', png,
    '--out', join(OUT, `${c.slug}.jpg`)], { stdio: 'pipe' });
  console.log(`  ${String(++n).padStart(2)}/${pages.length}  ${c.slug}.jpg   Page ${c.pageNo}`);
}
rmSync(TMP, { recursive: true, force: true });
console.log(`\n${n} cards printed into assets/cards/`);
