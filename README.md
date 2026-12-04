# 2nd Home Kitchen & Cakes — website

Marketing site for **2nd Home Kitchen & Cakes**, a Lagos-based catering and food services business. The site presents the company's services, full menu, sample corporate packages, prepared and frozen meal options, operating capacity and CAC registration, and gives visitors a quote request that hands off to WhatsApp or email.

Built from the company's corporate profile. Static HTML, CSS and JavaScript — no build step, no package manager, no JavaScript dependencies. The only external runtime assets are the Fraunces and Instrument Sans web fonts loaded from Google Fonts.

---

## Live deployments

| Environment | URL | Trigger |
| --- | --- | --- |
| Production (Vercel) | https://2nd-home-kitchen-cakes.vercel.app | Push to `main` |
| Staging (Vercel preview) | A new preview URL per push to `staging` (see the Vercel project dashboard) | Push to `staging` |
| GitHub Pages | https://dera-prog.github.io/-2nd-Home-Kitchen-Cakes/ | Push to `main` |

- **Vercel** builds the `web/` directory directly. The project has no framework and no build command; Vercel serves the files as-is.
- **GitHub Pages** is deployed through `.github/workflows/pages.yml` using the official Pages actions, publishing the `web/` artifact.
- Both production targets read from `main`, so a single push ships the same files everywhere.

Repository: https://github.com/Dera-prog/-2nd-Home-Kitchen-Cakes

---

## What's on the site

| Section | Anchor | Content |
| --- | --- | --- |
| Hero | `#top` | Positioning statement, headline, CTAs, quick stats (18+ years, 1,000-meal daily capacity, Alimosho base) |
| Ticker | — | Scrolling strip of service names (decorative, hidden from screen readers) |
| About | `#about` | Company story, registration context, four-part philosophy (quality, consistency, flexibility, hospitality) |
| Services | `#services` | Six service cards: corporate catering, daily staff meals, event & outdoor catering, buffet, delivery & bulk orders, prepared & frozen meals |
| Menu | `#menu` | Breakfast, lunch packages, Nigerian cuisine, dinner, small chops and desserts; opens the printed menu in a lightbox |
| Packages | `#packages` | Five sample corporate packages, including a custom option |
| Frozen meals | `#frozen` | Portioned ready-to-heat meals, storage and reheating guidance |
| Capacity & commitment | `#capacity` | 1,000 meals/day with stated caveats, Lagos coverage, service commitments |
| Quote | `#quote` | Three-step process and a quote form that opens WhatsApp or email pre-filled |
| Contact | `#contact` | Phone, email, address with Google Maps link, chief executive, CAC certificate summary |
| Footer | — | Brand, quick links, contact details, copyright year (set at runtime) |

A floating WhatsApp button and a skip-to-content link are present on every page.

---

## Repository structure

```
.
├── web/                          # the published site — this is the deployable output
│   ├── index.html                # entire page: markup, metadata, JSON-LD
│   └── assets/
│       ├── styles.css            # design tokens + all component styles
│       ├── app.js                # header, nav, reveal, lightbox, quote form
│       ├── favicon.svg           # burgundy/gold "2" mark
│       └── img/
│           ├── hero-portrait.jpg     # 1200×1400 — hero arch image
│           ├── corporate-meals.jpg   # 1200×900  — about section
│           ├── frozen-meals.jpg      # 900×900   — frozen meals band
│           ├── menu-card.jpg         # 1100×1650 — printed menu (card + lightbox)
│           └── og-image.jpg          # 1200×630  — social sharing card
├── .github/workflows/pages.yml   # GitHub Pages deployment
├── .gitignore                    # ignores Qoder preview descriptor, .vercel, OS files
└── README.md
```

Everything the browser needs lives inside `web/`. Keeping it in a single folder is what lets Vercel (root directory `web`) and GitHub Pages (artifact path `web`) publish identical content.

---

## Running locally

Serve the `web` folder over HTTP. Opening `index.html` directly with `file://` mostly works, but a local server matches production behaviour for paths and fonts.

```bash
python -m http.server 4173 --directory web
# then open http://127.0.0.1:4173/
```

Or with Node:

```bash
npx serve web -l 4173
```

No install, no compile, no watch mode. Edit a file and refresh.

---

## Editing guide

### Content

Most copy is plain markup in `web/index.html` — headlines, service descriptions, menu items, package blurbs and contact details. There is no CMS and no data file; edit the HTML and commit.

### Contact details appear in several places

Change these **together**, or the site will show inconsistent information:

| Detail | Locations |
| --- | --- |
| Phone / WhatsApp | header CTAs are anchors only; the number itself appears in the contact list, quote card, footer, WhatsApp FAB (`wa.me` link), JSON-LD `telephone`, and `PHONE` in `web/assets/app.js` |
| Email | contact list, quote card, footer, JSON-LD `email`, and `EMAIL` in `web/assets/app.js` |
| Address | contact section, footer, JSON-LD `address` |

Find them all at once with:

```bash
grep -n "8035734487\|nwogucynthia24\|Akindele" web/index.html web/assets/app.js
```

### Brand and design tokens

Colours, fonts, radius, shadow and easing are custom properties at the top of `web/assets/styles.css`:

