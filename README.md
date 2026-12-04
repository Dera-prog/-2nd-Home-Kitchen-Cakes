# 2nd Home Kitchen & Cakes — website

Lagos catering for corporate teams, events and private clients — Nigerian and continental meals, buffets, bulk deliveries and prepared meals, quoted per order.

A static, dependency-free site built from the company profile: services, the full menu, sample corporate packages, prepared and frozen meal options, capacity and CAC registration, with a quote request that pre-fills WhatsApp or email.

## Structure

```
web/                     the published site (this folder is what gets hosted)
  index.html
  assets/styles.css
  assets/app.js
  assets/img/            photography extracted from the company profile
  assets/favicon.svg
.github/workflows/       GitHub Pages deployment
```

## Deployments

| Environment | URL | Source |
| --- | --- | --- |
| Production (Vercel) | https://2nd-home-kitchen-cakes.vercel.app | push to `main` |
| Staging (Vercel preview) | created per push to `staging` | push to `staging` |
| GitHub Pages | https://dera-prog.github.io/-2nd-Home-Kitchen-Cakes/ | push to `main` |

Vercel builds the `web` directory of this repo; there is no build command.

## Run locally

```bash
python -m http.server 4173 --directory web
# open http://127.0.0.1:4173/
```

No build step, no package manager, no dependencies.

## Editing

- Copy and menu items live in `web/index.html`; menu data is plain markup, not a data file.
- Colours, type and spacing are CSS custom properties at the top of `web/assets/styles.css`.
- The phone number and email appear in the contact section, the footer and `web/assets/app.js` (quote form). Change all three together.
- The quote form stores nothing: it composes a message and opens WhatsApp or the visitor's email client.

## Contact

+234 803 573 4487 · nwogucynthia24@gmail.com
7 Akindele Coker Street, off Liasu Road, Egbe-Ikotun, Alimosho, Lagos State, Nigeria
CAC registration 8021855
