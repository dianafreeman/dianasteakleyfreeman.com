op# Code organization: the plan

Status: proposal, not yet applied. Background on what the city is and how it behaves is in [city.md](city.md); read that first. This document says how the code should be arranged so the city can keep growing: how content reaches it, how the scene is built and run, how styles are applied, and the order to get there in. Each step leaves a working site that can be looked at.

Decisions this rests on (settled on 2026-12-16):

- The city is the whole site. The pages in `src/routes/(site)/` and what only they use are retired once the rooms carry the content.
- Markdown in `src/content/` is the single source of content. The city reads it; it never defines it.
- Every place and entry exists as real HTML at a real URL. The scene is a way to reach it, not the only way.
- The code stays JavaScript for now, with boundaries a TypeScript conversion can follow module by module.
- Styles live with the component that uses them, over one shared token sheet.
- Lighting, look and camera values live in one place that the dev panel reads and writes.
- The random layout may shift once during the move, checked visually.
- Well-known libraries replace hand-written code where they fit; the list is in section 10.

## 1. Where the code is today

About 13,000 lines: 9,000 of city JavaScript and Svelte, 1,500 of city CSS, and 2,500 of the older site. The city works, and it is well commented. Five things make it harder to change than it needs to be.

**The city builds itself as its modules load.** Eleven modules under `city/` and `buildings/` add to the parts list the moment they are imported, and `main.js` imports them in a fixed order. Any module that imports one of them before that point changes the order, and with it every call to the shared `rnd()`, and with that the layout. The consequences run through the code: `app/load.js` exists so nothing imports the city early, the dev panel waits for it, Storybook needs `dev/stories.js` and `onBoard` to run builders without starting the city, `scenery.js` burns an `rnd()` and a `pick()` where Home replaced a two-flat, and the comments say "don't move this" in a dozen places.

**Behaviour sits in two large modules.** `app/experience.js` (1,100 lines) holds the city camera and its limits, the preview poses, previews, entering and leaving, rooms and their items, cards and pages, the welcome, hopping and the arrow pad, pointer handling, a drag-end workaround, ride hooks, resizing, the shadow schedule, the lake animation, the sign flicker, the drift and the frame loop. `app/ride.js` (500 lines) holds the offer, the key handling, the car and the train. Both fill in `act` at the bottom, so the page's components depend on both having loaded.

**Content comes from two places and copy from three.** The rooms read `content/entries.json`, hand-written summaries of work that also exists as markdown in `src/content/` with its own frontmatter, categories and tag metadata (`lib/markdown/`). Copy lives in `strings.json`, in `ride.json`, and as literals in components and in `experience.js` ("Back to the room", "Open", "Change view", "Looking at", "A full page for this opens here in the finished site"), against the one-strings-file rule in the voice guide. Each room builder hard-codes how many entries it shows (`entries.slice(0, 6)`) and draws its own placeholder pictures.

**Coordinates and look values are repeated.** The streets' positions appear in `terrain.js` (the dashes), `streetlife.js` (the signs), `traffic.js` (the lanes), `elevated.js` (the loop), `bridges.js` (the specs) and `ride.js` (`ROADS_X`, `ROADS_Z`). Light, highlight, blur, palette and camera values are spread over `core/scene.js`, `app/highlight.js`, `app/tiltshift.js`, `core/materials.js`, `core/windowmesh.js`, `buildings/signs.js` and `experience.js`, and the dev panel's Look section reaches into each. The phone breakpoint is 760 in most places and 700 in three.

**One global stylesheet.** `styles/app.css` styles every component through ids and classes, switched by classes the UI shell puts on `<body>`. Rules are overridden further down the same file (`#card` is styled three times, `.sign` and `.intro` twice), some rules are for things that no longer exist (`.crumb`, `.sign.lot`, `.kind`), and z-indexes are bare numbers from 2 to 60.

Smaller points that the plan also fixes: `core/three.js` spreads the whole `three` namespace into one object, which stops the bundler from dropping the classes the city doesn't use; focus moves by looking elements up by id from `experience.js` (`$('crumb')`, `$('pg-title')`); the intro and the ride offer trap Tab by hand; `GoogleAnalytics.svelte` still has its consent TODO; and the fonts come from Google.

## 2. Principles

1. **Content is markdown.** Places are described in one JSON file; what each holds is the markdown under it. The city asks the content layer; nothing in the city hard-codes an entry.
2. **Builders are pure.** A builder is `(ctx, options) => group`. It touches nothing at import, adds nothing to a scene, and reads randomness and materials from the context it is given. The same function serves the city, Storybook and any test.
3. **One plan, one look.** Every coordinate of the board is in `plan.js`; every tunable value of how the city looks and moves is in `look.js`.
4. **The URL is the state.** Which place is open and which entry is on screen come from the route. The scene follows the route; the back button works; analytics sees page views.
5. **Real HTML first.** The rail, the places and every entry are prerendered. The canvas is decorative to assistive technology and absent when WebGL is.
6. **Styles live with the component.** Shared values are tokens; cross-component state is read from the shared state, not from classes on `<body>`.
7. **JavaScript now, typed edges.** Content is validated by a schema at build time; exported shapes carry a JSDoc typedef; each module exports a small, named surface. Turning on `checkJs`, or renaming to `.ts`, can then go folder by folder.

## 3. The target tree

