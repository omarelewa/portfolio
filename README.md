# Omar Elewa · Portfolio — THE CAIRO COPY

Copywriter & Brand Strategist · Cairo. Naming, verbal identity, brand strategy and advertising, in Arabic & English.

The whole site is designed as one artifact: a vintage Cairo broadsheet called **THE CAIRO COPY** ("Incorporating The Elewa Gazette" · motto: *All the news that's fit to cut*). The homepage is the front page. The work runs as inside pages. Services are classifieds, continued in Section B. Contact is Letters to the Editor.

It is a static website (plain HTML/CSS/JS, no build step, no dependencies), hosted free on **GitHub Pages**.

---

## Structure

```
portfolio/
├── index.html                   ← the front page
├── 404.html                     ← the page that got away
├── sitemap.xml · robots.txt     ← for the search engines
├── .nojekyll                    ← tells GitHub Pages to serve files as-is
├── README.md
├── assets/
│   ├── gazette.css              ← shared design system (newsprint, rules, boxes, type)
│   ├── gazette.js               ← press entrance, opt-in press-room sound, reveals
│   ├── og-front-page.png        ← the front page's share card
│   └── cards/                   ← one share card per inside page (1200×630 jpg)
├── services/                    ← Section B · what I do (Pages B1–B7)
│   │                              each page: an engraved figure, the method
│   │                              in three moves, what lands on your desk,
│   │                              and its own rate card
│   ├── naming.html              · B1
│   ├── brand-strategy.html      · B2
│   ├── verbal-identity.html     · B3
│   ├── brand-messaging.html     · B4
│   ├── campaign-platforms.html  · B5
│   ├── advertising-concepts.html· B6
│   └── creative-direction.html  · B7
└── work/                        ← the work (Pages 2–14)
    ├── akleh-shawarma.html      · Page 2  · advertising
    ├── tajed.html               · Page 3  · naming (live: it got built)
    ├── ava-rumor.html           · Page 4  · advertising
    ├── zahran.html              · Page 5  · strategy
    ├── motion.html              · Page 6  · naming
    ├── sweep.html               · Page 7  · naming
    ├── beauty-brand.html        · Page 8  · naming & strategy
    ├── italian-deli.html        · Page 9  · naming
    ├── lebanese-restaurant.html · Page 10 · naming
    ├── alexandria.html          · Page 11 · naming
    ├── story-and-salt.html      · Page 12 · naming & strategy
    ├── twenty-six-names.html    · Page 13 · naming
    └── wellness-compound.html   · Page 14 · naming & strategy
```

Every inside page carries a "☜ The front page" chip (bottom-left), a page strip up top, prev/next page links at the foot, the full **Index**, and ends with `-30-`, the old newsroom sign-off.

**The page number is the spine.** A case study's `Page N` (the strip, the brief on the front page, the index, the share card) and its `File NN` kick must agree. They had drifted apart on three pages before the index made them load-bearing.

---

## House style (for future edits)

- Short sentences. Often very short. Human, plain words.
- Deadpan wit. The paper takes itself seriously; the jokes never wink.
- **No em dashes.** Periods, commas and middots do the work. En dashes only in ranges (Pages 2–14).
- Arabic is first-class, set in Amiri, always wrapped `<span class="ar" lang="ar">…</span>`.
- Anonymous clients stay anonymous.
- **Every name candidate gets a buildup.** One italic `<p class="buildup">` line before the name: set the scene, then let the name land. Never explains the name (the paragraph under it does that).

## Components (in `assets/gazette.css`)

`.fig` an engraved figure with a `Fig. N` caption · `.buildup` the line before a name · `.brief` a front-page story card · `.brief-cut` its small engraving · `.vintage-ad` a boxed display ad · `.classified` a service or candidate entry · `.plate` halftone art · `.filed` typed exhibit · `.box` / `.box--double` ruled boxes · `.dept` section bar (rules draw themselves on scroll) · `.printed-letter` a reader's letter.

**The index.** `.ixbox--front` is the boxed **Inside today** on the front page: it indexes the *desks*, and every page number is its own link. `.foot-index` is the full index printed at the foot of all 20 inside pages, so any page is one click from any other. Rows are `.ix-row` with a real dot leader (`.ix-d`), page numbers set in tabular figures.

## The Late Edition

`@media (prefers-color-scheme: dark)` prints the evening final: dark stock, ink turned to light, the red pen mixed hotter so it still reads as red. **It is a token swap, not an inversion** — every colour in the block is a re-ink of `:root`, and everything else follows. There is **no toggle**; the reader's system already said which one they want.

- Every tier keeps its contrast promise at night: `--ink` 14.9:1, `--ink-faint` 4.9:1 (still the quietest tier that clears AA), `--ink-struck` 3.3:1 (only ever used at 36px+).
- `--red` becomes `#DE5B41`. The morning oxblood is 1.9:1 on night stock and reads as a stain.
- The engravings were drawn with `#A93226` written into the markup 35 times. Two CSS rules (`svg [fill="#A93226"]`) re-ink all of them, including any drawn later. **Keep using the literal red in new figures** and it will follow.
- The grain switches from `multiply` to `screen`, and the centre fold catches the lamp instead of casting a shadow.
- `.ed-am` / `.ed-pm` swap the edition marker: the stamp reads **First edition** by day, **Late edition** by night. The base `.ed-pm{display:none}` **must stay declared above the dark block** or it wins on source order and blanks both.

## Share cards

Every page carries its own `og:image`: a clipping of that page, set in the same furniture as the front card (ears, nameplate, ruled bar, headline, deck, address). They live in `assets/cards/`, named after the page.

They are generated, not drawn by hand. The card template auto-fits the headline between 78px and 28px, **after `document.fonts.ready`** — measured against the fallback face it picks a size that overflows the moment Old Standard TT arrives. If you add a page, regenerate its card rather than hand-editing one.

## Adding a page

The site still has **no build step**: every file in the repo is served exactly as it sits. But two things now repeat across all 22 pages (the Index, and the share metadata), so there are two optional maintenance scripts. Nothing serves them; they just rewrite files.

```bash
node tools/furniture.mjs   # the Index + og/twitter/canonical, into every page
node tools/cards.mjs       # re-prints assets/cards/*.jpg (needs Chrome)
```

To add Page 15: write `work/your-page.html` the usual way, add one line to the `WORK` list in `tools/furniture.mjs`, add its desk to `DESK` in `tools/cards.mjs`, then run both. `furniture.mjs` rewrites only the blocks between its own `<!-- press furniture -->` and `<!-- foot index -->` markers, so hand edits anywhere else survive. Then bump `?v=` and add the page to `sitemap.xml`.

## Behavior notes

- The "hot off the press" entrance runs once per session (skippable by any input; `sessionStorage: oe-pressed`). Reduced-motion visitors get the finished page instantly.
- **The red pen.** On the first visit of a session the banner headline arrives overwritten and a red pen strikes out the fat ("generously", "carefully", "unnecessary"), then the line collapses to its final form. Repeat visits show the struck words standing, like a kept proof.
- **The wire** types rotating bulletins above the masthead. It pauses on hover, prints nothing, and stands still for reduced-motion visitors.
- The `[ press: off ]` toggle in the slug bar switches on a synthesized press-room rumble (WebAudio, no audio files; `localStorage: oe-press`). It is OFF by default.
- The dateline always shows today's date via JS, and the edition number climbs with the calendar. From the second visit the weather ear and corrections box rotate (`localStorage: oe-visits`).
- The crossword solves itself on request; 1 Across arrives already pencilled in. It prints unsolved.
- Assets are versioned (`gazette.css?v=14`). **Bump the number on every design change** so nobody gets a stale stylesheet. It appears in all 22 files, so change it with a single find-and-replace.
- **The struck words in the banner are `aria-hidden`.** Screen readers hear the edited headline ("Local man paid to remove words"); the crossed-out version is a visual joke only. Keep it that way if the headline ever changes.
- Hit areas meet WCAG 2.2's 24px minimum via padding plus matching negative margin, so targets grow without moving the printed layout. Every page has a `main` landmark, and the front page has a skip link.
- `⌘P` prints a proper A4 broadsheet. Chrome, sound toggle and animations drop out; columns and figures survive.

---

## How to publish free on GitHub Pages

The site lives at: **https://omarelewa.github.io/portfolio/**

Deploys from branch `main` of `github.com/omarelewa/portfolio` (Settings → Pages → Deploy from a branch → `main` / root). Publish loop:

```bash
git add -A
git commit -m "Update the paper"
git push
```

Pages redeploys in about a minute.

---

## Editing contact details

Contact appears twice: the **Letters to the Editor** section in `index.html`, and the **Enquire within** box on every `services/*.html` page. Channels: email (`mailto:`), phone (`tel:`), WhatsApp (`wa.me`). Edit the `href` and the visible text together.

---

## Credits

Type: Old Standard TT · Oswald · UnifrakturMaguntia (nameplate) · Courier Prime (typed exhibits) · Amiri (Arabic).
Built as a static site, hosted on GitHub Pages.
