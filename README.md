# KoXu Agency website

A single-page site: everything lives in `index.html` (HTML, CSS and JavaScript in one file). No build step.

## Editing content

Open `index.html` and find the block marked `EDIT THESE` near the bottom, inside `<script>`:

- `CONFIG.sheetUrl` – the Google Apps Script web app URL (ends in `/exec`). Applications land in a Google Sheet, sorted into follower tiers. Setup steps are at the top of `google-sheet-script.gs`. Until it's set, the form shows a "not connected" message.
- `NICHES` – the niche list in the sign-up form.
- `CONFIG.email` and `CONFIG.social` – contact email and social links.
- `ROSTER` – the creators shown in the roster (handle, niches, bio, Instagram/TikTok links).
- `SERVICES`, `FAQ`, `VALUES` – service cards, FAQ questions and the scrolling ticker.

Page text (hero, About, section headings) is plain HTML higher up in the file.

## Previewing locally

Double-click `index.html` to open it in a browser. The form only sends once the site is hosted (GitHub Pages, Netlify, etc.).

## Working together

1. Both founders get push access to this repository (Settings → Collaborators).
2. Edit on github.com (pencil icon on `index.html`) or clone it and edit locally.
3. Commit; the hosted site updates automatically if GitHub Pages is on.

## Hosting with GitHub Pages

Settings → Pages → Source: "Deploy from a branch" → `main` / root. The site appears at `https://<username>.github.io/<repo>/` within a minute or two.
