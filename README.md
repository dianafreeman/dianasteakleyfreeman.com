# dianasteakleyfreeman.com

A portfolio site built as a miniature Chicago. The city is drawn in 3D with Three.js. Each building is a section of the site, and every page is also plain HTML at its own URL, so the content works without the 3D scene.

This file is the quick start. The [docs](docs/README.md) explain how everything works. Open items are in [TODO.md](TODO.md).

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

There is no `.env` to set up. The site has no secrets. Settings that are not secret live in committed code.

## How it is built

- **SvelteKit** (Svelte 5) with `adapter-static`. Every page is prerendered, so the output in `build/` is plain files.
- **Markdown** in `src/content/` is the single source of content. mdsvex compiles each file into a Svelte component.
- **Three.js** through **Threlte** draws the city. The scene code is in `src/lib/city/`.
- **Firebase Hosting** serves the site. GitHub Actions builds and deploys it.
- **Storybook** shows the reading components and the 3D buildings on their own.
- **Playwright** drives the visual checks in `tests/city/`.

The URL leads and the city follows. When the route changes, the city flies to the matching building or opens the matching entry. More in [docs/overview.md](docs/overview.md).

## Folder map

| Path                         | What is there                                                                       |
| ---------------------------- | ----------------------------------------------------------------------------------- |
| `src/content/`               | All content: markdown entries by place, plus the JSON files that configure them     |
| `src/lib/content/`           | The content layer: reads the markdown, checks it, and answers "what is at this URL" |
| `src/lib/city/`              | The 3D city: building, running, camera, UI over the scene                           |
| `src/lib/components/`        | Svelte components for the pages: reading surface, forms, settings, SEO              |
| `src/lib/config.js`          | Non-secret site settings (the analytics id)                                         |
| `src/lib/settings.svelte.js` | The visitor's own settings (consent, motion, type), saved in the browser            |
| `src/routes/`                | SvelteKit routes. Most pages come from two dynamic routes                           |
| `static/`                    | Files served as-is: social preview images, the OpenDyslexic fonts                   |
| `stories/`                   | Storybook stories, in a tree that mirrors `src/`                                    |
| `tests/city/`                | The visual checks. Screenshots land in `tests/city/out/`                            |
| `scripts/redirects.mjs`      | Runs after the build and writes redirects into `firebase.json`                      |
| `docs/`                      | How everything works, one topic per file                                            |

## Making changes

Read [docs/principles.md](docs/principles.md) first. It holds the standards every visible change is held to. Then open the doc for the part you are changing.

| To                                                   | Read                                                                    |
| ---------------------------------------------------- | ----------------------------------------------------------------------- |
| Add or edit an essay, article, project, talk or page | [docs/content.md](docs/content.md)                                      |
| Change a label, hint or announcement                 | [docs/content.md](docs/content.md#copy), [docs/voice.md](docs/voice.md) |
| Change the analytics id or a visitor setting         | [docs/ui.md](docs/ui.md#visitor-settings)                               |
| Move a street, change a light, recolor a building    | [docs/scene.md](docs/scene.md)                                          |
| Change how the camera, doors, rooms or rides behave  | [docs/runtime.md](docs/runtime.md)                                      |
| Change the rail, a dialog or how a page looks        | [docs/ui.md](docs/ui.md)                                                |
| Check an accessibility concern                       | [docs/accessibility.md](docs/accessibility.md)                          |
| Make the city faster                                 | [docs/performance.md](docs/performance.md)                              |
| See why a library was or was not used                | [docs/decisions.md](docs/decisions.md)                                  |

## Checking your work

 `yarn dev` with `?dev` opens the dev panel. `yarn test:city` takes screenshots and runs the checks. `yarn lint` must pass. The full list of query strings, checks and Storybook groups is in [docs/testing.md](docs/testing.md).

## Deploying

Deploys are automatic through GitHub Actions (`.github/workflows/`):

- A push to `main` builds and deploys to the live Firebase Hosting site.
- A pull request builds and deploys to a preview channel, and the action comments the preview URL on the PR.

Both need the Firebase service account secret that is already set in the repository settings. The Firebase project id is in `.firebaserc`.

## Code style

- Prettier settings are in `.prettierrc`: tabs, single quotes, no trailing commas, 100 columns.
- Use straight apostrophes (`'`) in copy and strings.
- Each Svelte component carries its own styles in its `<style>` block. Shared values are in `src/lib/city/ui/tokens.css`.
- Words go in `src/content/strings.json`, not in components.
- The code is JavaScript with JSDoc types, arranged so a module-by-module TypeScript conversion can follow.