```
src/
  content/                       the single source of content (section 4)
    strings.json                 all copy, including the ride's
    places.json                  the places: building, rail text, footprint, facing, stage
    kinds.json                   the kinds: path segment, label, verb, which place holds it
    home/ workshop/ library/ theatre/ community/ services/ studio/
      *.md                       one entry each, frontmatter validated by the schema
  lib/
    content/                     the content layer: loads, validates and groups the markdown
      schema.js                  frontmatter and places.json schemas (valibot)
      index.js                   places(), kinds(), entries(by kind or place), entry(kind, slug), paths()
    settings.svelte.js           visitor settings: motion, descriptions, sound, consent, type
    analytics.js                 gtag with consent mode; page views on navigation
    components/                  site-wide pieces: Seo, Icon, forms and fields, ToggleSwitch
    city/
      index.js                   createCity({ renderer, content }) builds and returns the city
      plan.js                    the board: land, lake, river, streets, blocks, the L, stations
      look.js                    every tunable: lights, night, highlight, blur, palette, poses
      core/                      Three helpers that know nothing about Chicago
        three.js                 named re-exports from three and its addons
        rng.js                   named random streams
        context.js               the builder context: rng, materials, windows, parts, animators
        textures.js              procedural textures: brick, stone, paving, planks, grain...
        materials.js             the material cache, glow materials, scenery tint
        geometry.js              rbox, cyl, rounded boxes, world UVs
        windows.js               listed windows and the instanced meshes that draw them
        labels.js                canvas text, plaques, pediments
        merge.js                 the merge pass
        scene.js                 sky, evening and room lights, the environment map
      build/                     pure builders: (ctx, options) => group, built at the origin
        kit/                     twoflat, office, loft, tower, relief, waterTower
        landmarks/               cityHall, library, sears, hancock
        places/                  building (door, sign, lot per kind), theatreSign
        street/                  person, tree, streetLamp, streetSign, banner
        vehicles/                car, bus, sailboat, tourBoat, waterTaxi, lCar
        rooms/                   kit (shell, props, lamps), one module per room; loaded on entry
      world/                     assembling the city from the plan: each is (ctx) => handles
        terrain.js  blocks.js  elevated.js  bridges.js  traffic.js  streetlife.js
        districts.js  places.js  signs.js
      camera/
        rig.js                   camera-controls plus flights (as today)
        cameras.js               the two rigs, poses, limits, overview fit, view offset, lens
      run/                       behaviour, split from experience.js and ride.js
        state.svelte.js          ui, world, act, moment (as today)
        actions.js               assembles act from the modules below
        preview.js               looking at a place: previews, sticky focus, hop, arrow pad
        enter.js                 doors, the veil, going in and out, announcements
        room.js                  building a room, its items, cards and pages, hover
        welcome.js               the intro, first visit, replay
        input.js                 pointer kind, keyboard, the drag-end workaround
        highlight.js             the highlight and night (as today)
        tiltshift.js             the blur (as today)
        frame.js                 the frame: world clock, shadows, animators, what to draw
        rides/                   offer.js, drive.js, train.js, shared ride.js
      threlte/                   CityCanvas, CityFrames, CityScene, World, Picking, Labels
      ui/                        Svelte components, each with its own styles
        tokens.css  base.css
        CityShell.svelte  Rail.svelte  Intro.svelte  Page.svelte  Card.svelte
        HopPad.svelte  Shortcuts.svelte  Ride.svelte  Boot.svelte  Live.svelte
        mobile.js  cards.js  breakpoints.js
      dev/                       panel, probe, moments, stories helpers (as today)
  routes/
    +layout.svelte               the city shell: canvas, rail and overlays, on every route
    +layout.js                   prerender = true; loads places and entries for the rail
    +page.svelte                 /  nothing more: the city
    [section]/+page.svelte       a kind's index (/research), a place (/library) or a single page (/about)
    [section]/[slug]/+page.svelte  an entry (/research/mood-and-false-memory), in the Page panel over the city
    directory/+page.svelte       every place and entry as plain text, the no-3D view
    +error.svelte
```

`tests/city/` and `.storybook/` stay where they are. The `(site)` routes, `api/`, `lib/markdown/`, `stores/`, `app.css` and `styles/` go (section 12).

## 4. Content

### 4.1 One source

`src/content/places.json` keeps what it has: id, rail label, name, kind, footprint, height, color, facing, stage and district. It gains the `describe` fields from `.claude/artifacts/DESCRIPTION-PLAN.md` when those are written. It loses nothing else, because everything a place holds moves to markdown.

Each place has a folder of markdown files. Frontmatter is small and fixed:

```yaml
---
title: Mood and False Memory Creation of Negative Stimuli
kind: Research # the object type in the room and the verb on its button
date: 2014-11-21
summary: One or two sentences, shown in the rail, the card and the page head.
link: https://... # optional: the work itself, if it lives elsewhere
image: people-on-phones.jpeg # optional
order: 3 # optional: position in the room's spatial sweep
draft: false
---
```

`kind` is the join between content, URL and scene. The voice guide already lists the kinds and the verb each gets (Essay: "Read the essay", Research: "Read the article", Case study: "Read the case study", Talk: "Watch the talk", Poem, Résumé, Contact, About, Resource, Site page). A room builder asks the content layer for the entries of its place, grouped by kind, and gives each kind a prop: books for Research, manuscripts for Essays, screens for Case studies. The counts in the room come from the content, not the builder; a builder states how many of each kind it has room for and the content layer tells it how many there are.

The old `blog/`, `projects/`, `resources/` folders map onto places: essays and research into `library/`, code and experiences into `workshop/`, resources into `community/`, art into `studio/`, talks into `theatre/`. The three fixed Home items (about, résumé, contact) become `home/about.md`, `home/resume.md`, `home/contact.md`; the City Hall pages become `services/privacy.md`, `services/accessibility.md`, `services/feedback.md`, where the privacy policy already is markdown. `entries.json` is deleted once this is done.

### 4.2 The content layer

`src/lib/content/` is the only module that reads markdown. It uses Vite's `import.meta.glob` on `src/content/**/*.md`, validates every file's frontmatter against the schema at build time (a bad field fails the build with the file name and field), and exports:

```js
places(); // places.json, validated, in rail order
kinds(); // kinds.json, validated: path, label, verb, place
entries({ kind }); // or { place }: entries, drafts dropped, in order then by date
entry(kind, slug); // one entry: metadata plus its rendered body
paths(); // every URL to prerender, and the redirects, for the build
```

The rendered body is a Svelte component, so an entry can hold components (a video with captions, a citation block, a form). That is what `mdsvex` provides (section 10). The route files and the room builders both import from here, so the same list feeds the rail, the room and the page.

A JSDoc typedef on each exported shape, inferred from the schema, gives editor completion now and types later.

### 4.3 Copy

`strings.json` takes everything that is copy: the ride's strings (fold `ride.json` into it under `ride`), the literals listed in section 1, the arrow pad's labels, the card and page notes, the directory and no-3D wording the voice guide already specifies. Builders that draw words into textures (the frieze, the workshop sign, the station names, the Chicago street blades) read them from `strings.json` too, under `signs`.

### 4.4 Routes and URLs

The city lives in `src/routes/+layout.svelte`, so it is on every route and stays mounted while the visitor moves between pages. The route says what the city shows.

URLs are chosen for search and for people, not for the metaphor. Keywords in a path are a small ranking signal next to the title, the heading, the body and the links, but a descriptive path still reads well in a search snippet and a shared link, feeds the breadcrumb line under a result, and is the one thing that must never change later. So the first segment of a content URL is what the content is, never the building it is kept in.

