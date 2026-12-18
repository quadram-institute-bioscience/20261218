# UKRI One Health AMR Summit 2027 — website

A simple, accessible Jekyll site for the summit. Content is written in Markdown, and
dates, prices and deadlines are kept in plain YAML files, so the comms team can
update the site without a developer.

> Draft site. Event facts come from the expression of interest page. Links marked `"#"` in `_config.yml` (the Citizen Space form, registration) still need their real addresses.

---

## Everyday updates (no coding needed)

| I want to… | Edit this file |
|---|---|
| Move to the next phase (changes the main button and tracker) | `_config.yml` → `phase:` (`listen`, `plan`, `summit` or `follow`) |
| Change event dates, location or "Cost" line | `_config.yml` |
| Show or hide the banner at the top | `_config.yml` → `notice:` (use `""` to hide) |
| Add the Citizen Space form or registration link | `_config.yml` → `links:` |
| Add or change a deadline | `_data/key_dates.yml` |
| Add something to "What you can do now" | `_data/open_now.yml` |
| Edit "Three ways of working" or "Whose views we want" | `_data/formats.yml`, `_data/audiences.yml` |
| Add search synonyms (e.g. make "hotel" find "accommodation") | `assets/js/search.js` → `SYNONYMS` |
| Hide a page from search | Add `search: false` to the page's front matter |
| Change the menu | `_data/navigation.yml` |
| Post news | Add a file to `_posts/` named `YYYY-MM-DD-short-title.md` (copy an existing one) |
| Edit a page | The `.md` file with the same name, e.g. `attending.md` |

**Dates in the `_data` files must be in quotes, written as `"YYYY-MM-DD"`.** For a milestone with no date yet, use `date: ""` and `display: "To be confirmed"`.

### Things that update by themselves

- **"What you can do now" cards** disappear after their `closes` date.
- **"Coming up"** on the home page always shows the next five dates.
- **Key dates** that have passed are greyed out and marked "Done".
- **The countdown** shows days to go.

These are worked out when the site is built. The included GitHub workflow rebuilds the site every morning,
so they stay current.

---

## Search

Every page has a search box in the header, and `/search/` shows the results.

- `search.json` is the search index. Jekyll rebuilds it automatically every time the site builds,
  covering every page, news post and key date. **There is nothing to maintain**: new pages and
  posts become searchable as soon as they're published.
- `assets/js/search.js` runs the search in the visitor's browser. It uses no external service,
  sets no cookies and sends no data anywhere.
- Search matches the start of words ("regist" finds "registration"), shows the matching text
  highlighted, offers popular searches, and suggests the FAQs and contact email if nothing matches.
- Without JavaScript, the search page points people to the FAQs, key dates and contact email.

If the site grows past a few hundred pages, consider switching to [Pagefind](https://pagefind.app),
which builds a more powerful index after `jekyll build`.

---

## Run it on your computer

You need Ruby 3.x installed.

```bash
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000. Edits to pages show up when you refresh;
edits to `_config.yml` need a restart.

## Publish it

**GitHub Pages (recommended):** push this folder to a GitHub repository, then go to
Settings → Pages → Source → **GitHub Actions**. The workflow in `.github/workflows/pages.yml`
builds the site on every change and every morning.

**Anywhere else (Netlify, a UKRI server, etc.):** run `bundle exec jekyll build` and upload the
`_site` folder.

If the site lives in a sub-folder (e.g. `example.org/amr-summit`), set `baseurl: "/amr-summit"`
in `_config.yml`. Links typed directly in Markdown pages (like `/about/`) would then need
the prefix too. The simplest approach is to host the site at the root of its own domain.

---

## How it is built

```
_config.yml          Site settings and current phase
_data/               Dates, phases, formats, audiences, menu, open calls
_layouts/            Page templates: default, home, page, post
_includes/           Reusable blocks: header (with search box), footer, phase tracker, dates…
_posts/              News articles
assets/css/main.css  The only stylesheet (change the brand colour in --accent)
assets/js/search.js  Site search
search.json          Search index (built automatically)
search.html          Search results page
*.md                 One file per page
```

- No theme gem and no plugins: nothing to update or break. The only JavaScript is the search script.
- Designed to meet WCAG 2.2 AA, with a skip link, visible focus, semantic headings, accessible
  tables, a layout that works on mobile, and good colour contrast. Test with real users before launch.
- The expression of interest runs on Citizen Space and registration will run on its own platform.
  Put their links in `_config.yml` → `links:`.
