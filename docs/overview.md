# Overview

## What the site is

A portfolio site built as a miniature Chicago, drawn in 3D and styled like an architect's model. Each building with content is a section of the site. Clicking a building flies the camera to its door, and the visitor steps into a room where the content sits as objects. Clicking an object opens it as a page.

Every page is also plain HTML at its own URL. The 3D scene is one way to reach the content, not the only one. Without WebGL, or without JavaScript, the site is still a readable set of pages.

## The stack

| Part                    | What it does                                                             |
| ----------------------- | ------------------------------------------------------------------------ |
| SvelteKit with Svelte 5 | The app. Every page is prerendered to static files with `adapter-static` |
| Markdown with mdsvex    | The content. Each file becomes a Svelte component at build time          |
| Three.js with Threlte   | The 3D city                                                              |
| camera-controls         | Dragging, zooming and the limits on the camera                           |
| valibot                 | Checks the content files at build time                                   |
| Firebase Hosting        | Serves the built files. GitHub Actions deploys                           |
| Storybook               | Shows buildings, rooms and page components on their own                  |
| Playwright              | Drives the visual checks                                                 |

## How a page loads

1. The HTML arrives prerendered: the rail with every place, and the page's text. A loading cover is up over the canvas area.
2. The page waits for the web fonts, because the building signs are drawn with them.
3. The Threlte canvas is created, and the city is built once from a single function. Every builder adds pieces to one shared list, and a merge pass folds the list into a small number of meshes.
4. The runtime loads: the modules that move the camera, open doors, build rooms and react to input.
5. The cover lifts once frames come steadily. A first visit gets the intro. A deep link goes straight to its place.
6. From then on, the URL leads and the city follows. A click in the city only changes the URL. The layout watches the URL and tells the city what to show. The back button and deep links work for free.

## Folder tree

```
src/
  content/            all content: markdown by place, plus places.json, kinds.json,
                      districts.json and strings.json
  lib/
    content/          reads and checks the markdown, resolves URLs
    city/
      plan.js         where everything on the board is
      look.js         how the city looks and moves
      theme.js        the palette
      index.js        builds the whole city, in order
      core/           Three.js helpers that know nothing about Chicago
      build/          builders: buildings, scenery pieces, rooms
      world/          places the builders' pieces on the board
      camera/         the two camera rigs and flights
      run/            behaviour: previews, doors, rooms, the frame, rides
      threlte/        the canvas and the Svelte glue around the scene
      ui/             the rail, intro, arrow pad, ride screens, the page frame
      dev/            dev panel, probe, moments, Storybook helpers
    components/       page components: the reading surface, forms, settings, SEO
    settings.svelte.js  the visitor's settings
    analytics.js      Google Analytics behind consent
    config.js         non-secret site settings
  routes/             a handful of files; most pages come from two dynamic routes
static/               served as-is: social images, the OpenDyslexic fonts
stories/              Storybook stories, mirroring src/
tests/city/           the visual checks
```

## Seven principles the code follows

1. **Content is markdown.** The city asks the content layer what exists. Nothing in the city hard-codes an entry.
2. **Builders are pure.** A builder takes a context and options and returns a group. It touches nothing when imported. The same function serves the city, Storybook and the tests.
3. **One plan, one look.** Every coordinate is in `plan.js`. Every tunable value for how the city looks and moves is in `look.js`.
4. **The URL is the state.** Which place is open and which entry is on screen come from the address.
5. **Real HTML first.** The rail, the places and every entry are prerendered. The canvas is decoration to assistive tools.
6. **Styles live with the component.** Shared values are CSS tokens. Nothing is keyed off classes on `<body>`.
7. **JavaScript now, with typed edges.** Content is checked by a schema. Exported shapes carry JSDoc types. A TypeScript conversion can go folder by folder.