| URL                                       | The page, as HTML                                    | What the city does                                |
| ----------------------------------------- | ---------------------------------------------------- | ------------------------------------------------- |
| `/`                                       | the rail                                             | the whole city                                    |
| `/research/mood-and-false-memory`         | the entry: head, body, link                          | enters the Library, opens the entry over the room |
| `/essays/digital-self-care`               | the entry                                            | enters the Library, opens the entry               |
| `/talks/<slug>`, `/projects/<slug>`       | the entry                                            | enters the Theatre or the Workshop, opens it      |
| `/research`, `/essays`, `/talks`, ...     | everything of that kind, with a description          | enters the place that holds it                    |
| `/about`, `/resume`, `/contact`           | the Home entries, at the addresses people expect     | enters Home, opens the item                       |
| `/privacy`, `/accessibility`, `/feedback` | the City Hall entries, at the conventional addresses | enters City Hall, opens the window                |
| `/library`, `/workshop`, ...              | the place: its description and everything it holds   | enters the room                                   |
| `/directory`                              | every place and entry as plain text                  | shows the city behind, nothing else               |

`kind` does the work. `src/content/kinds.json` lists each kind once: its path segment (`research`), its label (`Research`), its verb from the voice guide (`Read the article`) and the place that holds it (`library`). An entry's URL is its kind's segment and its slug; its room is its kind's place. The six single pages (about, résumé, contact, privacy, accessibility, feedback) are kinds with one entry, served at the top level by their slug.

In SvelteKit this is three route files: `[section]/+page.svelte`, which the content layer resolves to a kind's index, a place's page or a single top-level entry; `[section]/[slug]/+page.svelte` for entries, where the section must be a kind; and `directory/`. `+layout.js` lists every path for the prerenderer from the content layer, so nothing depends on the crawler finding links.

The layout watches `page.params` in an `$effect` and calls `act.enter` and `act.openItem`; the city, when the visitor clicks a door or an item, calls `goto` and lets the effect do the rest. One direction of control, so the back button, deep links, prerendering and analytics all come for free. Rail entries are real `<a href>` links with the same look, which is also what makes the rail work without JavaScript.

What each page carries for search, all from frontmatter through `Seo.svelte`: a title in the form "Entry title · Site name", the summary as the description, Open Graph and Twitter tags, a canonical link, and JSON-LD (`Article` for essays, `ScholarlyArticle` for research, `VideoObject` for talks, `Person` on the About page). A build script writes `sitemap.xml` and `robots.txt` into `static/` from the same list the prerenderer uses. Place pages and the directory are indexable; they are different lists, not duplicates.

The old URLs (`/blog`, `/projects/science`, `/posts/digital-self-care`) get 301 redirects in `firebase.json`'s `hosting.redirects`, generated by the same build script from a `was:` field in frontmatter (one or more former paths) plus a fixed list for the old index pages, so a moved entry can't be missed. This is the TODO's "write redirects for existing URLs". The old category paths are close to the new kind paths (`/blog` to `/essays`, `/projects/science` to `/research`), which is a sign the kind scheme is the natural one for this content.

### 4.5 No WebGL

When `CityCanvas` can't get a WebGL context, or the boot fails, the shell sets `ui.flat`. The rail stays, the page content renders as a document instead of a panel, the canvas region is removed, and the "No 3D available" line from the voice guide shows once. Because every route is real HTML, nothing has to be built for this path; it is the site with the picture turned off.

## 5. The scene

### 5.1 Building the city once, from a function

`src/lib/city/index.js` replaces `main.js` and its import list:

```js
export const createCity = ({ renderer, content }) => {
	const ctx = createContext({ renderer, look, plan });
	const handles = {
		...terrain(ctx),
		...blocks(ctx),
		...elevated(ctx),
		...bridges(ctx),
		...traffic(ctx),
		...streetlife(ctx),
		...districts(ctx),
		...places(ctx, content.places()),
		...signs(ctx)
	};
	windows(ctx); // draws every listed window as instanced meshes
	merge(ctx); // folds the parts list by material
	return { scene: ctx.scene, parts: ctx.parts, handles, dispose: ctx.dispose };
};
```

The order is still written down, but it is a list of calls in one place rather than a property of the import graph, and nothing happens until the Threlte canvas has a renderer and calls it. Importing a `world/` or `build/` module does nothing, so the dev panel, Storybook and tests can import freely. `app/load.js` and `loaded` go away.

