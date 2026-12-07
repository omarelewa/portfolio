# Omar Elewa · Portfolio

Naming, brand strategy and verbal identity, in Arabic and English.

A static website (plain HTML/CSS/JS, no build step, no dependencies), hosted free on **GitHub Pages** at https://omarelewa.github.io/portfolio/

The design is an exhibition catalogue: each name is hung large like a work on a gallery wall, with a small wall label beside it. Warm white, near-black ink, one Egyptian blue.

## Structure

```
index.html        home: the promise, Tajed exhibited, four selected works
work.html         the four flagship cases + the list of nine more
approach.html     how a name gets made + the three services
about.html
contact.html      the brief form (opens a pre-filled WhatsApp message)
404.html
work/             one page per case (13)
services/         old URLs, each forwards to approach.html
assets/site.css   the whole design system
assets/site.js    top bar, the exhibit animation, the brief form
assets/cards/     share images (1200×630), one per page
```

## House style

- Short sentences. Plain, human words. Dry wit, never a wink.
- **No em dashes.** Periods, commas and middots do the work.
- Arabic is first-class: always `<span class="ar" lang="ar" dir="rtl">…</span>`.
- Anonymous clients stay anonymous. A project's status (Concept / Live) is never upgraded.
- Every name candidate gets a buildup: one italic line before the name lands.
- No prices anywhere on the site.

## Components (in `assets/site.css`)

`.exhibit` the animated two-readings piece (Tajed) · `.plate .hung` a name hung large · `.tomb` a wall label · `.work` a flagship row · `.checklist` the list of more work · `.cs-head` + `.cs-meta` case header · `.prose` heading left, text right · `.sec-head` heading + intro above a grid · `.cands` / `.cand` name candidates (`.cand--pick` for the recommended one) · `.reasons` numbered arguments · `.docket` a boxed note · `.system` the brand table · `.voice` + `.dodont` voice rules · `.lines` taglines in two languages · `.next` next case · `.closer` the closing call to action.

## Adding a case

Copy `work/story-and-salt.html`, change the head (title, description, canonical, og tags) and the content, and point the previous case's `.next` link at it. Add it to `work.html` and `sitemap.xml`. Bump `?v=` on `site.css` / `site.js` in every page when the design changes.

## Share cards

`tools/card.html` is the template. It takes the text from the address: `n` (name), `a` (Arabic, optional), `l` (left label), `r` (right label). Open it in Chrome at 1200×630 and screenshot, or:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --window-size=1200,630 --virtual-time-budget=5000 --screenshot=card.png "file://$PWD/tools/card.html?n=Tajed&l=Taj%20City&r=Live"
```

Save it as `assets/cards/<page>.jpg` and point that page's `og:image` at it.

## Editing contact details

The WhatsApp number lives in `assets/site.js` (`NUMBER`) and in the `wa.me` links. Email and phone are in `contact.html`.

## Publishing

Deploys from branch `main` (Settings → Pages → Deploy from a branch → `main` / root). Push to `main` and Pages redeploys in about a minute.

## Credits

Type: Libre Caslon Display · Source Serif 4 · Schibsted Grotesk · Amiri (Arabic).
