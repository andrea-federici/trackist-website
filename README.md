# StrideBuddy — Marketing Website

A landing site for **StrideBuddy**, the iOS training diary for competitive
track-and-field athletes, plus the free **Track tools** calculators (see § Track tools). It is a static site (plain HTML and CSS, no build step,
no dependencies, no tracking) styled with the app's **StrideBuddy Design System**
(see `../iOS/docs/DESIGN.md`).

## Shared design

**The header, the language menu, the footer and the colours are written once.** Never edit them inside a page.

- **Text and links:** change `layout.py`, then run `python3 layout.py`. It writes the result between the `layout:header` and `layout:footer` comments of every HTML page, and into `worker/layout.js` for the session page. Commit the changed pages with it.
- **Look:** change `site.css`. Every page loads it.
- **A new page** needs the two pairs of comments, the `site.css` link and its `hreflang` links, which fill its language menu. Then run `layout.py`.
- **Check before a push:** `python3 layout.py --check` fails and names the pages that are out of date.

The only difference between pages is the red Download button on the Track tools pages. A page without translations has no language menu. No page has a small label above its title.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The one-page landing site (hero, sessions, features, workout load, training status, weekly plans, race predictions, qualities, records, CTA). |
| `it.html` | The Italian homepage (`/it`): the same sections in Italian, with Italian screenshots. Its campaign script is a copy of `index.html`'s; change them together. The styles are shared in `home.css`. `hreflang` links on both pages and in `sitemap.xml` pair `/` and `/it`. |
| `faq.html` | FAQ (`/faq`), with `FAQPage` JSON-LD that must match the visible answers word for word. |
| `support.html` | Support / contact page. |
| [LEGAL_WRITING.md](LEGAL_WRITING.md) | Wording guide and examples for the Terms of Use and Privacy Policy in all four languages. |
| `terms.html` | Terms of use and AI disclosure. |
| `health-data.html` and the Italian, Spanish and French copies | Standalone consumer health data notice, linked directly from each localized landing, support and privacy page. |
| `privacy.html` | Privacy policy, written first in English. |
| `it/privacy.html` | Italian translation of the privacy policy (`/it/privacy`). It says exactly what the English page says, keeps its "Last updated" date, and changes in the same commit as `privacy.html`. Asset and stylesheet paths are absolute because it sits under `/it/`. |
| `it/terms.html` | Italian translation of the terms of use (`/it/terms`). It says exactly what the English page says, keeps its "Last updated" date, and changes in the same commit as `terms.html`. Asset and stylesheet paths are absolute because it sits under `/it/`. |
| `it/faq.html` | Italian FAQ (`/it/faq`). It says exactly what `faq.html` says and changes in the same commit; its `FAQPage` JSON-LD must match its visible answers word for word. Paths are absolute because it sits under `/it/`. |
| `it/support.html` | Italian support page (`/it/support`). It says exactly what `support.html` says and changes in the same commit. Paths are absolute because it sits under `/it/`. |
| `layout.py` | The one source of the header, the language menu and the footer of every page, in all four languages. See § Shared design. Not deployed. |
| `site.css` | The one source of the colours and of the header, language menu and footer styles. Every page loads it first. |
| `site.js` | Closes the language menu on an outside click or Escape. |
| `home.css` | Styles of the four homepages. |
| `legal.css` | Shared paper/ink layout and typography for support, legal, and campaign pages. |
| `s/community/index.html` | Campaign landing page for community links (`/s/community`). Carries `noindex, follow`. |
| `invite.html` | The page behind every Friends invite link, `/invite/<code>` (`FRIENDS-001`), for a visitor without the app. Shows one block in the visitor's language with the App Store link. Carries `noindex, follow`, names no inviter and never looks the code up. |
| `worker/` | The site's one piece of server code: the page behind a session link, `/session/<code>`. See § Session links. Not published as files (see `.assetsignore`). |
| `wrangler.jsonc` | The config of the Cloudflare Worker `trackist-website`, which a push to `main` deploys. |
| `s/session.css` | Styles for the session page. No HTML file names it; `worker/page.js` does. |
| `_redirects` | Serves `invite.html` for every `/invite/*` path, so the code stays in the address. |
| `_headers` | Serves `.well-known/apple-app-site-association` as JSON. |
| `.well-known/apple-app-site-association` | Universal links: tells iOS that `/invite/*` opens StrideBuddy (production and development app IDs). Session links have their own, written by `worker/index.js` (§ Session links). The app needs the Associated Domains capability for it to work. |
| `s/campaign.css` | App Store call-to-action styles for the campaign pages. |
| `tools.html` | The Track tools hub (`/tools`): a card for every tool, grouped by use. |
| `it/strumenti.html` | The Italian hub (`/it/strumenti`). Same cards, Italian pages. |
| `tools/*.html` | One English page per tool (`/tools/rep-pace` and so on). See § Track tools for the list. |
| `it/strumenti/*.html` | The Italian page for each tool, under an Italian slug (`/it/strumenti/passo-ripetute`). |
| `tools/*.js` | One script per calculator. Each has a pure `view()` that writes its results markup. |
| `tools/core.js` | Shared helpers for every calculator: time, distance and number parsing and formatting, form binding. |
| `tools/tools.css` | Shared styles for the hubs and tool pages, using the homepage's tokens. |
| `robots.txt` | The whole crawler policy: allows every crawler, AI ones included, plus the Sitemap line. |
| `serve.py` | Local dev server that strips `.html` like production does. Not deployed (see `.assetsignore`). |
| `BingSiteAuth.xml` | Bing Webmaster Tools site verification. Must stay at the site root. |
| `a7689d76cbf393f0b43d86b076b47f32.txt` | The IndexNow key file. Its content is exactly the key, with no newline. Must stay at the site root. See § IndexNow. |
| `indexnow.py` | Sends changed URLs to IndexNow. Run it by hand after a push that adds or changes pages. Not deployed (see `.assetsignore`). |
| `llms.txt` | Plain-text summary for AI assistants ([llmstxt.org](https://llmstxt.org) format). ASCII only. Keep its facts in step with the homepage and FAQ. |
| `sitemap.xml` | Every indexable URL, with `hreflang` alternates for `/` and `/it`, `/privacy` and `/it/privacy`, `/terms` and `/it/terms`, and each `/tools` page and its `/it/strumenti` page. Must agree with the `rel="canonical"` tags. |
| `.assetsignore` | Files the deploy must not publish: `.git`, `.claude`, `wrangler.jsonc`, the `worker/` code, every `*.md`, every `*.py` and the `*_raw.png` screenshot sources. Same syntax as `.gitignore`. |
| `assets/` | Brand logos and screenshots. |
| `assets/og-image.png` | 1200×630 share card: `og:image` and `twitter:image` on every English page. See § Share image. |
| `assets/og-image-it.png` | The Italian share card, on `/it`, `/it/faq`, `/it/support`, `/it/terms`, `/it/privacy` and `/it/strumenti`. |
| `assets/screenshots/` | App screenshots used by the landing page. |
| `assets/icons/` | The app's filled session marks (`mark-*.png`, from `iOS/StrideBuddy/Assets.xcassets/FilledMarks/`, white glyphs drawn on the mark colour in CSS) and the dark records illustration (`records.png`, from `IllustratedIcons/`), downsized and compressed. Used on the homepage's workout cards, which redraw the app's `WorkoutCard` in HTML and SVG. `stridebuddy-ai.png` is the AI analysis icon. The workout load and training status cards are drawn in HTML and SVG too (`.gcard`, `.scard` in `home.css`); their numbers are examples. |
| `assets/screenshots/it/` | Italian screenshots for `it.html`. See § App screenshots. |

**Everything in this folder is published unless `.assetsignore` excludes it.**
Pushing `main` runs `npx wrangler deploy` on Cloudflare, which serves the whole
repository folder as the site's files. Until 2026-10-24 that included `.git/`,
this README and the Python scripts. Add any new file that is only for the
repository (notes, scripts, tool config) to `.assetsignore` in the same commit.

## Campaign attribution

> **In use. Do not delete any of it.** The inline script in `index.html`, the
> `/s/community` page, `s/campaign.css`, and the `pt`/`ct` parameters on every
> App Store link are each load-bearing, and each is referenced from somewhere
> outside this repository — the Instagram profile, community posts, App Store
> Connect. Removing one breaks nothing visibly: the page still renders, no test
> fails, and that channel's installs quietly start reporting as `website`.
> `AGENTS.md § Campaign attribution` states the rules.

Every App Store link is a campaign link generated in App Store Connect →
Analytics → Acquisition → Campaigns, so installs are traceable there. The links
take the form:

```
https://apps.apple.com/app/apple-store/id6760190939?pt=128627634&ct=<token>&mt=8
```

`pt` is the provider token for the Apple Account and is the same everywhere.
`ct` is the campaign, and each campaign must also exist in App Store Connect
under exactly that name or its installs are not reported. A campaign stays empty
until at least five individual Apple Accounts have installed from it, so an early
zero is a privacy floor rather than a broken link.

### What to share, per channel

Share a page rather than the App Store link anywhere a visitor might be on a
desktop, where an App Store link is a dead end. Every page below carries a token,
so the attribution is the same either way.

| Channel | Share this | Attributes as |
| --- | --- | --- |
| Instagram profile, "Explore StrideBuddy" | `https://stridebuddy.app/?c=instagram` | `instagram` |
| Instagram profile, "Download StrideBuddy" | the `instagram` App Store link below | `instagram` |
| Forums, Reddit, Discord, clubs, coaches | `https://stridebuddy.app/s/community` | `community` |
| Everything else, and organic search | `https://stridebuddy.app` | `website` |

Never share a bare `apps.apple.com` link. It carries no token, and the install is
invisible. Never send channel traffic to the plain homepage either — it tags as
`website` and drains the channel's own number.

### Tagging the homepage with `?c=`

Someone told to "explore" wants the full site, not a landing stub, so the
homepage can carry any campaign's token. Adding `?c=<campaign>` to it rewrites
the `ct` on its App Store links, and an inline script at the bottom of
`index.html` does the rewrite. `it.html` carries a copy, so `/it?c=instagram` works
the same way, and both pages' language switch keeps the `?c=` value.

Only campaigns named in that script's `campaigns` array are accepted, so a
made-up value cannot invent a campaign or repoint the button; anything
unrecognized leaves the links at `ct=website`. Add a channel there when you add
one to App Store Connect. The script reads the URL and sets link attributes, and
that is all it does: no request, cookie, storage, or third party, and nothing
about the visitor is recorded. If it never runs, the links stay `ct=website`.

`/s/community` is the lightweight alternative for somewhere the full homepage is
too much, such as a forum reply. Instagram used to have a matching page and no
longer needs one: its links go to the App Store and to the tagged homepage, so
the page was deleted rather than left unused. Add another `/s/` page only if a
channel wants a landing page of its own; a channel that just needs the homepage
only needs a `?c=` value.

### The four App Store campaign links

```
instagram  https://apps.apple.com/app/apple-store/id6760190939?pt=128627634&ct=instagram&mt=8
community  https://apps.apple.com/app/apple-store/id6760190939?pt=128627634&ct=community&mt=8
website    https://apps.apple.com/app/apple-store/id6760190939?pt=128627634&ct=website&mt=8
session    https://apps.apple.com/app/apple-store/id6760190939?pt=128627634&ct=session&mt=8
```

The `website` link is the one on every App Store button in `index.html` and `it.html`. The other two
are in their landing pages' call to action. `session` is on the page behind a session link
(`worker/page.js`), so the installs that a sent session brings can be counted apart.

Use the generated link verbatim when adding a channel — note the
`/app/apple-store/` path, which differs from the plain `/app/` product URL.
Attribution comes from the campaign token alone. The site adds no analytics,
cookies, or third-party requests, and it must stay that way — but note that
"no scripts" stopped being literally true: `index.html` carries the inline
campaign script and an inert block of JSON-LD, and the Track tools pages run
their calculators in the browser. Every page with a header also closes its
language menu with a few lines of script. All of it is first-party, none of it makes a
request or records anything, and all of it is deliberate. Judge a proposed
script by whether it tracks, fetches, or adds a dependency, not by whether it
is JavaScript.

## Session links

Added 2026-12-23. An athlete sends a session from the app as `https://go.stridebuddy.app/session/<code>`.
With StrideBuddy installed the link opens the app, through the association file. Everyone else
sees a page with the session's reps, distances and rest, or its exercises and sets.

**Why its own address** (2026-12-26). iOS matches a link to an app, never to an app's version, and
1.5.1 and older claim whatever `stridebuddy.app` names in its association file. They would open on
Home and show nothing. They do not claim `go.stridebuddy.app`, so there they show the page. Never
add `/session/*` back to the file on `stridebuddy.app`. The next kind of link that older versions
cannot open needs a new address for the same reason.

| Address | Opens | Reads |
| --- | --- | --- |
| `go.stridebuddy.app` | the App Store app | the Production Backend |
| `go-dev.stridebuddy.app` | the development app | the Development Backend |

Both are custom domains of the Worker, added in the Cloudflare dashboard (Workers, `trackist-website`,
Settings, Domains & Routes), as `stridebuddy.app` is. Do not list them under `routes` in
`wrangler.jsonc` alone: a deploy may then drop the domains that the list leaves out.
`worker/index.js` holds the table and writes the association file of each.

This page is the only one that is not a file. `worker/index.js` draws it:

- It reads the session from the Backend (`GET /v2/friends/session-links/{code}`) on the server.
  The visitor's browser makes no request except to the page's own address, and nothing about the
  visitor reaches the Backend. The page has no script and no cookie.
- It is never cached, so a session that its sender deletes stops showing at once. The page then
  says that the session is no longer available, with status 404. When the Backend does not
  answer, the page says so with status 503.
- The language follows `Accept-Language`: English, Italian, Spanish or French.
- It carries `noindex, follow` and stays out of `sitemap.xml`.
- It shows only what the Backend sends, which is the structure: no date, time, pace, weight or
  note. The names and the rows follow the app's own rules; `worker/session.js` names the Swift
  files they come from. Change them together.
- `worker/exercise-names.js` is a copy of the Spanish and French names in
  `iOS/StrideBuddy/ExerciseNames.xcstrings`. Copy them again when that file changes.

`run_worker_first` in `wrangler.jsonc` sends only `/session/*` and the association file to the code
first. Every other address is a static file, as before.

```sh
node --test worker/tests/*.test.mjs                                      # the tests, no install
npx wrangler dev --var BACKEND_ORIGIN:http://localhost:8000              # the whole site, with the page
```

`serve.py` does not run the Worker, so `/session/<code>` is a 404 there.

## Search indexing

As of 2026-08-11 the site was **absent from Google's index entirely** — a search
for the brand name and its own tagline returned nothing, and `site:stridebuddy.app`
returned nothing. The files below are the fix for the mechanical half of that.
They do not make the site rank; they make it eligible.

### The canonical URL form is apex, no extension

**The site runs on the Cloudflare Worker `trackist-website` as static assets,
and it strips the `.html` extension.** `/support.html` returns a 307
to `/support`, and `/index.html` a 307 to `/`. The extensionless URL is the one
that returns 200, so it is the real URL, and the canonical tags, `sitemap.xml`
and every internal link all name it.

This is not a style preference and getting it backwards is not harmless. A
sitemap listing redirecting URLs is a defect Google reports, and a canonical
pointing at a redirect is a signal that contradicts itself. **The three must
agree; if they ever disagree, the signal is worse than having none.**

**Verify with `curl` and no `-L`.** Following redirects reports the final 200
and hides the hop — that mistake is how this was first written with `.html`
URLs throughout, on 2026-08-11, and shipped that way in `4d67a0a` before being
corrected.

```sh
curl -s -o /dev/null -w '%{http_code} -> %{redirect_url}\n' https://stridebuddy.app/support
```

`www.stridebuddy.app` 301-redirects to apex through a Cloudflare redirect rule
(2026-10-24), keeping the path and query; the canonical tags agree with it.

### robots.txt

`robots.txt` is the whole crawler policy. It allows every crawler, including AI
search and training crawlers (`Content-Signal: search=yes, ai-input=yes,
ai-train=yes`), because being found and recommended by chatbots matters for the
app. Cloudflare's managed robots.txt, Bot Preference Sync and AI-bot blocking
were switched off on 2026-10-24, so nothing is appended. Don't turn them back on
without the user.

### Structured data

`index.html` carries a `SoftwareApplication` JSON-LD block. It is inert JSON —
no execution, no request, no third party — so it does not bear on the
dependency-free rule.

Its `alternateName` is the App Store name, `StrideBuddy: Track & Field`, and the
homepage `<title>` and `og:title` match it. `sameAs` lists the App Store product
URL and the Instagram profile, `https://www.instagram.com/stridebuddy.app/`.

It deliberately omits `aggregateRating`. Google requires rating markup to reflect
ratings genuinely displayed on the page, and the App Store count was 0/0/1 across
`us`/`gb`/`it` on 2026-08-11. Add it only when a real figure exists **and** the
page shows it.

### Search engine verification

`BingSiteAuth.xml` at the site root proves domain ownership to Bing Webmaster
Tools. **Do not move, rename or delete it.** Bing re-checks periodically rather
than once, so removing it un-verifies the property and silently stops the
reporting — the same failure shape as the campaign tokens above.

Its contents are byte-identical to the file Bing generated; leave them alone. The
token inside is *meant* to be publicly served, so it is not a secret and belongs
in Git. Keep it out of `sitemap.xml` — it is not a page.

Google is verified differently and needs nothing in this repository. It uses a
**Domain property** (`sc-domain:stridebuddy.app`), proven by a DNS `TXT` record on
the Cloudflare zone, which is why it covers apex and `www` together while Bing's
covers only the URL it was added under.

**The two consoles are signed in under different identities.** Which one is which
is recorded in the planning repository at `Planning/ACCOUNTS.md`, deliberately not
here: **this repository is public**, and an address written into it is
permanently harvestable. Check there before assuming a console is reachable from
whichever account you happen to be signed in to — the *Import from Google Search
Console* path in Bing failed on 2026-08-12 for what was most likely this reason.

### IndexNow

[IndexNow](https://www.indexnow.org) lets a site tell search engines that a page
was added, changed or removed, so they crawl it soon instead of whenever they
next visit. Bing, Yandex, Seznam, Naver and the other engines that take part
share each ping. **Google does not take part**, so IndexNow adds to the sitemap
in Search Console and never replaces it.

**The key lives in `a7689d76cbf393f0b43d86b076b47f32.txt` at the site root**, served at
`https://stridebuddy.app/a7689d76cbf393f0b43d86b076b47f32.txt`.
The file holds exactly the key and nothing else, not even a newline. The key is
public on purpose: it proves we control the host, it is not a password. Like
`BingSiteAuth.xml`, it is not a page, so it stays out of `sitemap.xml`. Do not
move, rename or delete it. To change the key, replace the file and update `KEY`
in `indexnow.py` in the same commit.

**Run `indexnow.py` after a push to `main` that adds or changes pages**, once the
deploy is live (about a minute). Send only what changed; resending unchanged
pages wastes the site's crawl quota.

```sh
python3 indexnow.py /faq /it      # only these pages
python3 indexnow.py               # every URL in the live sitemap.xml
python3 indexnow.py --dry-run     # print the request, send nothing
```

It checks the live key file first, then prints the HTTP status. `200` and `202`
(key check still pending, usual on the first run) are success. `403` or `422`
means the engine could not fetch or match the key file.

**Cloudflare Crawler Hints is also on for the zone and does not conflict.**
Cloudflare sends its own IndexNow pings as a partner of the engines, with no key
file on our host, so our key is independent of it. It guesses from cache
signals when a page has likely changed, so it may ping late or not at all. The
script is the deliberate ping right after a deploy.

### State as of 2026-08-12

**Google: done.** The Domain property is verified, `sitemap.xml` is submitted, and
URL Inspection reports the homepage `indexed`.

**The site was never missing from Google's index.** That was this work's founding
assumption and it was wrong — the homepage has been indexed since **17 July**,
three weeks before 1.0.4 shipped. It was believed because a `site:stridebuddy.app`
search came back with nothing relevant, from a tool that silently ignores the
`site:` operator. **Check a claim like that against Search Console, which is
Google reporting on itself, rather than against a search box.**

Two things followed from reading the real report. Discovery names
`apps.apple.com` and `appagg.com` as referring pages, so the App Store listing
and the aggregators scraping it are what found the site — tracked as `GROW-010`.
And `Google-selected canonical: Inspected URL` means Google had already resolved
the homepage correctly on its own, so the canonical tag earns its place on the
legal pages and the `www` variants rather than here.

**Bing: verified** 2026-08-12 against `BingSiteAuth.xml`, after the *Import from
Google Search Console* path failed to find the property and the site was added
manually instead.

Bing's is a **URL property**, not a domain one, so unlike Google's it covers only
`https://stridebuddy.app` and not `www`. That is deliberate: a second property for
`www` would split the reporting rather than add to it, and the canonical tags
already point Bing at the apex.

The `www` → apex 301 is a Cloudflare redirect rule, live since 2026-10-24.

### Bing's "Alt attribute for images is missing" is wrong — do not fix it

Bing URL Inspection reports one instance of this on the homepage. It is the
phone bezel in the hero:

```html
<img class="phone-bezel" src="assets/iphone-17-black-bezel.png" alt="" aria-hidden="true">
```

`alt=""` is not a missing `alt`. It is the standards-required way to mark a
**decorative** image so assistive technology skips it, and `aria-hidden="true"`
says the same thing again. Bing's scanner counts empty alt as absent, which is a
common crawler false positive.

**Giving it descriptive text would be a regression, not a fix.** The bezel is a
frame drawn around a screenshot that already carries its own `alt`; describing it
makes every screen reader announce "iPhone 17 black bezel" over the hero. Leave
it empty. Every other `<img>` on the site has real alt text — that was checked on
2026-08-12, not assumed.

### Share image

`assets/og-image.png` is the link-preview card (`og:image`, `twitter:image`,
`summary_large_image`) on the homepage, FAQ, support, privacy and terms pages.
`assets/og-image-it.png` is the same layout with the Italian tagline *Il diario di
allenamento per l’atletica leggera* and the Italian `today_raw.png` and `review.png`
from `assets/screenshots/it/`; it is on `/it` and `/it/privacy`. It is
1200×630, built with Pillow from repo assets only: `stridebuddy_lockup.png`, the
tagline in SF Pro, and `today.png` in the bezel beside `review.png` on the
`--stage` panel. Like every page image, it is compressed once with `pngquant`
(`--quality=85-98 --speed 1 --strip`). Rebuild it when the lockup or those
screens change.

## Track tools

Free calculators and reference pages for track and field athletes, added on
2026-10-28 (`WEB-016` in `../Planning/BACKLOG.md`). They exist to be found:
by Google and by chatbots answering questions such as "rep pace calculator" or
"how far is lane 8". A competitor won those answers with about 90 tool pages
while this site had 7. Each page has to be genuinely useful on its own, and
each ends with an App Store call to action (`ct=website`).

| English | Italian | What it does |
| --- | --- | --- |
| `/tools/rep-pace` | `/it/strumenti/passo-ripetute` | Parses "6x200 in 27-28": pace per 100/400 m and km, volume, % of PB |
| `/tools/training-paces` | `/it/strumenti/ritmi-allenamento` | Printable table of rep times at 60–120% of PB pace |
| `/tools/race-predictor` | `/it/strumenti/previsione-tempi` | Riegel formula from one PB, or a personal exponent from two |
| `/tools/split-planner` | `/it/strumenti/passaggi-gara` | Lap and cumulative splits, even or with a fade, 400 m or 200 m track |
| `/tools/mile-converter` | `/it/strumenti/conversione-miglio` | 1500 m ↔ mile ↔ 1600 m, and 3000 m ↔ 2 miles ↔ 3200 m |
| `/tools/hand-timing` | `/it/strumenti/cronometraggio-manuale` | Hand time ↔ FAT estimate under three published conventions |
| `/tools/wind-adjustment` | `/it/strumenti/correzione-vento` | Still-air estimate for 100 m, 200 m and sprint hurdles (Moinat et al. 2018) |
| `/tools/combined-events` | `/it/strumenti/prove-multiple` | Decathlon, heptathlon and indoor points with the World Athletics formulas |
| `/tools/pace-converter` | `/it/strumenti/convertitore-passo` | Pace and speed in every unit, and marks in metres ↔ feet and inches |
| `/tools/hurdle-heights` | `/it/strumenti/altezze-ostacoli` | Reference tables: hurdle and steeplechase specifications by category |
| `/tools/lane-stagger` | `/it/strumenti/distanze-corsie` | Lap length per lane and staggers for 200, 400, 800 m and relays |

How every tool page is built, and what to keep true when editing one:

- **The page says something useful without JavaScript.** The results area is
  shipped already filled in for the default inputs, written by the tool's own
  `view()` function. When a tool's output or its default inputs change,
  regenerate that markup from `view()` and paste it in, or the page shows one
  answer before the script runs and another after.
- **Show the method.** Every calculator has "How it is calculated" with the
  formula, a worked example, its limits and its sources. Facts are taken from
  a cited source, never from memory. The race predictor says plainly that it is
  a formula, not the app's AI prediction.
- **Licensing.** Combined events points are computed from the formulas World
  Athletics publishes. The pages do not reproduce its scoring tables and say
  nothing that suggests endorsement.
- **Product claims stay true.** StrideBuddy does not log jumps or throws, so the
  combined events and marks converter calls to action talk about running only.
  Hurdle results are never turned into flat times (the wind tool returns a
  hurdles time for hurdles).
- **Pairs.** Each English page and its Italian page carry `hreflang` links to
  each other plus `x-default` to the English page, `sitemap.xml` repeats them,
  and each page's `FAQPage` JSON-LD matches its visible questions word for word.
- **Adding a tool** means: the English and Italian pages, a `tools/<name>.js`,
  a card on both hubs, both URLs in `sitemap.xml`, a line in `llms.txt`, and
  links from related tools.

## Running it

No build needed. Use `serve.py`, not `python3 -m http.server`:

```sh
python3 serve.py 8000
```

**The plain `http.server` 404s on every internal link.** Production strips the
`.html` extension, so the links, the canonical tags and `sitemap.xml` all use
`/support` rather than `/support.html`; `http.server` serves files literally and
finds nothing at that path. `serve.py` adds that one behaviour and nothing else,
so local matches production. It is a development tool and is never deployed.

## Design system

Colors, type, radius, and tone mirror `iOS/docs/DESIGN.md` and the app's Swift
design tokens (`iOS/StrideBuddy/DesignSystem/StrideBuddyColors.swift`): a neutral
off-white page (`#FAFAF9`) with white cards, ink text, the StrideBuddy red accent
(`#DB2412`), system-sans typography with tabular digits, and the app's 32px card
radius. Dark appearance is the app's: a black page with warm smoke cards, cream
ink and the lifted red.

Since the 2026-11-01 redesign the site also follows the app's raised surfaces
(`iOS/docs/UI_DESIGN_LANGUAGE.md` §2.2): every card stands on a 3px warm lip with a
soft shadow, chips on a 2px lip, and buttons are capsules that sink onto their lip
while pressed, the red primary on a 5px darker red lip with a red glow. Session
cards carry the app's illustrated category icon on its tinted square (neutral smoke
in dark). The final call to action, and the tool pages' `.app-cta`, are drawn as the
training page's red Log card with white buttons. **Light is the default.** Dark is used only when the visitor's device
asks for it through `prefers-color-scheme`; there is no toggle on the page. Do not
introduce a separate web palette — derive from those tokens.

The support, legal and campaign pages share `legal.css`, which uses the same
palette and raised cards (aligned 2026-11-01).

## App screenshots

The page uses real app screenshots exported with a transparent device frame:

| File | Screen | Used in |
| --- | --- | --- |
| `assets/screenshots/today.png` | Home (week strip, the picked day, Add session, Your qualities) | Hero front phone, Plan section (`#plan`), and the iPhone and web section (layered inside `assets/iphone-17-black-bezel.png`) |
| `assets/screenshots/review.png` | Season (the Plan page): days to the next race and this week | Hero cascade, Plan section (`#coach`) |
| `assets/screenshots/predictions.png` | 800m performance prediction sheet | Hero cascade, Race predictions section |
| `assets/screenshots/records.png` | Records / personal bests and training records | Hero cascade, Records section |
| `assets/screenshots/race_calendar.png` | Races page (upcoming races only) | Hero cascade, Races section |
| `assets/screenshots/session_track.png` | A logged 3x(300m + 200m) session | Features |
| `assets/screenshots/session_hurdles.png` | A logged hurdle session, 6 reps over 5 hurdles | Features |
| `assets/screenshots/coach_session.png` | Planned session detail | Session purpose section |

The site is dark only since 2026-12-18, like the app, so every screenshot is a dark
capture. The light captures that have no dark one yet (`central_log`, `central_plan`,
`log_strength`, `log_structured`, `volume`, `periodization`) left the page that day
and were moved to `assets/screenshots/old/2026-12-18-pre-dark/`.

Every file above is the composite: the raw screen scaled into the device frame,
with the area outside the phone transparent. `today.png` is the one exception.
The page layers the frame over it in CSS, so that file is the bare screen.

**The page files are downsized for loading speed:** composites and
`assets/iphone-17-black-bezel.png` are **1008×2061** (half of the 2015×4120
frame), and `today.png` is **900×1957**. The largest phone on the page is 320 CSS
pixels wide, so this is still about 3× on a retina screen. They are then
compressed with `pngquant` (`brew install pngquant`), which keeps transparency
and shows no visible difference at full zoom. Full size, the page images were
20.5 MB; downsized 7.4 MB; compressed 2.7 MB. The `_raw.png` inputs stay full
size and uncompressed. The `<img>` tags declare 1800×3680, which is the same
aspect at a smaller nominal size and only sets the intrinsic ratio.

Each screen also keeps its unframed capture beside it as `<name>_raw.png`. Those
are the inputs, not page assets: nothing links to them, and `.assetsignore`
keeps them off the live site. They exist so a frame change does not need the
screenshots retaken. Previous versions are archived
under `assets/screenshots/old/`, which is gitignored.

The captures come from the `AppStore/` workspace's capture simulator, using
its fictional diary. The current set is the dark 1.5.0 set in `../AppStore/approved/<locale>/`
(run `20261217T174320Z-7de2a4`, copied 2026-12-18); its `framed/`
files are already in the bezel, so they only need the downsize and `pngquant`
steps below. `capture --run RUN_ID --website` adds the planning tray and
the strength form, which only the website uses. The frame is applied by
`../AppStore/tools/bezel.py`, which measures the screen window out of the frame
image rather than assuming an offset:

```sh
~/.cache/stridebuddy-social/venv/bin/python ../AppStore/tools/bezel.py \
  assets/screenshots/central_log_raw.png assets/screenshots/central_plan_raw.png \
  assets/screenshots/coach_session_raw.png assets/screenshots/predictions_raw.png \
  assets/screenshots/log_strength_raw.png assets/screenshots/log_structured_raw.png \
  assets/screenshots/periodization_raw.png assets/screenshots/race_calendar_raw.png \
  assets/screenshots/records_raw.png assets/screenshots/review_raw.png \
  assets/screenshots/volume_raw.png --out assets/screenshots --strip-raw
```

**Do not pass `today_raw.png` to it.** That would write a framed `today.png` over
the bare screen the page needs, and the result is a phone drawn inside a phone.
`today.png` is a copy of `today_raw.png`.

`bezel.py` writes full-size 2015×4120 files, so downsize and compress
afterwards. The downsize step leaves files already downsized alone:

```sh
~/.cache/stridebuddy-social/venv/bin/python - <<'PY'
from PIL import Image
import glob
for p in glob.glob("assets/screenshots/*.png"):
    if p.endswith("_raw.png"): continue
    im = Image.open(p); im.load()
    size = {(1206, 2622): (900, 1957), (2015, 4120): (1008, 2061)}.get(im.size)
    if size:
        im.resize(size, Image.LANCZOS).save(p, optimize=True)
PY
for f in assets/screenshots/*.png; do
  case $f in *_raw.png) continue;; esac
  pngquant --quality=85-98 --speed 1 --strip --skip-if-larger --force --ext .png -- "$f"
done
```

Compress only freshly written files: running `pngquant` again on an already
compressed file loses a little more each time.

Keep the same aspect ratio and transparent device treatment when replacing them.

### Italian screenshots

`assets/screenshots/it/` holds the Italian set for `it.html`, made the same way from
`../AppStore/approved/screenshots/2026-11-01/it-IT/` (run `20261101T110200Z-3af38b`; `log_structured.png` is still from `20261024T103032Z-fb2147`): the same file
names, sizes and `pngquant` settings, with `_raw.png` inputs beside them. Run the
commands above from inside that folder. `central_plan.png` and `log_strength.png`
have no Italian capture: `../AppStore/tools/workflow.py` makes the `capture --website`
extras only for `en-US`, so `it.html` uses the English ones until Italian captures
exist. `periodization.png` is not on the page and has no
Italian copy here.

## Contact

`support@stridebuddy.app` is the support, legal, and privacy contact address.

## Spain Spanish and France French localization

Spanish for Spain is at `/es` and French for France at `/fr`. Apple's public France/Spain listings and the App Store Connect API verified iOS 1.3.1 as released on 2026-11-07, with EN, IT, ES and FR support (release timestamp 2026-11-06T19:19:51Z). The FAQ and its matching JSON-LD now name all four app languages. This verifies the iOS release; it does not establish the deployed Web client's language support.

| Surface | Spanish | French |
| --- | --- | --- |
| Home | `es.html` (`/es`) | `fr.html` (`/fr`) |
| FAQ | `/es/faq` | `/fr/faq` |
| Support | `/es/support` | `/fr/support` |
| Terms and AI disclosure | `/es/terms` | `/fr/terms` |
| Privacy | `/es/privacy` | `/fr/privacy` |
| Consumer health data privacy | `/es/health-data` | `/fr/health-data` |
| Track tools hub | `/es/tools` | `/fr/tools` |
| All 11 tools | `/es/tools/<English tool slug>` | `/fr/tools/<English tool slug>` |

The [legal writing guide](LEGAL_WRITING.md) records the voice, translation rules and wording examples for the Terms of Use and Privacy Policy. Since 2026-11-14, all four versions carry equal weight. Edit the English source and its Italian, Spanish and French counterparts in the same commit.

**Localized artwork:** `assets/screenshots/es/` and `assets/screenshots/fr/` hold the real localized captures from the dedicated screenshot workflow: `today`, `review`, `predictions`, `records`, `race_calendar`, `coach_session`, `volume`, `central_plan`, `log_strength`, `central_log` and `log_structured` in both languages. The homepages and their structured screenshot lists use these localized files. Each has a full-size uncompressed `_raw.png` input, excluded from publication by `.assetsignore`; served images use the same bare/framed sizes and one `pngquant --quality=85-98 --speed 1 --strip` pass as the existing locales. Image sheets and before/after crops of small text, gradients and shadows were visually inspected.

`assets/og-image-es.png` and `assets/og-image-fr.png` are 1200×630 localized share cards built from the existing lockup, paper/stage layout and current localized phone captures. Each new locale’s pages reference its own card. They were compressed once and visually inspected.

All eleven homepage screenshots now use real localized app captures in both languages; there is no English screenshot or social-card fallback on the Spanish/French pages. The final Spanish structured-form capture was retried with a longer settling delay, then inspected raw, framed and compressed, including before/after crops of text, gradients and shadows. Browser layout/interaction review remains separate from image review. Do not ship app-language availability claims before the matching iOS/Web release.

All language versions keep the existing first-party campaign-attribution script and App Store tokens. The four-language homepage menus carry an allowed campaign through the same `data-campaign-carry` mechanism. Legal and support pages link only to translations that exist. Original English/Italian page content remains intact; language alternatives, switch links and sitemap entries cover each real equivalence group.

Each new locale has 17 pages: its homepage, four FAQ/support/legal pages, the tools hub and all 11 tools. The calculators share the existing formulas and result templates. `tools/core.js` selects the primary page language, formats numbers for Spain/France and supplies 162 translated calculator strings per new language; original English/Italian selection stays in place. The rep parser accepts Spanish/French notation and decimal commas only on the new-locale path, keeping existing English/Italian comma-separated blocks intact. Static default result markup is localized too. Local Chromium QA rendered all 34 new-language pages at mobile/desktop widths in light/dark mode with no detected page overflow, broken images or clipped labels. Local links resolved and example calculator updates worked. The hurdle-reference pages load the same shared menu handler as the tools hub. A focused follow-up verified their keyboard/dismissal behavior in all four languages at both widths in light/dark mode, plus 40 typed decimal-comma versus decimal-point calculator cases with equivalent valid results. These checks do not establish native-language/legal sign-off or release readiness.

### Search copy maintenance

Homepage search/social titles describe the training-log use case in each language. The four homepages, FAQ answers and their structured data describe optional text/voice logging with consent, an internet connection and review before saving. Keep those claims consistent with the released app. `llms.txt` is a factual navigation aid; it does not guarantee chatbot inclusion. Multilingual indexing and measurement evidence is recorded in `../Planning/audits/2026-11-07-website-multilingual-search.md`.