**The builder context** (`core/context.js`) is what every builder receives. It carries what today is module-level and global: the material cache and the room-owns-its-materials switch (`ctx.own()` returns a child context whose materials are the room's), the window list, the parts list, the scenery material set, the glow material set, and the random streams. Nothing reaches for these through imports any more.

```js
/** @typedef {ReturnType<typeof createContext>} BuildCtx */
const twoflat = (ctx, { w, d, h, color, scenery = false, front = true, litP, door } = {}) => {
	const g = new Group();
	const m = ctx.mat(color, scenery ? {} : { tex: texFor(color) });
	ctx.box(g, w, h, d, m, 0, 0, 0, { r: 0.06, scenery });
	...
	ctx.window(g, { p: V(bx, wy, d / 2 + 0.225), ry: 0, sx: 0.3, sy: 0.42 });
	return g;
};
```

Two changes to the builders themselves, both small and both repaid many times:

- **Build at the origin, front to +z.** Today the kit builds in world coordinates and `turned()` spins the result and hand-moves its windows. With builders at the origin, the caller sets `group.position` and `group.rotation.y` and the context's `place(group, { x, z, ry })` records the windows in world space from the group's matrix. `turned`, `turnPoint`, `windowsInto` and the two builder signatures all disappear; one shape of builder serves everything, which is what the Storybook stage already assumes.
- **Named random streams.** `ctx.rng('blocks')` gives a stream seeded from the name, so each module draws its own numbers and the order modules run in no longer matters. The lit-or-dark choice stays positional (`hashAt`) as now. This is the step that shifts the layout once; after it, moving code never does.

**Handles, not exports.** What the runtime needs later (each place's door, hinge, spotlight and glow materials; the movers and the train; the bridges; the lake; the signs) comes back from `createCity` as `handles` instead of being imported from the module that happened to make it. `run/` modules take `handles` once, at start.

**Animators.** A `world/` module that moves something registers it: `ctx.animate((dt, now) => ...)`. Terrain registers the waves and the foam, traffic the movers and the clouds, bridges their leaves, signs the flicker and the flag. `run/frame.js` runs the list with the world clock. The frame loop stops knowing about `lakeGeo.attributes.position`.

### 5.2 Lighting and look

`look.js` is the one file to open when the city looks wrong. It holds, as plain objects with a comment each: the sky gradient; the evening lights (`sky`, `sun`, `fill` colors and intensities and the sun's shadow box); the room lights; `NIGHT` and `HL` from `highlight.js`; `TILT` from `tiltshift.js`; the palette `PAL`, the stone hues and the window colors; the spotlight specs; the door and highlight colors; the camera poses (`OVERVIEW`, `OPENING`, the per-place `PV`), the rig limits, the drift (`IDLE`, `DRIFT`, `SWAY`), the flight durations and the pixel-ratio cap. `core/scene.js` builds lights from it; the dev panel's Look section binds to it, and "Copy values" writes out the same shape so a tuned look can be pasted straight back. Values that are a property of the board (a street's x) are not look; they are plan.

`plan.js` holds the board: `LAND`, the lake, the river and the South Branch, the street grid (`STREETS = { state: -4, michigan: 3, lakeShore: 5.8, lake: -2.2, randolph: 3.5, cermak: 11.85, ... }`), the blocks (`pads`), the L loop and its stations, the bridge sites, and helpers (`curbOf`, `onRoad`) that today live in `ride.js`. Every module that places something reads its coordinates from here, so moving a street moves its dashes, its signs, its lanes, the L over it and where a drive can go.

`core/materials.js` splits along the seams it already has: `textures.js` (the procedural generators, including the rooms' planks and plaster that are now patched into `TEX` from `rooms/kit.js`), `materials.js` (the cache, `glowMat`, the scenery tint), `geometry.js` (`rgeo`, `rbox`, `cyl`, `worldUV`) and `windows.js` (the list and the instanced meshes, merging `windowmesh.js` and `city/windows.js`). Each is under 200 lines with one job.

`core/three.js` becomes named re-exports (`export { Group, Mesh, ... } from 'three'`) and the add-ons the city uses. Builders import what they use by name. The bundler can then drop the parts of three the city never touches.

### 5.3 Running the city

`experience.js` and `ride.js` split along the lines the TODO already names. Each module takes `{ handles, cameras, ui, world }` once and exports named functions; `run/actions.js` collects them into `act`. Line numbers are as of 2026-12-16.

| Module              | Owns                                                                                                                                | From today                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `camera/cameras.js` | the city and room rigs, poses, limits, `fitOverview`, view offset, `lens`, `resize`                                                 | experience.js 44 to 96, 835 to 901, 999 to 1015 |
| `run/preview.js`    | `startPreview`, `endPreview`, `commit`, sticky focus, `pickPlace`, `pointPlace`, `missPlace`, `hop`, `neighbor`, the pad, the drift | 125 to 194, 666 to 832, 1045 to 1060            |
| `run/enter.js`      | `enter`, `goInside`, `leaveRoom`, the veil, the door animation, arrival and leaving announcements                                   | 364 to 411, 501 to 533, 952 to 958              |
| `run/room.js`       | building and disposing a room (lazy import of its builder), items, hover paint, previews, `focusItem`, cards, pages and their rects | 196 to 362, 412 to 500, 633 to 664              |
| `run/welcome.js`    | `openWelcome`, `closeWelcome`, `replayIntro`, `start`                                                                               | 546 to 618                                      |
| `run/input.js`      | pointer kind, Escape and arrow keys, the drag-end workaround                                                                        | 108 to 121, 619 to 631, 726 to 754, 811 to 820  |
| `run/frame.js`      | the world clock, the shadow schedule, animators, highlight, the reduced-motion skip, what to draw                                   | 903 to 1065                                     |
| `run/rides/`        | `offer.js` (hops, the ask), `drive.js`, `train.js`, `ride.js` (shared begin, finish, keys, HUD)                                     | ride.js                                         |

Room builders load on first entry (a dynamic `import()` of `build/rooms/<id>.js`), which takes them and their textures out of the main bundle (a TODO item) and out of any build order. A room is disposed as today; `ctx.own()` makes "what belongs to this room" explicit instead of comparing against shared caches.

The Threlte layer (`threlte/`) keeps its current shape: `CityCanvas` makes the renderer and calls `createCity`; `CityFrames` runs `frame` and draws; `CityScene`, `World`, `Picking` and `Labels` mount parts, pointer events and signs. `Picking` and `Labels` read the places from `handles` instead of importing `contentGroups`.

## 6. UI and styles

**Tokens, base, scoped.** `ui/tokens.css` defines the custom properties: the ink and panel colors, the single warm accent (`--warm: #ffd9a0`, `--warm-glow: #ffb860`), the overlay darks, the type scale and family, the z-index scale (`--z-labels`, `--z-pad`, `--z-rail`, `--z-ride`, `--z-page`, `--z-dialog`, `--z-boot`), durations and easings. `ui/base.css` has the reset, `body`, the visually-hidden class, the focus ring and the canvas stage. Everything else moves into the `<style>` of the component it belongs to; the 1,500-line sheet is deleted when the last rule has a home. Rules that today key off `<body>` classes (`intro-on`, `riding`, `data-mode`) become each component reading `ui` and binding its own class: `Labels.svelte` hides itself while `ui.riding`, the rail fades while `ui.introOn`. `CityShell.svelte` (today's `CityUI`) stops writing body classes.

**One breakpoint.** `ui/breakpoints.js` exports `MOBILE = 760`; the CSS uses `(max-width: 760px)` everywhere, and the three 700s in `experience.js` become `ui.mobile`.

**Native dialogs.** The intro, the ride offer and the page use `<dialog>` and `showModal()`. The browser traps focus, handles Escape and makes the rest inert; the hand-written Tab handlers and `inert` toggles go. The theatrical styling stays; `::backdrop` takes the radial gradient.

**Focus follows state.** A component that should take focus when it appears does so in its own `$effect` (the room title when `ui.mode` becomes `room`, the page title when `ui.page.full`). `experience.js` stops looking elements up by id.

**Icons.** The arrow pad, the ride offer and the shortcuts inline eight SVG paths. One `Icon.svelte` with a path map (the pattern `lib/components/Icon.svelte` already uses) replaces them; no icon library is needed for eight glyphs.

**Prerendered rail.** The rail lists places and, for a place route, its entries, from the content layer at build time, so every title is in the HTML before the city loads and the phone card sheet has its text from the first paint.

## 7. Accessibility

- Function stays in HTML: the rail, pages, the directory, settings and the live region. The canvas is `aria-hidden`. Nothing essential exists only in the scene (the constraint in the description plan).
- `describe` fields go into `places.json` and frontmatter as the plan specifies; the rail's "Look closer" section, the per-object line and the arrival announcements read them. The library is the prototype.
- `lib/settings.svelte.js` (runes) replaces `stores/SettingsStore.js`: reduced motion override, scene descriptions (Off, Brief, Detailed), ambient sound, analytics consent, dyslexia-friendly type, light or dark. City Hall's Accessibility and Privacy entries render the controls as components inside their markdown.
- A focus-only skip link at the top of the shell: "Skip to the list of places", and the descriptions link from the plan.
- Reduced motion stays architectural: flights jump, the drift is off, frames draw only on change.

## 8. Analytics

Google Consent Mode, the basic implementation: the gtag script is not loaded until the visitor says yes. Nothing is sent before that, not even the cookieless pings the advanced implementation sends while consent is denied. The site is "low tracking" by construction, and no vendor code runs for a visitor who never answers.

One `Analytics.svelte` in the root layout, with `lib/analytics.js`:

- Consent is a visitor setting (`settings.svelte.js`), `null` until answered, stored with the other settings on this device. The control is the Privacy entry at City Hall, which is also the TODO's "item-specific consent". No banner: the Privacy page and the rail's Contact and Privacy links are where it lives, and the voice guide's "Saved on this device" is the confirmation.
- When consent is `granted`, the component inserts the gtag script and calls `gtag('consent', 'default', ...)` with `analytics_storage: 'granted'` and the ad signals `denied`, then `config` with the measurement id and `send_page_view: false`.
- `page_view` is sent from `afterNavigate`, so entries opened over the city count as pages at their own URLs.
- Withdrawing consent sets the Google cookies to expire and stops sending; the script is not loaded again on the next visit.

No library is needed. Partytown (section 10) is unnecessary in this mode: for most visitors the tag never loads, and for those who consent it loads after their choice, not in the first paint.

## 9. Performance

What the structure changes buys, beyond what [city.md](city.md#performance-fixes-in-plain-terms) already lists:

- Named imports from `three`, so unused classes leave the bundle.
- Rooms, their props and textures load on first entry, not with the city.
- Content is prerendered HTML, so the page is readable while the city builds; the boot cover covers the canvas region, not the document.
- Fonts are self-hosted and preloaded (`@fontsource`), so the sign textures stop waiting on Google.
- Dev code (`dev/`, the probe, the ride's test hooks) is only ever reached through dynamic imports behind `?dev` and `?perf`, so the production bundle contains none of it (the TODO's "keep the ride test hooks out of production builds").
- `BatchedMesh` is the right tool for the TODO's "instance the repeated street pieces" (trees, lamps, people): one draw per material with per-piece matrices, and pieces can still move. The merge pass stays for everything else.
- Entry images go through `@sveltejs/enhanced-img` for sizes, formats and lazy loading (the TODO's blurred lazy loading).
- `rollup-plugin-visualizer` in dev dependencies, run by hand, to see what the bundle holds before and after each step.

## 10. Libraries

Open to well-known tools wherever they replace code. The rule applied: adopt when the library is the standard answer in this stack and removes code the site would otherwise maintain; evaluate when it might change the look or the performance; skip when the code it would replace is already smaller than the dependency.

**Adopt**

| Library                                                                               | Replaces                                                                                          | Why                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mdsvex`                                                                              | `lib/markdown/` (gray-matter, marked, the metadata decorator), the `api/v2` routes, `response.js` | The standard markdown preprocessor for SvelteKit. Each `.md` becomes a module with `metadata` and a component, loaded with `import.meta.glob`; components can be used inside an entry (a captioned video, a citation, a form). Check the installed release against Svelte 5 when adopting (0.12 and later work). |
| `valibot`                                                                             | hand-written assumptions about `places.json` and frontmatter                                      | A schema a few kilobytes in size; validates content at build time with a clear message, and its inferred types are the TypeScript types later.                                                                                                                                                                   |
| `@fontsource/instrument-sans`, `@fontsource-variable/fraunces`, `@fontsource/poppins` | the Google Fonts links and the font wait in `CityPage.svelte`                                     | Self-hosted fonts as npm packages, imported in CSS, preloaded. A TODO item and a known debt in city.md.                                                                                                                                                                                                          |
| `@sveltejs/enhanced-img`                                                              | the `lazyImage` action and hand-sized image variants in `static/images`                           | Official; generates sizes and formats at build time, lazy by default.                                                                                                                                                                                                                                            |
| `svelte/easing`, `svelte/motion`                                                      | the duplicated `ease` in `rig.js` and `experience.js`                                             | Already installed. `cubicInOut` is the curve in use; `Tween` can drive scalar fades (the veil, the dusk).                                                                                                                                                                                                        |
| `<dialog>`                                                                            | the Tab traps in `Intro.svelte` and `Ride.svelte`, the `inert` toggling                           | Built in; see section 6.                                                                                                                                                                                                                                                                                         |
| `BatchedMesh` (three)                                                                 | nothing yet; for the street-piece instancing TODO                                                 | Already installed; see section 9.                                                                                                                                                                                                                                                                                |

**Evaluate** (try on a branch, look, decide)

| Library                                               | For                                                                                             | The trade                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `postprocessing` (pmndrs)                             | `run/tiltshift.js` (250 lines of render targets and a custom shader)                            | Its `DepthOfFieldEffect` and `TiltShiftEffect` are maintained and composable, and Threlte documents the pattern. The custom pass does two things to check for: it reads the logarithmic depth buffer, and it keeps a sharp building from bleeding into the blurred background. If turning off `logarithmicDepthBuffer` works (a TODO item), the library becomes the simpler choice; if not, keep the custom pass. Tried behind `?post` in step 8 and not adopted: its blur is indiscriminate and softened the skyscrapers. |
| `troika-three-text` via `<Text>` in `@threlte/extras` | the canvas text in `labels.js`, `street.js`, `elevated.js`, `landmarks.js`, `rooms/textures.js` | Crisp text at any zoom from the real font files, and far less drawing code. Signs with backgrounds and glows (the neon blade, the theatre board) would keep canvas; the plain ones (street blades, station names, the friezes, room covers and cards) would move. Check draw-call cost per sign against the merged plaques.                                                                                                                                                                                                |
| `@builder.io/partytown`                               | `Analytics.svelte`                                                                              | Moves gtag off the main thread. Only worth it if the tag shows in the frame budget on a phone.                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `@playwright/test`                                    | `tests/city/run.mjs` (the hand-rolled runner)                                                   | The same browser automation with a runner, reporters and retries. Only if the checks grow.                                                                                                                                                                                                                                                                                                                                                                                                                                 |

**Considered, not recommended**

| Library                                          | Why not                                                                                                                                                                               |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| three's `Water` or `Water2`                      | They render the scene again for reflections every frame. The lake today is one plane with a normal map and a vertex wave, and it reflects a baked environment. Keep it.               |
| A physics engine (Rapier, cannon-es) for the car | The car needs "is this point road" and a bump against pillars. `plan.js` answers that in forty lines.                                                                                 |
| `seedrandom`, `alea`                             | The seeded generator is four lines; named streams need a hash of the name and the same four lines.                                                                                    |
| An icon set (`lucide-svelte`)                    | Eight glyphs. One component with a path map.                                                                                                                                          |
| GSAP or anime.js for camera flights              | A flight is a lerp with an easing and a callback, thirty lines in `rig.js`, and camera-controls handles everything the visitor does.                                                  |
| A state library                                  | Svelte 5 runes in `state.svelte.js` already are the state layer.                                                                                                                      |
| Tailwind for the city                            | The city's UI is a handful of components with specific, theatrical styles. Tokens plus scoped CSS says the same thing with less indirection. Tailwind leaves with the `(site)` pages. |

## 11. The order of work

Each step ends with `yarn lint` and `yarn build`, and a look at the city. Steps are sized so one can be reviewed in a sitting.

1. **Foundations, no visible change.** Done 2026-12-16. `core/three.js` to named exports; `core/rng.js`; `plan.js` and `look.js` created and filled by moving values (every module that had a value now imports it); `svelte/easing` for the duplicated `ease`; `MOBILE` constant; `ride.json` folded into `strings.json`; the literals in section 1 moved to `strings.json`. The layout is unchanged because `rnd()` is still one stream. Also from this step: `core/copy.js` (`S` and `say`), `ui/breakpoints.js`, and `core/env.js` reduced to re-exports. The street-sign and footpath positions in `city/streetlife.js` are curb offsets, not streets, and stay as literals until step 2's builders take an options object.
2. **Pure builders and `createCity`.** Done 2026-12-16. The context (`core/context.js`, with `ctx.rng(name)` for named streams and `ctx.own()` for a place's or room's own materials); builders at the origin with options objects, as flat files in `build/` (`kit.js`, `skyscrapers.js`, `landmarks.js`, `places.js`, `street.js`, `vehicles.js`, `rooms/`) rather than a folder per builder; `world/` assemblers returning handles and registering animators (`city/lots.js` folded into `world/blocks.js`, the bridges' update and the movers' step wired in `index.js`); `index.js` with the call list; `app/handles.js` (`H`) in place of module exports; Storybook stories call builders directly; `load.js`, `main.js`, `core/parts.js`, `core/windowmesh.js`, `city/`, `buildings/`, `rooms/`, `turned` and `windowsInto` deleted. The layout shifts here, once. Look at the overview, each place's preview, the yard and the two-flat rows.
3. **Split the runtime.** Done 2026-12-16. `experience.js` and `ride.js` into `camera/` and `run/` per the table in 5.3; `actions.js`; rooms loaded on entry (`loadRoom` in `build/rooms/index.js`). The Threlte components, `boot.js` and `handles.js` moved to `threlte/`, and `app/` is gone. The modules read `H` (`threlte/handles.js`) and the state module directly rather than taking `{ handles, cameras, ui, world }` as arguments. Behaviour should be identical; check the intro, a preview, a door, a room item, a card, a page, the arrow pad, a drive and an L ride.
4. **Content layer and routes.** Done 2026-12-17. `mdsvex` (1.x, a Vite plugin with its own markdown parser, which needs Vite 6: Vite, `@sveltejs/vite-plugin-svelte` 5 and Storybook 8.6 came with it; frontmatter is read with its `?metadata` import, so a list bundles no bodies) and `valibot`; markdown moved under places with `kind` (the Studio's folder is `gallery/`, the place's id); `lib/content/` (`index.js`, `schema.js`, `seo.js`); `kinds.json`; the root layout holds the city and the route's document (`ui/Page.svelte`, which is the panel that grows out of an item when the city runs and a plain document before the script runs, without WebGL, for the directory and for Lost & Found); the `[section]` and `[section]/[slug]` routes list their pages with SvelteKit's `entries` export rather than from `+layout.js`; the rail's entries and footer links are real links; `run/route.js` moves the city to match the address (`route` in the state module, kept by the layout's effect), and clicks in the city and the rail only change the address; a deep link goes straight into its place with no intro; `directory`, `404` and `+error` routes; `Seo.svelte` from frontmatter; `sitemap.xml` and `robots.txt` are prerendered endpoints, and `scripts/redirects.mjs` (run by `yarn build`) writes the prerendered `redirects.json` into `firebase.json`; `entries.json` and `entries.js` deleted; rooms read their place's entries and pick props by kind. Every item opens as the page (which holds the entry's body), so the side card and `ui.card` are gone. `(site)`, `api/`, `lib/markdown/` and `lib/response.js` went here rather than in step 5: the old routes conflicted with `[section]` and read the moved markdown. A kind has an index page only when it has published entries. Check every place's room against its folder.
5. **Retire the old site.** Done 2026-12-17. Deleted `stores/`, `MainNav`, `Footer`, `Masonry`, `MasonryCard`, `ButtonLink`, the `reveal` and `lazyImage` actions, Tailwind with its PostCSS config and plugins (and the Prettier plugin), `sass`, `gray-matter`, `marked`, the old `app.css` and `styles/`, and the Montserrat, Karla, Inconsolata, VT323 and Line Awesome links in `app.html` (rewritten with a proper `<body>`). `(site)`, `api/`, `lib/markdown/` and `lib/response.js` had gone in step 4. Kept the forms, the fields, `ToggleSwitch`, `Icon`, `Button` and `Seo`, with their lint errors fixed and the select's Sass turned into plain CSS; `ErrorView` went too, since the Lost & Found page (`Lost.svelte`) is the error page now. Until step 6 restyles them, the kept forms still carry Tailwind class names that do nothing, and `Icon` renders nothing without Line Awesome. The Studio entries' Tailwind classes became plain markup (`.pg-grid`, a plain `<img>` for the AHTII logo in place of a dead button). `yarn lint` is clean for the first time, apart from TODO.md's formatting.
6. **Styles.** Done 2026-12-17. `ui/tokens.css`, `ui/base.css`, every other rule in its component's `<style>`, `styles/app.css` deleted. No classes on `<body>`: the labels layer, the rail, the ride's stop card and the rail's footer buttons read `ui` and bind their own classes; the loading cover is `ui.boot`; the card sheet's height reaches the pad and the document as `--sheet` set on those elements from `ui.rail`. The welcome, the ride offer and the page are `<dialog>`s opened with `showModal()` (the page is a `<main>` while it is the plain document), with the overlays on `::backdrop` and Escape through `cancel`; the Tab handlers went. Focus moves in effects (the welcome's and offer's title, the page's `h1`, the rail's room title on arrival, the station stop's button); `$` left `core/env.js`. `lib/components/Icon.svelte` is the path map (ten glyphs: the pad's four arrows, enter, back, stop, the wheel, the car and the train) and `Button.svelte` takes `iconProps.name`. The page's document typography (`.pg-*`, `.listing`, the markdown bodies) is in `Page.svelte` as `:global` rules under its body, since the routes' markup renders into it. The checks in `tests/city/` wait on the rail's `away` class and the ride HUD instead of body classes. Both breakpoints and reduced motion are still to be looked at.
7. **Fonts, analytics, settings.** Done 2026-12-17, with two things left open. `@fontsource/instrument-sans`, `@fontsource-variable/fraunces` (family name `Fraunces Variable`, in the sign code too) and `@fontsource/poppins` (as `--font-ui`, unused), imported by `CityPage.svelte` with the three sign faces preloaded; the Google Fonts links and preconnects went; Storybook's preview imports the sign fonts. `lib/settings.svelte.js` holds consent, reduced motion and dyslexia-friendly type (OpenDyslexic from `static/fonts/`, as `html.dyslexic`); descriptions, sound and a light theme wait until there is something for them to drive. The city's `reduce` is a live binding that follows the setting; the components' animations check `html.reduce` beside the media query. `Analytics.svelte` and `lib/analytics.js` as section 8 describes; the measurement id moved from `.env` to `lib/config.js`, so `.env` is no longer needed. `SETTINGS` in `lib/settings.svelte.js` is the one list of configurable things and `Settings.svelte` renders them: all on a fourth City Hall entry, Configuration (`/configuration`), and with `only` the ones a page explains (consent in the Privacy entry under "You get to pick", motion and type in the Accessibility entry); the switch is `ToggleSwitch`, rewritten as `role="switch"`. The forms, fields and `Button` were rewritten in Svelte 5 with the page's styles, with the checks and the JSON post shared in `Forms/send.js`; a form takes `action`, the endpoint a submission is posted to. Once a setting has been changed, a settings button joins the steering wheel in the top-right group and leads to the Configuration page. Left open: `FeedbackForm` is not in the Feedback entry yet, since there is no destination for submissions on static hosting (a form service, or a function; in TODO.md as "Feedback submissions"); and the Privacy copy still describes a first-visit question and a Settings menu, which the site doesn't have. The skip link is in `CityUI.svelte`; the no-3D line shows on the first page only (`ui.flatSeen`).
8. **Evaluations.** Set up 2026-12-17. Branches aren't used here, so each trial runs behind a URL flag on the same build and loads nothing unless the flag is set. `?post` drew the city through the `postprocessing` library's `DepthOfFieldEffect` in place of `run/tiltshift.js`, with the same focus point and glide and without the logarithmic depth buffer. Judged the same day and removed: its blur is indiscriminate and softened the skyscrapers. What was wanted from it, a ride view that doesn't blur the towers passing by, came from the custom pass instead: while riding it uses the flat circle around the middle of the screen (`TILT.ride` in `look.js`). The logarithmic depth buffer stays on, so the TODO item about turning it off is still open. `?troika` stands the places' name plaques as `troika-three-text` (`threlte/Signs.svelte`, 122 kB more, through `<Text>` from `@threlte/extras`) in place of their canvas pictures; the theatre's neon stays. troika reads `.woff`, not `.woff2`, so Fraunces (woff2 only) couldn't be used this way without another file. `BatchedMesh` was not adopted: the merge pass already leaves the static street pieces (trees, lamps, standing people) at one draw per material, which is what `BatchedMesh` would give, and only the six walkers and the traffic move on their own; the dev panel's "Merged meshes" line shows the count. `@sveltejs/enhanced-img` (0.6.1, the last for Vite 6 and vite-plugin-svelte 5) is in: the three pictures that entries show in their bodies moved beside their markdown (`src/content/gallery/images/`) as `<enhanced:img>`, which builds avif, webp and sized fallbacks; the `image` of the frontmatter stays in `static/images` since the social tags need a plain URL, so section 13's question is answered for body pictures only, and the hand-sized `_LG`, `_MD`, `_SM`, `_THUMB` variants in `static/images` are no longer referenced. For the pull-back from the intro that looked uneven: shadows are drawn in the light's view, so the camera doesn't change them, and the frame loop draws the shadow map every other frame; frames with and without that pass alternate, which can read as a stagger during a flight. The cadence is `SHADOWS` in `look.js`, and the dev panel's Performance section changes it live, to compare the pull-back at each setting.

9. **The toy buildings.** Started 2026-12-17. The approved buildings arrived as code (`.claude/artifacts/city-buildings/`), which supersedes the earlier style guide's building instructions and the Storybook variants that had been started for the styling pass (stashed, not merged). The kit's three files are in as `build/buildings.js`, `theme.js` and `core/lighting.js`, formatted and otherwise unchanged apart from what the runtime needs: a door group to swing, three bulb materials and a named blade material to flash, the signs' words as an option, and each place's door and name-tag anchors. Everything that built the old buildings went with them: `build/places.js`, `build/kit.js`, `build/landmarks.js`, `build/skyscrapers.js`, `core/windows.js` (windows are part of the kit's buildings now), `dev/surfaces.js`, `dev/variants.js`, the `?troika` plaque trial (the plaques it replaced are gone) and their stories; `world/signs.js` became `world/spotlights.js`. The city's lights, shadows, tone mapping and post-processing are the kit's (`createCityLights`, `createCityComposer`: Neutral tone mapping, ambient occlusion, bloom), with the tilt-shift as a pass in that composer (`run/post.js`), reading the occlusion pass's depth; the logarithmic depth buffer is off, which closes that TODO. Every building stands at `BUILDING_SCALE` (plan.js, 0.4: the kit's door is 2.1 units), the places' footprints in places.json follow, and the lights that belong to a building (its entrance pool) scale with it. The highlight follows the handoff's table (`HIGHLIGHT` and `NIGHT` in look.js): the lights dim, the other places' glow goes out, the pointed-at building rises. The scenery arrived in the same package the same day (`SCENERY.md`): its kit is in as `build/scenery.js`, the shapes both kits share as `build/parts.js` (the handoff's `toyParts.js`, which `build/buildings.js` now imports), and its stories replace the old scenery stories (Scenery: the handoff's four sets, then each piece); the stage shows every model under the handoff's night sky and table shadow. The city then moved onto the kit in one pass, keeping its layout (plan.js) and its behavior: `world/ground.js` replaces `world/terrain.js` (base, slabs, river, lake, curbs broken at the bridges, blocks, rail yard, plaza, crosswalk, pier, the table shadow, and lane markings shown only while driving), the L is the kit's track on the loop and spur with its stations and their lights, the bridges are the kit's with `setOpen`, traffic is the kit's train, one taxi, one water taxi (branch and stem, so every bridge lifts) and two sailboats, street life is three people (two walking), two on each platform and four lamps, the drive car is the kit's and the train ride wears the kit's cab window on a rig that follows the camera (its lamp left out, to keep the point-light count down). The sky is the kit's night sky; the old builders (`build/street.js`, `bridge.js`, `elevated.js`, `vehicles.js`), `world/terrain.js`, `world/districts.js` and the scenery tint went with them, and with them the bus, tour boat, clouds, street signs, district banners, benches and the flag, which the kit has no pieces for. Every piece stands at the buildings' scale (`world/kit.js`), so the deck is at the kit's height and the loop's corners have the kit's radius. Not yet done: the rooms (their own guide, `.claude/artifacts/ROOMS_GUIDE.md`), the props, something to mark the districts and the Chicago flag again if wanted, and the frame rate with the occlusion pass and the two station lights on a phone. The frame rate had a first pass the same day (the second list under Performance in docs/city.md): the kit's rounded parts tessellated by their rounding's size (`build/parts.js`, shapes and sizes untouched), which took the city from 2.07 million triangles to 231,000; one spotlight shared by every place; a 2048 shadow map; 8 occlusion samples and 2 multisamples. The dev panel's Performance section can now skip the occlusion and tilt-shift passes and counts the triangles in the city, and the perf check waits on the rail's room section rather than a body attribute that went in step 6.
10. **The reading surface.** Done 2026-12-17, from `.claude/artifacts/PAGES_PLAN.md` and the round-1 package (`reading-surface-round-1/`). One surface for every page, as `src/lib/components/reading/` (the sheet, head, prose, footer and the blocks: points, stanza, quote, figure, gallery with its viewer, video behind a facade, the research article card with a copy-citation button, abstract and plain language, resources, entry lists), in place of the dark modal: `ui/Page.svelte` grows out of the item as paper and then becomes a blurred veil with the sheet centered in it, so the room stays in view behind the page. The dark page tokens (`--page*`) went; the paper's (`--paper*`) and the serif faces (`--font-title`, `--font-serif`, with Source Serif 4 added by `@fontsource-variable/source-serif-4`) came in, each room has an `accent` in `places.json`, and frontmatter may carry `venue`, `doi`, `citation`, `video` and `note`. `Entry.svelte` composes a page by kind; `Listing`, the new `Directory.svelte`, `Lost` and the home document, the forms, fields, buttons, switch and `Settings` are on the paper too. The bar's breadcrumb and the way back come from the route (`reading/where.js`), so `ui.page` is only the rect and its state. Stories under `stories/lib/components/reading/` (Pages, Blocks, Lists, Entries) through `reading/dev/`. Left open from the plan: the visitor settings for text size, contrast, underlined links and loading videos automatically; the abstracts and citations for the research entries; the case-study template, the contact page and the playbill page the plan lists as still to design.

The description plan's build steps (the library first) can start any time after step 4.

## 12. What goes away

Files: `src/routes/(site)/**`, `src/routes/api/**`, `src/lib/markdown/*`, `src/lib/response.js`, `src/stores/*`, `src/app.css`, `src/styles/*`, `app/experience.js`, `app/ride.js` (split), `content/entries.js`, `content/entries.json`, `content/ride.json`, `content/places.js` (into `lib/content`), `styles/app.css`, `lib/components/TopNav/*`, `Footer.svelte`, `Masonry.svelte`, `MasonryCard.svelte`, `ButtonLink.svelte`, `actions/reveal.js`, `actions/lazyImage.js`, `tailwind.config.js`, `postcss.config.js`.

Dependencies: `tailwindcss`, `@tailwindcss/forms`, `@tailwindcss/aspect-ratio`, `autoprefixer`, `prettier-plugin-tailwindcss`, `sass`, `gray-matter`, `marked`. (The TODO's `adapter-netlify`, `reading-time` and `mdsvex` are already gone from `package.json`; `mdsvex` comes back on purpose.)

Code patterns: building at import, `rnd()` order dependence, `turned` and `turnPoint`, `ctx.ownMats` and `winTo` as module globals, body classes as state, element-id focus, hand-rolled focus traps, the duplicated `ease`, the two builder signatures, hard-coded entry counts in rooms, copy outside `strings.json`.

## 13. Left open

- Whether the Studio and Coffee shop rooms stay in the code while their places are at stage "later", or move to a branch until they have content.
- Where entry images live: beside their markdown (and served through `enhanced-img`) or in `static/images` as now.
- The `describe` texts, and who writes them, per the description plan's open questions.
- Whether the Chicago two-flats beside Home keep facing north after builders turn with their group (they will, as a `ry` on placement; the lit-window pattern may change).
- Which signs move to `troika-three-text`, decided by eye after the trial.