```css
:root{
  --cream:#FBF6EC; --parch:#F4EADA;
  --burgundy:#56140F; --wine:#7B241C; --wine-deep:#400D09;
  --gold:#C08B2E; --gold-lt:#E3BA6E;
  --ink:#24140F; --muted:#6E5A4E;
  --font-display:"Fraunces",…; --font-body:"Instrument Sans",…;
  --wrap:1180px; --r:16px; --shadow:…;
}
```

Change a token once and it propagates through every section. Layout breakpoints are at **1080px**, **900px** (navigation switches to the mobile menu) and **620px** (single-column cards, stacked stats).

### Images

Photography was extracted from the company profile PDF. Each `<img>` carries `width`/`height` attributes that must match the real aspect ratio to prevent layout shift — update them if you replace a file. Keep the OG image at 1200×630.

### Quote form

The form in `#quote` (fields `qName`, `qPhone`, `qEmail`, `qService`, `qPeople`, `qDate`, `qNotes`) **stores nothing and posts nowhere**. On submit it:

1. Validates name and phone as required, and checks email format only if one is entered.
2. Composes a plain-text enquiry from the filled fields.
3. **Send on WhatsApp** opens `https://wa.me/<PHONE>?text=<message>` in a new tab.
4. **Send by email** opens a `mailto:` link with a subject and body pre-filled.

The visitor still has to press send inside WhatsApp or their email client. To change that behaviour (for example, a real form endpoint), replace the two click handlers at the bottom of `web/assets/app.js` and remove the "nothing is stored" note in the form markup.

---

## Deployment

### Vercel

| Setting | Value |
| --- | --- |
| Project | `2nd-home-kitchen-cakes` (owner `dera19`) |
| Root directory | `web` |
| Framework | None |
| Build command | None |
| Production branch | `main` |
| Deployment protection | Off (public site) |

Vercel is Git-connected: pushing to `main` creates a production deployment, and pushing any other branch (including `staging`) creates a preview deployment. The current preview URL is listed on the project's Deployments page; it changes with every build.

### GitHub Pages

`.github/workflows/pages.yml` runs on every push to `main` (and on manual dispatch):

1. Checks out the repo.
2. Configures Pages (`configure-pages@v5`).
3. Uploads `web/` as the Pages artifact (`upload-pages-artifact@v3`).
4. Deploys it (`deploy-pages@v4`).

Page source is **GitHub Actions** (not "deploy from a branch"). If the workflow fails, check that *Settings → Pages → Build and deployment → Source* is set to **GitHub Actions**.

### Branches

| Branch | Purpose | Deploys |
| --- | --- | --- |
| `main` | Production-ready code | Vercel production + GitHub Pages |
| `staging` | Pre-release review | Vercel preview |

Promote work by merging `staging` into `main`; both branches currently track the same commit.

---

## Accessibility and SEO

- Semantic landmarks (`header`, `nav`, `main`, `footer`), a skip link, labelled form controls, `aria-live` status messages, an accessible `<dialog>` lightbox and a mobile menu with `aria-expanded` state.
- Visible focus rings (`:focus-visible`) and a `prefers-reduced-motion` path that disables smooth scrolling; animation is CSS-only and reveal effects also work with JavaScript disabled.
- Colour pairs (burgundy on cream, cream on burgundy) are chosen for contrast; muted body text is darker than the background by a wide margin.
- Metadata: descriptive `<title>` and meta description, Open Graph and Twitter card tags, theme colour, SVG favicon, and a `FoodEstablishment` JSON-LD block with telephone, email, founder, address, cuisines and CAC credential.
- The canonical link, `og:url` and social image use absolute URLs pointing at the Vercel production domain. Update all three together if the primary domain changes.
- Images use descriptive alt text; the ticker and decorative SVG icons are hidden from assistive technology.

---

## Browser support

Modern evergreen browsers (Chrome, Edge, Firefox, Safari). The site uses CSS custom properties, `clamp()`, `min()`/`max()`, grid, `IntersectionObserver`, `<dialog>` and `backdrop-filter`. In browsers without `<dialog>` support the printed-menu button simply does nothing; all essential content remains reachable by scrolling.

JavaScript powers the mobile menu, scroll-reveal animation, the printed-menu lightbox and the quote handoff. The page still renders without it, but scroll-revealed sections stay hidden, so JavaScript should remain enabled for the full experience.

---

## Content provenance

All copy, figures, photography and the printed menu come from the company's corporate profile. Claims are limited to what the profile states:

- 18+ years of cooking experience; business name registered **22 October 2024**.
- CAC registration **8021855**; business activity: catering services.
- Stated production capacity of **up to 1,000 meals per day**, explicitly qualified as depending on menu, portions, schedule and logistics.
- No prices, testimonials, client logos, opening hours or delivery guarantees are published, because none were provided.

Update this README and the site if the company supplies those details.

---

## Business contact

**2nd Home Kitchen & Cakes**
7 Akindele Coker Street, off Liasu Road, Egbe-Ikotun, Alimosho, Lagos State, Nigeria
+234 803 573 4487 · nwogucynthia24@gmail.com
Chief Executive: Nwogu Cynthia · CAC 8021855

The site, imagery and written content are the property of the business and are published here for 2nd Home Kitchen & Cakes.
