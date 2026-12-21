# Rimebridge

[Game design guide](https://alexscg.github.io/gamedocs/) · [Documentation](https://alexscg.github.io/gamedocs/docs/) · [Interactive tools](https://alexscg.github.io/gamedocs/tools/)

This Docusaurus export contains editable source, the compiled site in `build/`, and the GitHub Pages workflow for **alexscg/gamedocs**. It uses `https://alexscg.github.io` and `/gamedocs/` by default. The site opens in dark mode.

![Rimebridge home page](preview/desktop.png)

## Build a fresh copy

Use Node.js 24 with npm, Git, and Bash or Git Bash with `unzip`. Check `node -v` for a version beginning with `v24.`. With nvm, use `nvm install 24` and `nvm use 24`. The workflow also uses Node 24.

Save the complete export in Downloads. Change the first line if your filename differs. Choose an unused folder under your home directory. The clone brings in the history of `main` and leaves the working directory empty. Your other checkout and any uncommitted work there stay separate.

```bash
ZIP="$HOME/Downloads/Rimebridge-Docs-Full.zip"
unzip -tq "$ZIP" &&
git clone --branch main --single-branch --no-checkout https://github.com/alexscg/gamedocs.git "$HOME/gamedocs-full" &&
cd "$HOME/gamedocs-full" &&
unzip -q "$ZIP" &&
npm ci &&
npm run verify &&
npm audit
```

The ZIP opens directly into the project root, including the hidden files. Run the command chain once. If the clone directory already exists, choose another unused name in both commands. To retry after extraction, stay in the extracted folder and run `npm ci && npm run verify && npm audit`. You can also build in any empty directory without Git by extracting the ZIP there and running the same npm commands.

`npm run verify` runs `npm run build` and then `npm run check`. The checks cover documents, formulas, local links and images, anchors, canonical URLs, the sitemap, the search index, the simulators, the two catalogs and design IDs. The build recreates `build/`. It uses the lockfile and package overrides supplied with this export. An audit reflects the registry at the time of the check. If the registry reports a new advisory, review the affected package before changing the lockfile.

## Preview locally

Run `node preview.mjs` from the project root. Open [http://127.0.0.1:3000/gamedocs/](http://127.0.0.1:3000/gamedocs/) and press Ctrl+C to stop. The included compiled website works with this command even before installing packages. Opening the HTML directly skips the base path.

See the [mobile](preview/mobile.png) and [documentation](preview/guide.png) layouts.

## Publish from the new clone

After the build passes, run the following in the same clone. Because the checkout started empty, stage the complete export before judging the changes. The first report includes generated assets. The second lists source changes, including any removed files.

```bash
git add -A &&
git diff --cached --shortstat &&
git diff --cached --name-status -- . ':(exclude)build/**'
```

Review the list. Old hashed files in `build/` are replaced when the site builds. Stop for any unexpected source deletions. In this fresh clone, you can recover an unrelated missing file with `git restore --source=HEAD --staged --worktree -- path/to/file`. If the staged diff is empty, there is nothing new to commit.

```bash
git commit -m "Rebuild Rimebridge docs and refresh dependencies" &&
git push origin main
```

In [Settings → Pages](https://github.com/alexscg/gamedocs/settings/pages), the source should be **GitHub Actions**. A push to `main` starts [Publish Rimebridge to GitHub Pages](https://github.com/alexscg/gamedocs/actions/workflows/deploy-pages.yml). Its build job installs the locked dependencies, rebuilds, checks the result, and uploads `build/`. Its deploy job publishes the artifact. Check that both jobs succeed for your commit, then open [Rimebridge](https://alexscg.github.io/gamedocs/) and search for `D36B` or open **Interactive tools**. You can also run the workflow manually on `main`.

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
| `docs/*.mdx` | 81 guide pages including the design log, recipes and balance tables |
| `sidebars.js` | Sidebar order and expandable categories |
| `src/pages/` and `src/components/Guide.jsx` | Landing page, topic links, tool directory and catalog downloads |
| `static/img/rimebridge.png` | Full-width village panorama |
| `src/css/` | Typography, responsive layouts and dark and light themes |
| `static/tools/` | Nine interactive HTML tools, shared styling and local D3 |
| `src/components/Simulator.jsx` | Expandable tool frame and theme synchronization |
| `src/theme/SearchBar/`, `scripts/prepare.mjs` | Local search and index generation |
| `static/Rimebridge-Machine-Catalog.pdf` | 31-page machinery catalog |
| `static/Rimebridge-Tools.pdf` | 27-page guide to ordinary tools |
| `scripts/check.mjs` | Internal paths, anchors, canonicals, sitemap, search targets, tools and design IDs |
| `docusaurus.config.mjs`, `preview.mjs` | Site origin, base path, navigation and local preview |
| `.github/workflows/deploy-pages.yml` | Build, validation and deployment |

Keep pages in the top level of `docs/`. Use double-quoted titles, unique slash-prefixed slugs and stable heading IDs. Register new pages in `sidebars.js`. Link to other MDX files with relative paths. Update the tables, interactive data and printable references together when a rule changes. The ordinary tools guide supports printing from its standalone page at `/gamedocs/tools/ordinary-tools.html`.

For a different host, set `SITE_URL` to its origin and `BASE_URL` to its mount path, including both slashes. Keep the same settings when building, checking and previewing. The default deployment has no external search dependency. All published design notes are visible to site visitors.
