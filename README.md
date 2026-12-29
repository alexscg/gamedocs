# Rimebridge

[Game design guide](https://alexscg.github.io/gamedocs/) · [Documentation](https://alexscg.github.io/gamedocs/docs/) · [Interactive tools](https://alexscg.github.io/gamedocs/tools/)

The Rimebridge Docusaurus project contains editable source, the compiled site in `build/`, and the GitHub Pages workflow for **alexscg/gamedocs**. It uses `https://alexscg.github.io` and `/gamedocs/` by default. The site opens in dark mode.

![Rimebridge home page](preview/desktop.png)

## Check the deployed version

Scroll to the footer of any guide page, the home page or the interactive tools directory. The release comes from `package.json`. The **Build** link opens the GitHub Actions run that produced the page. The seven-character commit link opens the corresponding source revision. A suffix such as `#42.2` identifies the second attempt of run 42. Each deployment gets its details from GitHub at build time, even when the release number stays the same. Compare the footer with the build job summary in [Actions](https://github.com/alexscg/gamedocs/actions/workflows/deploy-pages.yml).

The compiled preview in `build/` says **Local build**. GitHub Actions regenerates the website with the correct identifiers when you push. The build checks every page before uploading.

## Publish from your existing checkout

Start with a clean checkout of `main`. For the v1.4.0 to v1.5.0 update, merge the ZIP contents into the folder that contains `package.json`. Overwrite matching files and keep the rest of each folder, including the existing deployment workflow. Keep the ZIP outside your repository. Run the local rebuild below to clear obsolete generated assets before staging your changes.

Run these commands in Bash or Git Bash from the directory containing `package.json`.

```bash
git status --short --branch
git add -A
git diff --cached --stat -- . ':(exclude)build/**'
```

Check the branch, workflow and staged changes before you publish. Keep ZIP archives and personal files out of the commit.

```bash
git commit -m "Publish Rimebridge v1.5.0 guide reconciliation" &&
git push origin main
```

In [Settings → Pages](https://github.com/alexscg/gamedocs/settings/pages), the source should be **GitHub Actions**. A push to `main` starts [Publish Rimebridge to GitHub Pages](https://github.com/alexscg/gamedocs/actions/workflows/deploy-pages.yml). Check that the build and deploy jobs both succeed, then open [Rimebridge](https://alexscg.github.io/gamedocs/) and compare the footer with your commit. You can also run the workflow manually on `main`.

## Preview the included build

Run `node preview.mjs` and open [http://127.0.0.1:3000/gamedocs/](http://127.0.0.1:3000/gamedocs/). The preview needs no npm packages. Press Ctrl+C to stop it.

## Rebuild locally

Use Python 3.9 or later, Node.js 24 and npm in the updated checkout. Run the following commands from the project root.

```bash
npm ci &&
npm run verify &&
npm audit
```

The verify command runs `npm run build` followed by `npm run check`. The build replaces `build/` and keeps all editable content in the source directories. The audit checks the locked dependencies against the registry at the time of the check.

## Recipe explorers

- In **Gathering → Harvest explorer**, choose Copper ore and trace a route to Submarine. Switch between harvesting, manufacturing and construction without leaving the explorer.
- In **Items & recipes → Manufacturing explorer**, compare making every part with buying the seals and gaskets. The submarine example needs 15 trained skills from scratch, 12 with those two purchases and nine when buying all inputs.
- Look up `D49A` for the 23 approved Tier 3 components and 17 parts lists. The open `D49` entry covers the remaining decisions. Both explorers share the data in `static/tools/explorer-catalog.js` and the controls in `static/tools/explorer.js`.

## Inside the December 21, 2026 site

- Compare Standard runs, Artisan stage scores and automated output in **Manufacturing & quality**. Try a canoe with three Superior spruce boards at skill 100. Increasing stage one from 94% to 95% changes the result from Normal to Superior when the other two stages score 97%.
- In **Ordinary tools**, compare the five equipment levels for 31 activities across 25 professions. Select a tool for its recipe and payback, or save the 124 upgrades as CSV.
- In **Inventory & trade**, rearrange the pouch, then reorder the list to change the next spare. Read the rules for nearby trades, the Village Marketplace and the Global Marketplace.
- See the updated permanent machinery rules, automated grades and two printable catalogs. The machinery catalog covers 75 models.
- Search with Ctrl+K, ⌘K or /. Try `D36B`, `T126`, `P20`, `iron axe` or `steam harvester`. The design log keeps previous decision codes, playtests, future plans and history.

## Edit and verify

Use `npm ci` and `npm start` to edit locally. Stop the development server before building. Run `npm run build && npm run check` after changing the source. The build regenerates the search index, navigation icons, fonts and local D3 copy. Restart the development server after editing if you want to refresh its search index.

| Path | Contents |
| --- | --- |
| `docs/*.mdx` | 86 guide pages including the design log, recipes and balance tables |
| `sidebars.js` | Sidebar order and expandable categories |
| `src/pages/` and `src/components/Guide.jsx` | Landing page, topic links, tool directory and catalog downloads |
| `static/img/rimebridge.png` | Full-width village panorama |
| `src/css/` | Typography, responsive layouts and dark and light themes |
| `static/tools/` | Twelve interactive HTML tools, shared styling and local D3 |
| `src/components/Simulator.jsx` | Expandable tool frame and theme synchronization |
| `src/theme/SearchBar/`, `scripts/prepare.mjs` | Local search and index generation |
| `static/Rimebridge-Machine-Catalog.pdf` | 31-page machinery catalog |
| `static/Rimebridge-Tools.pdf` | 27-page guide to ordinary tools |
| `src/theme/Footer/index.jsx`, `scripts/build-info.mjs` | Release number, GitHub Actions run and commit links |
| `scripts/check.mjs` | Internal paths, anchors, canonicals, sitemap, search targets, tools, recipe totals and design IDs |
| `docusaurus.config.mjs`, `preview.mjs` | Site origin, base path, navigation and local preview |
| `.github/workflows/deploy-pages.yml` | Build, validation and deployment |

Keep pages in the top level of `docs/`. Use double-quoted titles, unique slash-prefixed slugs and stable heading IDs. Register new pages in `sidebars.js`. Link to other MDX files with relative paths. Update the tables, interactive data and printable references together when a rule changes. The ordinary tools guide supports printing from its standalone page at `/gamedocs/tools/ordinary-tools.html`.

For a different host, set `SITE_URL` to its origin and `BASE_URL` to its mount path, including both slashes. Keep the same settings when building, checking and previewing. The default deployment has no external search dependency. All published design notes are visible to site visitors.

## v1.5.0 · December 29, 2026

The audit JSON in static/data supplies the 614 working entries, 618 inventory items, 132 downstream bills and six D48 role approvals. Review S05 next. No S05 operator rule or Expedition map effect is assumed.

Before each build, scripts/sync.py updates the item catalog and the embedded simulator data. Keep operator benefits, model lifetimes and interface copy in their respective tool templates. The build uses the Python standard library. Set PYTHON to the interpreter path if necessary. Superseded tables remain in collapsed history sections and are omitted from default search. Design IDs retain their links.

After editing the production data or print sources, install Playwright for Python and its Chromium browser. Run npm run catalogs before npm run verify. Set CHROMIUM if using a system Chromium. The committed PDFs and their manifest let the normal site build verify both print catalogs without installing a browser. The release checks cover approved roles, recipe inputs, gathering probabilities, project gates, planner paths, the checklist and the built search index.

## v1.5.1 · Skill tree connector fix

Keep the original tree and its curved arrows. Project origins use the existing tile styling, and connectors are measured from each visible node face when the layout changes. No skills, requirements or recipes changed.

## v1.5.2 · Explorer connector fix

- Harvest, Manufacturing and Construction explorer arrows now attach to their existing source and destination cards.
- Responsive diagrams attach to the card or wrapped lane boundary without crossing captions. No changes to recipes, skills, or game rules.

## v1.5.3 · Skill catalog previews

- Separate catalog icons on all 32 skills and four Masteries open a compact preview and an expanded searchable catalog below the tree.
- Uses the shared generated explorer catalog, preserves skill selections and wires, and opens individual items in the existing explorer. Navigation explicitly has no recipe output.
