# Rimebridge

This repository contains the editable Docusaurus site and a compiled copy in `build/`. The illustrated home page spans the full window. Select **Explore the guide** to open the chapter sidebar or **Interactive tools** to start with a simulator.

![Rimebridge home page](preview/desktop.png)

## Preview the included site

Use Node.js 22 or newer. From the directory containing this README, run the following command.

```sh
node preview.mjs
```

Open [http://127.0.0.1:3000/](http://127.0.0.1:3000/) and press Ctrl+C in the terminal to stop the server. No package installation is needed to preview the prebuilt copy. Opening individual HTML files from disk bypasses the server and breaks site navigation.

You can also view the [phone layout](preview/mobile.png) or [documentation layout](preview/guide.png) as screenshots.

## What to try

- Search with **Ctrl+K**, **⌘K**, or **/**. Search for `D42B` to jump to a decision or `steam harvester` to find a recipe.
- Explore the skill tree. Switch to the project view, select skills and compare slot limits.
- In the skill planner, open **Machinery**. Explore 25 professions, each with three machine grades. Test builder and operator requirements independently.
- Compare extraction success, resource odds, earnings and Apparent Quality. In the land survey, change the number of completed projects.
- On the machinery catalog page, download the reference PDF or open a profession in the sidebar.
- Open **Design log** for decisions, playtests, future plans and history. The checkboxes record design status. Simulator changes are local to the current view.

## Edit and rebuild

Copy the extracted contents into your repository with `package.json` at the project root. The Node dependencies are pinned in the lockfile. For development, run the following commands.

```sh
npm ci
npm start
```

Stop the dev server before building. Use the following commands to regenerate the static site and verify local references, simulator files, search targets and section anchors.

```sh
npm run build
npm run check
```

| Where to edit | What it controls |
| --- | --- |
| `docs/*.mdx` | 80 guide pages, including balance tables, decisions and machine recipes |
| `sidebars.js` | Left menu order and expandable categories |
| `src/pages/index.jsx`, `src/components/Guide.jsx` | Landing page, illustration placement, topic links and tools |
| `static/img/rimebridge.png` | Full-width village panorama |
| `src/css/custom.css`, `src/css/guide.css` | Dark and light palettes, typography, mobile and desktop layouts |
| `static/tools/` | Seven standalone HTML simulators, shared styles, and their local D3 dependency |
| `src/components/Simulator.jsx` | Expandable tool frame with theme and size synchronization |
| `src/theme/SearchBar/`, `scripts/prepare.mjs` | Local search and index generation |
| `static/Rimebridge-Machine-Catalog.pdf` | Printable 31-page machinery catalog |
| `docusaurus.config.mjs` | Site origin, mount path, navbar and default theme |

Keep new pages in the top level of `docs/`. Follow the existing front matter with a double-quoted title and a unique slash-prefixed slug. Register the filename without its extension in `sidebars.js`. Link to MDX files by relative path. Keep explicit anchor IDs stable so other pages can cite rules and decision codes.

The search index, sidebar icons, font files and local D3 copy regenerate before start and build. Restart the dev server to refresh search after editing. The guide, simulator data and downloadable PDF are snapshots. When rules change, update the relevant tables and simulators together, and replace the PDF if the machinery catalog changes.

## Publish on your own host

Publish the **contents of `build/`** with a static host that supports directory indexes. Keep all subfolders, including `assets/`, `docs/` and `tools/`. The included build assumes the root path `/` and uses local preview metadata. Set your public origin before generating a deployment build to produce correct canonical links and a sitemap.

| Setting | Example | Meaning |
| --- | --- | --- |
| `SITE_URL` | `https://owner.example` | Your public origin without a trailing slash or repository path |
| `BASE_URL` | `/` or `/my-repo/` | Public path where the site is mounted |

For a host that builds from Git, set these two environment variables in the host's project settings. Use `npm ci && npm run build && npm run check` as the build command and `build` as the publish directory. No account-specific remote, Git workflow, or credentials are included.

For a repository subpath such as `https://owner.example/my-repo/`, set the variables in your shell before building. Substitute your own host and repository name.

**macOS or Linux**

```sh
export SITE_URL=https://owner.example
export BASE_URL=/my-repo/
npm run build
npm run check
node preview.mjs
```

**Windows PowerShell**

```powershell
$env:SITE_URL = "https://owner.example"
$env:BASE_URL = "/my-repo/"
npm run build
npm run check
node preview.mjs
```

Open the address printed by the preview command. Keep the same base path for the build, check and preview steps. To change back to a root deployment, use `/` as the base path and rebuild.

The website includes the full design log and balance assumptions. Anyone who can read the deployed site can access these sections. The site itself needs no external search service, ChatGPT session or game server. Links to the original reference games and other sources open external websites.
