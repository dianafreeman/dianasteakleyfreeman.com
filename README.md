# dianasteakleyfreeman.com

A portfolio site built as a miniature Chicago. The city is drawn in 3D with Three.js. Each building is a section of the site, and every page is also plain HTML at its own URL, so the content works without the 3D scene.

This file covers the basics for working on the code. The longer background is in [docs/city.md](docs/city.md) (what the city is and how it behaves) and [docs/architecture.md](docs/architecture.md) (how the code is arranged and why). Open items are in [TODO.md](TODO.md).

## Quick start

You need Node (a recent LTS) and Yarn 1 (classic).

```
yarn install          # install dependencies
yarn dev              # dev server at http://localhost:5173
yarn build            # static site in build/, then redirects into firebase.json
yarn lint             # prettier --check and eslint
yarn format           # prettier --write
yarn test:city        # build, then screenshots and checks in headless Chromium
yarn storybook        # component and 3D model stories at http://localhost:6006
```

There is no `.env` to set up. The site has no secrets. Settings that are not secret live in committed code (see Settings below).

## How it is built

- **SvelteKit** (Svelte 5) with `adapter-static`. Every page is prerendered at build time, so the output in `build/` is plain files.
- **Markdown** in `src/content/` is the single source of content. mdsvex compiles each file into a Svelte component.
- **Three.js** through **Threlte** draws the city. The scene code is in `src/lib/city/`.
- **Firebase Hosting** serves the site. GitHub Actions builds and deploys it.
- **Storybook** shows the reading components and the 3D buildings on their own.
- **Playwright** drives the visual checks in `tests/city/`.

The root layout (`src/routes/+layout.svelte`) mounts the city once and keeps it on every route. The URL leads and the city follows: when the route changes, the city flies to the matching building or opens the matching entry. Clicking in the city only calls `goto`, so the back button and deep links work.

## Folder map

| Path                         | What is there                                                                       |
| ---------------------------- | ----------------------------------------------------------------------------------- |
| `src/content/`               | All content: markdown entries by place, plus the JSON files that configure them     |
| `src/lib/content/`           | The content layer: reads the markdown, checks it, and answers "what is at this URL" |
| `src/lib/city/`              | The 3D city: building, running, camera, UI over the scene                           |
| `src/lib/components/`        | Svelte components for the pages: reading surface, forms, settings, SEO              |
| `src/lib/config.js`          | Non-secret site settings (the analytics id)                                         |
| `src/lib/settings.svelte.js` | The visitor's own settings (consent, motion, type), saved in the browser            |
| `src/routes/`                | SvelteKit routes. Most pages come from two dynamic routes, see below                |
| `static/`                    | Files served as-is: social preview images, the OpenDyslexic fonts                   |
| `stories/`                   | Storybook stories, in a tree that mirrors `src/`                                    |
| `tests/city/`                | The visual checks. Screenshots land in `tests/city/out/`                            |
| `scripts/redirects.mjs`      | Runs after the build and writes redirects into `firebase.json`                      |
| `docs/`                      | Design background and the code plan                                                 |

## Making changes

### Adding or editing content

Each place (building) has a folder under `src/content/`. An entry is one markdown file in the folder of the place that holds it. The file name is the URL slug.

```
src/content/library/eliza-therapeutic-ai.md   ->   /essays/eliza-therapeutic-ai
```

Frontmatter at the top of the file says what the entry is:

| Field                                               | Required | Meaning                                                                                         |
| --------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------- |
| `title`                                             | yes      | The title                                                                                       |
| `kind`                                              | yes      | One of the ids in `src/content/kinds.json`. Decides the place, the URL path and the button text |
| `summary`                                           | yes      | One or two sentences, at most 300 characters. Used in lists, the page head and search           |
| `date`                                              | no       | `YYYY-MM-DD`. Unordered entries sort newest first                                               |
| `order`                                             | no       | A whole number. Ordered entries come first, in this order                                       |
| `draft`                                             | no       | `true` hides the entry everywhere                                                               |
| `image`                                             | no       | A file name in `static/images/`, used for the social preview                                    |
| `link`                                              | no       | A full URL to the work itself, if it lives elsewhere                                            |
| `was`                                               | no       | Old paths that should redirect to this entry                                                    |
| `tags`, `venue`, `doi`, `citation`, `video`, `note` | no       | Extra details some kinds show. See `src/lib/content/schema.js`                                  |

The frontmatter is checked at build time with valibot (`src/lib/content/schema.js`). A wrong field, or a file in the wrong folder for its kind, fails the build with a message that names the file and the field.

The markdown body can import the reading blocks (points, quotes, figures, galleries, videos) from `$lib/components/reading`. Pictures shown in the body go next to the markdown in `src/content/<place>/images/` and are optimized at build time.

