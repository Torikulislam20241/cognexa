# Cognexa — AI Research Lab Website

A fast, fully responsive website for an academic AI research lab, built with
**React + Vite (JavaScript)**. Every team member has a dedicated profile page,
and adding a new member takes **one edit to one file**.

> Structurally inspired by the classic academic research-lab layout (sticky
> navbar → hero → section homepage → card-grid team → detail pages). All colors
> flow from CSS custom properties, so the whole site re-themes in ~8 lines.

---

## Quick start

```bash
npm install      # install dependencies
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # build for production → dist/
npm run preview  # preview the production build locally
```

Node 18+ recommended (built and tested on Node 24).

---

## Project structure

```
cognexa/
├── index.html               # HTML shell (fonts, favicon, meta)
├── vite.config.js           # base: './' → works on any static host
├── src/
│   ├── main.jsx             # entry — uses HashRouter (static-host safe)
│   ├── App.jsx              # all routes
│   ├── styles/index.css     # ← ALL styling + design tokens (:root)
│   ├── hooks/usePageMeta.js # per-page <title> + meta description
│   ├── components/          # Navbar, Footer, Layout, PageBanner, TeamCard, Icon
│   ├── data/                # ← EDIT CONTENT HERE (no components to touch)
│   │   ├── site.js          # lab name, contact info, socials, nav links
│   │   ├── team.js          # every member (drives team pages + profiles)
│   │   ├── research.js      # research areas + projects
│   │   ├── publications.js  # publications by year
│   │   └── news.js          # news items
│   └── pages/               # Home, About, Research, Publications, Team,
│                            #   AdminUnits, News, Contact, MemberProfile, NotFound
└── public/assets/img/       # logo.svg, hero.svg, team/ photos
```

**You almost never need to touch the components.** Day-to-day editing happens in
`src/data/*` (content) and `src/styles/index.css` (`:root` tokens for colors).

---

## Pages

| Route | Page |
|-------|------|
| `/` | Home — hero, what we do, highlights, team preview, latest news |
| `/about` | Mission / Vision / Motto, message from the PI, why join us |
| `/research` | Research areas + ongoing projects |
| `/publications` | Publications grouped by year (DOI links) |
| `/team` | Core team card grid (PI, Advisors, Investigators, RAs) |
| `/team/:slug` | **Individual member profile page** (the key feature) |
| `/administrative-units` | Dev / technical / admin unit card grid |
| `/news` | News list with in-page `#anchors` |
| `/contact` | Contact details + static form (mailto) + map |

---

## ➕ Adding a new team member (3 steps, one file)

Because profiles are data-driven, there is **no HTML template to copy**. Instead:

1. **Open `src/data/team.js`** and copy one existing member object.
2. **Paste it into the right group array** and edit the fields:
   - `slug` — unique, lowercase-hyphenated (this becomes the URL `/team/<slug>`).
   - `group` — the sub-heading they appear under (e.g. `"Research Assistants"`).
   - `unit` — `"team"` (Team page) or `"admin"` (Admin Units page).
   - `name`, `role`, `badge`, `affiliation`, `degree`, `bio`, `interests`,
     `education`, `publications`, `achievements`, `links`.
   - Delete any optional field/section that doesn't apply — it's simply skipped.
3. **Add their photo** to `public/assets/img/team/` as `<slug>.jpg`
   (600×600, square) and set `photo: "/assets/img/team/<slug>.jpg"`.
   Omit `photo` to keep the built-in placeholder.

That's it — the Team/Admin card **and** the full profile page at `/team/<slug>`
are generated automatically, with breadcrumb, back button, and prev/next links.

---

## Editing content

- **Lab name, contact, socials, nav:** `src/data/site.js`
- **Research areas & projects:** `src/data/research.js`
- **Publications:** `src/data/publications.js` (replace placeholders with real
  citations + DOI URLs — do not invent papers)
- **News:** `src/data/news.js`

## Re-theming (colors)

Edit the tokens at the top of `src/styles/index.css` under `:root` — change
`--primary`, `--accent`, etc. and the entire site updates. No hard-coded colors
live outside `:root`.

## Replacing placeholder images

- `public/assets/img/logo.svg` — lab logo (also the favicon)
- `public/assets/img/hero.svg` — homepage hero background. To use a photo,
  drop in `hero.jpg` and update the `url(...)` in the `.hero` rule.
- `public/assets/img/team/<slug>.jpg` — member photos (square, ~600×600)

---

## Wiring up the contact form (optional)

The contact form is static and opens the visitor's email client via `mailto:`.
To collect submissions directly, use [Formspree](https://formspree.io) or
Netlify Forms: replace the `onSubmit` handler in `src/pages/Contact.jsx` with a
`POST` to your form endpoint.

---

## Deploying (static hosting)

`npm run build` outputs a static `dist/` folder. Because the app uses
`HashRouter` and `base: './'`, it works on any static host **without** server
rewrite rules:

- **GitHub Pages:** push `dist/` (or use an action) — deep links work via `#`.
- **Netlify / Vercel:** build command `npm run build`, publish directory `dist`.
- **cPanel / shared hosting:** upload the contents of `dist/` to `public_html/`.

---

*All names, bios, addresses, and images in this repo are placeholders. Replace
them with your own original content (with each member's permission) before
launch. Nothing here is copied from any existing website.*