### The content configuration files

These JSON files in `src/content/` shape the whole site:

- **`kinds.json`**: the kinds of entry. Each kind says which place holds it, the first URL segment (`path`) or `top: true` for entries served at `/<slug>`, the label, the button verb, and the schema.org type for search.
- **`places.json`**: the buildings. Each place has an id, a nav label, a district, its position and size on the board, its colors, and a `stage`. Only places with `stage: "launch"` are open. The others stay dark, are not listed, and their entries have no pages. The open stage is set by `STAGE` in `src/lib/content/index.js`.
- **`districts.json`**: the four districts and their colors. The rail lists places by district.
- **`strings.json`**: every piece of site copy, from the site title and description to button labels and the text the city announces. Edit words here, not in components.

### Settings

- **Site settings** are in `src/lib/config.js`. Today that is the Google Analytics measurement id. Nothing is read from `.env`.
- **Visitor settings** are in `src/lib/settings.svelte.js`. The `SETTINGS` list is the one place that says what a visitor can change (analytics consent, reduced motion, dyslexia-friendly type). They are saved in the browser's localStorage and shown as switches by `src/lib/components/Settings.svelte`. The Configuration page at `/configuration` shows all of them.
- **Analytics** loads only after the visitor says yes. The code is `src/lib/analytics.js` and `src/lib/components/Analytics.svelte`.

### The city's look and layout

All the numbers someone might tune are gathered in a few files under `src/lib/city/`:

- **`plan.js`**: where everything is on the board. Streets, the river, blocks, the lake. Change a coordinate here and every module that places something follows.
- **`look.js`**: how the city looks and moves. Lights, highlight, blur, camera poses, shadow frequency.
- **`theme.js`**: the palette. Colors for roads, water, trees, and each place's walls.
- **`index.js`**: the list of what is built and in what order.

The dev panel edits lights and camera live, and copies the values as code to paste back into these files. Open any build with `?dev`. Details are in the [Dev panel](docs/city.md#dev-panel-dev) section of the city doc.

### Routes and URLs

Almost every page comes from two dynamic routes:

- `src/routes/[section]/+page.js` handles one segment: a kind's index (`/essays`), a place's page (`/library`) or a top-level entry (`/about`).
- `src/routes/[section]/[slug]/+page.js` handles an entry under its kind (`/essays/digital-self-care`).

Both ask `resolve()` in `src/lib/content/index.js` what a URL means, and list their own pages for prerendering from `paths()`. You rarely need to touch the routes. Add content and the pages appear.

`sitemap.xml`, `robots.txt` and `redirects.json` are prerendered endpoints under `src/routes/`.

### Redirects

Old addresses redirect in two ways. An entry's `was` field lists its former paths. The old index pages are in the `MOVED` list in `src/lib/content/index.js`. The build writes all of them into the `hosting.redirects` block of `firebase.json`, so do not edit that block by hand. It is overwritten on every build.

### Forms

`src/lib/components/Forms/` has a contact form and a feedback form. Each posts JSON to the `action` URL it is given. No action is set yet, so both report failure until one is.

## Checking your work

- **In the browser**: `yarn dev`, then open the site. `?dev` opens the dev panel. `?moment=drive-door` jumps straight to one scene of the experience (the list is in `src/lib/city/dev/moments.js`). `?reduce` starts with reduced motion.
- **Visual checks**: `yarn test:city` builds the site and drives it in headless Chromium at a desktop and a phone size. Screenshots go to `tests/city/out/` for you to look at. Some checks pass or fail (the ride offer, drawing only on change). Run a subset with `node tests/city/run.mjs shots perf` after a build.
- **Storybook**: `yarn storybook` shows each building, room, scenery piece and reading component on its own, with controls for its options.
- **Lint**: `yarn lint` must pass. It runs Prettier and ESLint over the whole repo.

More on each of these is under [Verifying visual changes](docs/city.md#verifying-visual-changes) in the city doc.

## Deploying

Deploys are automatic through GitHub Actions (`.github/workflows/`):

- A push to `main` builds and deploys to the live Firebase Hosting site.
- A pull request builds and deploys to a preview channel, and the action comments the preview URL on the PR.

Both need the Firebase service account secret that is already set in the repository settings. The Firebase project id is in `.firebaserc`.

## Code style

- Prettier settings are in `.prettierrc`: tabs, single quotes, no trailing commas, 100 columns.
- Use straight apostrophes (`'`) in copy and strings.
- Each Svelte component carries its own styles in its `<style>` block. Shared values (colors, type, z-index, motion) are in `src/lib/city/ui/tokens.css`.
- Words go in `src/content/strings.json`, not in components.
- The code is JavaScript with JSDoc types, arranged so a module-by-module TypeScript conversion can follow.
