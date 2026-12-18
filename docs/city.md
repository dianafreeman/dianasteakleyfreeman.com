# Design context: Diana's Chicago

This is the background a new contributor (human or agent) needs before changing anything. Read it in full before your first change.

## What this is

Diana Steakley-Freeman's portfolio site: a miniature Chicago diorama built in Three.js, styled like an architect's model. Each building that has content is a section of the site. Clicking a building flies the camera to its door, and the visitor steps inside a room where the content lives as objects.

It started as a standalone Vite prototype and is now the whole site: a SvelteKit app whose root layout (src/routes/+layout.svelte) renders the city on every page from src/lib/city/threlte/CityPage.svelte, and the route says what the city shows. The scene is Three.js (0.187) under src/lib/city/, in Threlte. The content is markdown under src/content/, read by src/lib/content/ (see Content and routes below). The plan this follows is docs/architecture.md.

How it is put together:

- The page waits for the fonts, then loads src/lib/city/threlte/CityCanvas.svelte: Threlte's `<Canvas>`, which makes the renderer with `makeRenderer` (core/renderer.js) and owns the frame loop. Its props set the pixel-ratio cap, plain PCF shadows and no tone mapping; Threlte's defaults differ, so leaving one out changes the look.
- Inside it, threlte/CityFrames.svelte builds the city with `createCity` (src/lib/city/index.js, the list of what is built and in what order) and hands what it returns to threlte/handles.js (`H`), which the runtime reads from; then it loads the runtime (src/lib/city/run/, see below). The builders add what they make to the context's parts list (core/context.js) rather than to the scene; core/merge.js folds the list down, and threlte/World.svelte mounts it into the city's scene with Threlte's `<T is>`, along with the room being visited into the room's scene. The scene is mounted before threlte/boot.js prepares it behind the loading cover. Each frame a Threlte task calls `frame(now)` in run/frame.js, which moves what moves and returns the scene and camera to draw (the city or a room) or null when nothing needs drawing; a task in Threlte's render stage draws it. Threlte's own drawing is off.
- What the page shows over the city (the rail, the welcome, the arrow pad, the ride screens) is Svelte components in src/lib/city/ui/, gathered in ui/CityUI.svelte and prerendered with the page, so the rail's text is in the HTML. The route's document (ui/Page.svelte) is the layout's: while the city runs it is the page that grows out of an item, and otherwise a plain document beside the rail; either way what it holds is read on the reading surface (see Reading surface below). They show `ui`, the city's shared state in run/state.svelte.js, and call the city through `act` in the same module, which run/actions.js fills in from the runtime's modules. state.svelte.js imports nothing from the city, so the components can render before it loads; until then their buttons do nothing (the loading cover is up). Each component carries its own styles in its `<style>`; the values they share (colors, the warm accent, type, z-index, motion) are ui/tokens.css, and the page's frame (reset, body, focus ring, the canvas stage) is ui/base.css. Nothing is keyed off classes on `<body>`: a component that depends on the state reads `ui` and binds its own class. The welcome, the ride offer and an open page are `<dialog>`s opened with `showModal()`, so the browser keeps the focus in them, makes the rest inert and handles Escape (their `cancel` event runs the same close as the button); `::backdrop` carries the overlay. Whatever should take the focus when it appears does so in its own `$effect` (the welcome's and the offer's title, the page's title, the rail's room title on arrival, the station stop's button). The glyphs are src/lib/components/Icon.svelte, one stroked path each. The one breakpoint is 760px (`MOBILE` in ui/breakpoints.js). The fonts are self-hosted (@fontsource, imported by threlte/CityPage.svelte, which preloads the three the signs are drawn in; Poppins is installed as `--font-ui` for UI work to come). The visitor's settings (src/lib/settings.svelte.js: analytics consent, reduced motion on top of the device's setting, dyslexia-friendly type) are kept on this device and shown as classes on `<html>`; `SETTINGS` there is the one list of configurable things; components/Settings.svelte renders them as switches, all of them in the Configuration entry at City Hall (/configuration) and, with `only`, the ones a page explains (consent in the Privacy entry, motion and type in the Accessibility entry). Analytics (components/Analytics.svelte, src/lib/analytics.js) loads Google's tag only while consent says yes, with the ad signals denied, and sends a page view on each navigation; the measurement id is in src/lib/config.js. Once a setting has been changed, a settings button shows beside the steering wheel in the top-right corner (ui/Shortcuts.svelte) and leads to the Configuration page. A skip link, first in the page, jumps to the rail's list.
- Pointing and clicking go through Threlte's `interactivity()`, set up in threlte/CityScene.svelte with the camera being drawn (the city's or the room's) as Threlte's camera. threlte/Picking.svelte gives the clickable places, and a room's items, their pointer events and passes them to the city through `act`. The place signs are threlte/Labels.svelte: one Threlte `<HTML>` per place, placed above its building and drawn into the page's `#labels` layer.
- Threlte 8 ships its components in TypeScript and needs a recent Svelte 5, so the Svelte files are preprocessed with `vitePreprocess` (svelte.config.js).
- The runtime (src/lib/city/run/) is split by what it does: preview.js (looking at a place, the sticky focus, the arrow pad, clicks on the ground, the idle drift), enter.js (doors, the veil, going in and out), route.js (the address leads: it moves the city to match `route`, which the layout keeps from the URL), room.js (building and disposing a room, its items and pages), welcome.js (the intro), input.js (the keyboard and pointer), highlight.js, tiltshift.js, frame.js (the frame), and rides/ (offer.js, drive.js, train.js, with ride.js for what they share). Each exports named functions and keeps its own state in a small object; actions.js gathers what the page can ask for into `act`. The cameras are camera/cameras.js: the two rigs, the poses, the lens, the view offset and the resize.
- The camera: camera/rig.js wraps camera-controls, with one rig for the city and one for rooms. camera-controls handles the visitor's dragging, zooming and panning, with their limits, smoothing and the box the view's center stays within. Scripted moves (previews, the door, the intro, the return from a ride) are flights: a straight path with eased speed over a fixed time. A flight can end outside the limits; once the visitor has the camera back, the rig pulls it inside, as the old orbit controls did. The library is used directly rather than through Threlte's `<CameraControls>`, because the city switches between two cameras that it draws itself.

## The idea the city carries

"The city is made of ordinary people." Downtown is the institutions: Theatre, Library, Workshop, offices, and towers emblematic of the Sears and Hancock towers. In front of downtown is a neighborhood of ordinary buildings. Diana's home is a small house on a lawn across the river with two others the same size, set a little in front of them. Only its colors and lit windows set it apart. Never make her house bigger, grander, or louder than its neighbors. That contrast is the point.

## Places (src/content/places.json)

| id               | Building (the kit's name)                                  | Rail label       | What lives there                                          |
| ---------------- | ---------------------------------------------------------- | ---------------- | --------------------------------------------------------- |
| home             | Plum house with a chimney (home)                           | Home             | About, career chapters, résumé, contact                   |
| workshop         | Terracotta loft, wall sign, water tower (workshop)         | Workshop         | Code and experiences                                      |
| services         | Pale stone hall with columns, faces east (cityHall)        | City Hall        | Privacy, accessibility, feedback                          |
| library          | Brick, three arches, copper hipped roof (library)          | Library          | Research, essays, poetry                                  |
| hall             | Red theatre: arched window, marquee, blade sign (theatre)  | Theatre          | Talks and presentations                                   |
| community        | Ochre community center, navy awning sign (communityCenter) | Community Center | Organizations, causes, resources (cards are placeholders) |
| gallery / coffee | not built yet (stage "later")                              |                  | Art (Studio), poetry                                      |

The buildings are the approved toy models from the city-buildings handoff, as code in src/lib/city/build/buildings.js (the kit), with their colors and paint in src/lib/city/theme.js and the lights, shadows and post-processing they were designed under in src/lib/city/core/lighting.js. Their shapes, sizes and colors are not edited without asking; the kit builds at its own size (a door is 2.1 units) and the city stands every building at `BUILDING_SCALE` (plan.js). The ordinary buildings on the blocks and the two skyscrapers come from the same kit.

Rules:

- A building exists only when it has at least one entry. Nothing is shown empty. Placeholders are allowed only where Diana asked for them.
- The rail label, the in-world sign, and the room title use the same name (the kit's signs take their words from the content, `labels` in threlte/CityFrames.svelte).
- `face` (south when not given) is the way the front faces; `w` is the front's width and `d` the depth behind it, at the city's scale (they follow the kit's footprints). City Hall faces east, onto its street rather than the L on Cermak. The door flights, the spotlight, the preview target and the drive ride's stopping place turn with it (`out` and `ry` on the place's parts, world/places.js).
- Each building carries its name in its own architectural way. Only the theatre uses a lit blade sign.

## Content and routes (src/content/, src/lib/content/)

- Each place has a folder of markdown files under src/content/. A file's `kind` (src/content/kinds.json) names the place that holds it, what it is in the room, the verb on its button ("Read the essay") and the first segment of its URL. Frontmatter is `title, kind, date?, summary, link?, image?, order?, draft?, was?` (and `tags?`), checked with valibot when the content layer loads, so at build (src/lib/content/schema.js): a bad field, or a file in a folder its kind doesn't belong to, fails the build naming the file and the field. mdsvex (a Vite plugin, vite.config.js) compiles the bodies to Svelte components; the lists read frontmatter alone through its `?metadata` import, so no body is bundled until its page is opened.
- Pictures an entry shows in its body live beside its markdown (src/content/<place>/images/) as `<enhanced:img>`, which @sveltejs/enhanced-img turns into avif, webp and sized fallbacks at build time; the `image` named in the frontmatter is the social preview and stays in static/images, since the tags need a plain URL.
- src/lib/content/index.js is the only module that reads the markdown. It exports `places()` (the open places in rail order), `allPlaces()`, `kinds()`, `entries({ kind | place })` (published entries in room order: `order`, then newest first), `entry(url)`, `body(entry)`, `resolve(section, slug)` and `paths()` (every page, and the redirects). A room builder gets its place's entries and picks props by kind (build/rooms/home.js takes the About, Résumé and Contact entries and the career chapters).
- URLs: `/<kind path>/<slug>` for an entry (`/essays/digital-self-care`), `/<kind path>` for a kind's index, `/<place id>` for a place's page, and `/<slug>` for the kinds marked `top` (about, resume, contact, privacy, accessibility, feedback). `/directory` lists everything. A kind has an index page only when it has published entries; a place not yet open (`stage`) has no pages, and neither do its entries. Nothing is shown empty.
- The URL leads and the city follows. The layout keeps `route` (run/state.svelte.js) from the page's address and calls `act.route()`; run/route.js enters the place, opens the entry or leaves. Clicks in the city and the rail call `goto` and nothing else, so the back button and deep links behave. A page opened by its address skips the intro and shows the entry at once (`arrive`). Every item opens as the page (ui/Page.svelte), which holds the entry's own route, so the body is real HTML. Frontmatter can also carry `venue`, `doi`, `citation`, `video` (a YouTube or Vimeo URL) and `note`, which the page shows (see Reading surface).
- For search: src/lib/components/Seo.svelte reads `seo` from the page's load (src/lib/content/seo.js): "Title · Site name", the summary as the description, Open Graph and Twitter tags, a canonical link and JSON-LD. `sitemap.xml` and `robots.txt` are prerendered endpoints under src/routes/. `yarn build` runs scripts/redirects.mjs, which writes the prerendered `redirects.json` (each entry's `was` and the old index pages) into firebase.json as 301s.
- Without a script, or without WebGL, the pages are plain documents beside the rail, whose entries are real links.

## Reading surface

Every page is read on one surface, whatever room it opens from: a sheet of paper (`#f7f3ec`) at most 780px wide, body text in Source Serif 4 at 20px (19px on a phone) on a 34em measure, titles in Fraunces, labels in Instrument Sans, and one accent color per room (`accent` in src/content/places.json: the kicker, links and rules; a place without one gets the default in ui/tokens.css). The plan it follows is .claude/artifacts/PAGES_PLAN.md. The components are src/lib/components/reading/:

- Surface.svelte is the sheet with its bar: the breadcrumb (the room, then the group) and the way back, a pill that is a button over the city and a link otherwise. where.js makes the bar's contents from the route's data; backLabel() words the way back per room ("Back home", "Back to City Hall", "Back to the library").
- Head.svelte is the top of a page: kicker, title (the `h1` that takes the focus), dek, and the meta line (byline, kind, venue, year, reading time). Prose.svelte is the body's measure and the look of every plain element a markdown body can hold. Foot.svelte is the closing note, the "Next in essays" card and the back link.
- The blocks: Points (numbered in the accent, bold lead-ins), Stanza, Quote, Figure, Gallery (two or three columns by count, with a full-screen viewer: arrow keys, Escape), Video (a facade: nothing loads from YouTube or Vimeo until play is pressed; then youtube-nocookie with captions on, or Vimeo with do-not-track; or a file of the site's own with its captions track), Article (a research link card: journal, year, DOI, a copy-citation button), Abstract (with its plain-language summary beside it), Resources (the boxed list of help lines), EntryList (the lists). An entry's markdown can use them: `import { Points } from '$lib/components/reading'`. Blocks.svelte renders a body given as data (`[{ t, ...props }]`), which is how the stories describe pages; words.js counts the reading time (shown past 150 words).
- components/Entry.svelte composes an entry's page by its kind: a research article's card first, a talk's or poem's recording behind its facade, otherwise the link to the work; then the body; then the footer with the next entry of its kind. Listing.svelte, Directory.svelte and Lost.svelte are the other pages. The forms, fields, buttons, switch and Settings.svelte are styled for the paper.
- ui/Page.svelte is the frame. Over the city it is a `<dialog>` that grows out of the item as paper, then turns into a veil (`--paper-veil`, blurred) with the sheet centered in it, so the room shows behind the page; the city stops drawing once it fills the window, and what it last drew stays behind the veil. Closing shrinks the paper back onto the item. With reduced motion the page appears and goes without the grow. On a phone the sheet is full width with no shadow. The dyslexia-friendly setting swaps the serifs too.
- Stories: Reading/Pages (one sample page per kind of content, from blocks; the room, head and blocks are the controls), Reading/Blocks (each block on its own), Reading/Lists (the index, place, directory and Lost & Found pages with the real content) and Reading/Entries (every published entry from its own markdown). They render through src/lib/components/reading/dev/Stage.svelte, the sheet over a stand-in for the blurred room, with dev/EntryStory.svelte and dev/BlockStory.svelte turning args into a page. Storybook serves static/ so the sample pictures show.

Not in yet from the plan: the visitor settings for text size, contrast, underlined links and loading videos automatically (Video takes `autoload`, nothing sets it), and the Abstract on the research pages, which needs the text in each entry.

## Layout facts

- The tabletop is square. Lake Michigan is on the east (+x), and the river runs north of downtown into the lake, under a Lake Shore Drive bridge.
- Streets: State St (x = -4), Michigan Av (x = 3), Lake Shore Dr (x ≈ 5.8). East–west: Lake St (z = -2.2, with the L overhead), Randolph St (z = 3.5, where downtown buildings face), Cermak Rd (z = 11.85, in the neighborhood).
- The L runs as a loop over Wacker, Lake, Michigan and Cermak, with a spur north along the branch; its stations are State/Lake and Cermak.
- Theatre square (plaza, fountain, a crosswalk over Randolph) sits across Randolph from the theatre so its facade is visible.
- Random picks come from seeded streams (core/rng.js), one per module, named in src/lib/city/index.js (`ctx.rng('blocks')` and so on) and one per room (`room:<id>`). Changing the order or number of picks in a module changes only what that module places. That's fine, but check the result visually. Windows don't use them: whether one is lit, and its color, come from its position (`hashAt` in core/rng.js), so buildings can gain or lose windows without reshuffling the city.
- Where things are on the board (streets, river, blocks, the L, bridges, the drivable area) is src/lib/city/plan.js; how the city looks and moves (lights, highlight, blur, spotlights, cameras, camera rig limits, poses, the idle turn) is src/lib/city/look.js; the sky, colors and paint are the kits' (build/scenery.js, theme.js). Modules import their values from those two files, so a street or a light is changed in one place. `createStream` and `hashAt` are core/rng.js; `S` and `say` (strings.json and its `{name}` templates) are core/copy.js; `MOBILE` and `isMobile()` are ui/breakpoints.js, and the phone media query in styles/app.css uses the same width.

## Experience principles (Diana's own standards)

- "A masterclass in experience design that considers everything and balances it cleanly." Every part must be legible.
- The legible layer drives the world. Essential text lives in the rail and in pages; text in the world reinforces it. Hovering or focusing a rail item moves the camera, so people discover the scene mechanics by accident.
- UI blends into the scene and feels theatrical: dark, slightly transparent overlays and type over the image. It must not look like a stock dialog or a generic app card. She rejected cream dialogs, white bars, and glassy panels with unreadable text.
- No gold theme. Accents are a single warm light (#ffd9a0 family) on the active item. Color comes from the scene (window light, the neon) rather than from the UI.
- Type: Instrument Sans throughout. Her name in the intro is weight contrast only, with no decorative serif or italic gold. She found those "cheap and elementary".
- The city looks like a painted wooden toy, at night (the style guide in `.claude/artifacts/city-buildings/`): every edge rounded, satin paint with no textures, fewer and bigger windows with cream frames and deep sills on the six places and plain panes elsewhere, each lit window an amber gradient with a soft halo, recessed roofs behind thick parapets. The buildings (build/buildings.js) and the scenery (build/scenery.js, with the shapes both kits share in build/parts.js) are both the handoff's kits now: world/\* place them at the buildings' scale (world/kit.js) in the handoff's amounts (three people on the street and two on each platform, one taxi, four lamps, one water taxi, two sailboats), and what the kit has no piece for (bus, tour boat, clouds, street signs, district banners, benches, the flag) is gone. The rooms keep the earlier finish (core/materials.js) until their own pass.
- A shallow depth of field makes the city read as a miniature (run/tiltshift.js): what is as far from the camera as the focus (the camera's target, or the building being pointed at) is sharp, and the rest blurs by how much nearer or further it is, from the depth each pixel was drawn at. As with a real lens, zooming in makes the focus shallower and the blur stronger. While riding, depth would soften the skyscrapers passing by, so the blur is a flat circle around the middle of the screen instead (`TILT.ride`). Rooms are drawn without it. The dev panel can swap it for the flat blur around a circle or band on the screen.
- Enterable buildings get texture, detail and spotlights. Scenery stays low-detail and slightly cooled so it recedes.
- Accessibility is architectural: keyboard paths through the rail, focus management on page open and close, aria-live announcements, and prefers-reduced-motion (highlights only, no camera flights). The reduced-motion setting on the Accessibility page adds to the device's own: the city's `reduce` flag (core/motion.js) follows both, and the components' animations check `html.reduce` as well as the media query.
- Wording follows the voice guide in .claude/artifacts/VOICE.md. The identity, intro, rail and navigation labels, arrival and leaving announcements, and the page title and description are in src/content/strings.json, with the ride's copy under `ride` and the arrow pad's, the room's and the boot screen's under `pad`, `room` and `boot`; code reads them through `S` and `say` in core/copy.js. A rail entry's visible text is its accessible name. In the city every place's entry says "Step inside"; each place's own invitation ("Step up to the counter") shows under the room's description once inside (`invite`), since what a place holds isn't known until the visitor is there.

## Interaction model

- Moving around: dragging slides the city like a map (one finger on a phone), and the wheel or a pinch zooms. Nothing turns it by hand: it turns slowly by itself behind the welcome and whenever it's left alone, swaying within a front arc so it never looks back past the skyscrapers, and stops as soon as the visitor drags, zooms or highlights a building. Clicking or tapping empty ground, with no building in view, glides the view to center that spot.
- Desktop: left rail. Hovering (with a 170 ms intent delay) or focusing an item glides the camera to a preview pose for that building, defined per building in `POSES.preview` in src/lib/city/look.js. Leaving the rail returns the camera. The city is seen at evening. A building being pointed at, looked at or entered is lit up: its spotlight brightens and the building brightens in its own colors, while night falls on the rest of the city, so pointing shows what can be clicked (app/highlight.js). Clicking a building in the scene focuses it the same way, and that focus stays until the visitor clicks empty ground, presses Escape or asks for the whole city. While a building is focused, the arrow keys (or the arrow pad in the bottom-right corner) hop to the nearest place in that direction on screen, the pad's middle OK button (or Enter) goes inside, and the Back button under it (or Escape) goes back to the whole city. Clicking commits: the camera flies to the door, the door opens, and the visitor goes inside. Inside, the rail lists the room's contents. Hovering an item frames it, and clicking opens it as a page that grows out of the object (a monitor's screen, or the object itself) and holds the entry's own route.
- Phone (≤ 760 px): the rail becomes a bottom sheet of swipeable cards. The centered card drives the camera (src/lib/city/ui/mobile.js), and the first card returns to the wide view. Tapping a card enters. The tilt is fixed. The arrow pad sits above the card sheet, on the right, whenever a place is centered. Rooms use one composed shot (no orbit), and every item opens as a page that grows out of the object.
- First visit: theatrical intro. It opens close on Diana's lit window, then pulls back to the whole city. localStorage `dsf-welcomed` skips it on return.
- Loading: a cover (`#boot` in src/lib/city/threlte/CityPage.svelte) is up from the first paint. The page waits for the web fonts (signs are drawn to canvases with them), then loads the city; src/lib/city/threlte/boot.js lifts the cover once frames come steadily (or after 10 frames or 8 seconds) and only then starts the intro, or goes straight into the place a deep link names. Without WebGL, or if the city fails to load, the cover goes and the pages stay as documents beside the rail (`ui.flat`).

## Known debts (fix opportunistically, not all at once)

1. three is 0.187 (exact version in package.json). Conventions that came with it: colours written as hex are sRGB and converted automatically (`C()` in core/env.js), colour canvas textures are tagged `SRGBColorSpace`, and light intensities are physical. Point and spot lights fall off with the square of distance, so a light close to a surface is much brighter than its number suggests. Surface relief uses normal maps generated from height pictures (`finishTex` in core/materials.js), because bump maps now change strength with zoom. Restart the dev server after changing the three version.
2. The Community Center cards are placeholders. Diana will supply the organizations.

## The ride easter egg (src/lib/city/run/rides/)

- Every deliberate move from one place to another is counted: the arrow keys or pad, clicking another building, or swiping cards on a phone (pointing along the desktop rail is a peek and does not count). On the `afterHops`th hop (`ride.afterHops` in src/content/strings.json, default 5), a dialog in the intro's style asks "You seem like an explorer, care to go for a ride?" It is offered once per browser session (sessionStorage `dsf-ride-offered`), never with reduced motion, and not while inside a room.
- **Drive a car:** the car starts on the street in front of the focused place. Arrow keys or WASD drive it, or holding the arrow pad's arrows. Its OK button goes inside when the car is stopped at a door, and Back (or Escape) stops driving; there is no exit button up top. The camera follows behind the car. Roads are everything that isn't a block, water or an L pillar. Bridges count as road only while they're down, and they wait for the driven car like any other. Stopping in front of a door offers the way in; leaving that room returns to the view from before the ride.
- **Ride the L:** the visitor boards at the station nearest the focused place and rides the lead car's front window to the next station. C or "Change view" switches to riding along above and behind the train. On arrival they can ride on or get off, which flies out to a city view over that station. The other cars and boats keep moving.
- Escape ends either ride (so do the pad's Back button while driving and the exit button on the train) and flies back out to the city.
- After the first drive, a steering wheel button shows in the top-right button group (src/lib/city/ui/Shortcuts.svelte) and starts a drive from the focused place, or the last one hopped to. It stays across visits (localStorage `dsf-drive-unlocked`) and hides during the intro, rides and rooms. The dev panel's ride offer reset clears it too.
- All the copy lives under `ride` in src/content/strings.json. experience.js exposes `ride.step` (run each frame in place of the camera rig), `beginRide`, `endRide` and `rideInto`.

## Verifying visual changes

A change isn't done until you've looked at it.

```
yarn test:city                      # builds, then runs every check
node tests/city/run.mjs shots perf  # or only some of: shots offer rides still perf (needs a build)
```

The checks (tests/city/) drive headless Chromium with software WebGL at a 1400×860 desktop and a 390×844 phone viewport:

- `shots` writes overview, preview, door and room screenshots to tests/city/out/ for you to look at.
- `offer` checks the ride offer appears on the fifth move and not before.
- `rides` steps a train ride and a car drive by hand and screenshots them.
- `still` opens the city with reduced motion and checks it draws only when something changes.
- `perf` prints the renderer's per-frame counts in the overview and in a room.

Software WebGL runs at about one frame a second, so frame times there only compare runs on the same machine. Check real smoothness on a device.

Opening the site with `?perf` loads src/lib/city/dev/probe.js, which exposes `window.__city` (`perf()`, `counts()` of frames and draws, the shared `ui` state, the ride module and the traffic handles the checks use). `?perf&off=shadows,lights,blur,occlusion,tilt` starts with those switched off (`occlusion` skips the occlusion pass, where the Look section's occlusion switch only stops the blend; `tilt` skips the tilt-shift). `window.__city.triangles()` counts the triangles in the city by the group they belong to.

### Dev panel (`?dev`)

Open the site with `?dev` on any build (the dev server, a phone, a preview channel) for a panel of collapsible sections (src/lib/city/dev/DevPanel.svelte, sections in dev/panel/):

- **Performance:** live frame rate, time in render, draw calls, triangles drawn and in the city, and memory counts; switches to turn off shadows, spot and point lights, backdrop blur, the occlusion pass or the tilt-shift blur; how often the shadow map is drawn (`SHADOWS` in look.js; a flight can look uneven when frames with and without the shadow pass alternate); the pixel-ratio cap (reloads with `?dpr=`).
- **Drive / L:** start the train or a car from any place, end the ride, leave a station now or skip to the next stop, and show or reset the ride offer.
- **Camera & places:** the current pose (Copy pose gives `{ p: V(…), t: V(…) }` to paste into the code), the overview, the intro, looking at or going inside any place, leaving a room, and reduced motion (reloads with `?reduce`).
- **Look:** the lighting, glow, post-processing (ambient occlusion and bloom on or off), tilt-shift blur, highlight and filter controls (dev/look.js, run/post.js, run/tiltshift.js). Values that differ from the city as built persist in this browser until Reset; Copy values gives them all, to paste into the code. The light and window sliders set the evening the city rests at; the highlight's night is figured from it (run/highlight.js).

The sections load only after the city is ready (`ready` in threlte/handles.js), since they read its handles.

### Performance fixes, in plain terms

Overall, the computer now does about a quarter of the drawing work per frame that it did before (about 870 draw requests instead of 3,400) and draws under half the triangles (about 400,000 instead of 860,000).

- **No glow effect.** A bloom pass redrew the whole screen about a dozen times every frame for an effect set to zero. It's gone.
- **Fewer, bigger pieces.** The city is built from thousands of small boxes, and each one used to be a separate request to the graphics card. Pieces that share a color are now joined into one shape after the city is built (core/merge.js).
- **Simpler corners on small boxes.** Small pieces get one bevel instead of a two-step curve. At their size on screen nobody can see the difference.
- **Fewer lights.** Every light costs something for every pixel. All doors share one light, which only turns on while a door opens, and places that aren't open have no lights.
- **Cheaper shadows.** Shadows are redrawn every other frame instead of every frame (rarely with reduced motion), and pieces too flat or small to cast a visible shadow don't cast one.
- **No stutter after loading.** Behind the loading cover the whole city is prepared and drawn once, so the first pull-back doesn't hitch as new parts come into view.
- **Less work when you can't see it.** The city stops moving while you're in a room, and nothing is drawn while a full page covers the scene.
- **Rooms clean up after themselves.** Leaving a room frees everything it created, so memory doesn't grow with each visit.
- **Reduced motion draws only on change.** With reduced motion on, the scene is redrawn only when something changes, about once a second at rest, which saves battery.
- **A lower sharpness cap.** On high-resolution screens the city draws at most 1.5 pixels per screen point instead of 1.75. That's about a quarter fewer pixels, and the difference is barely visible.

The toy kits (step 9 of the plan) brought their own costs, since their look is made of light: a shadow map, ambient occlusion, bloom and the tilt-shift on top, and buildings made of rounded parts. The second pass, on 2026-12-17:

- **Fewer triangles in the rounded parts.** The kit drew every rounded box with four segments on each rounded edge (972 triangles a box, since the geometry doubles the count inside), every cylinder with 28 sides and every ball with 24 by 16, down to window frames and bulbs a few pixels across: 2.07 million triangles in the city, five times the old city's. Now a rounding under a pixel is a plain box, a small one gets one segment and the rest two, and small cylinders and balls get fewer sides (build/parts.js): 231,000 triangles, with the shapes and sizes the kit's. Each is drawn two or three times a frame (the picture, the occlusion pass's depth and normals, and the shadow map every other frame), so this is the largest saving.
- **One spotlight for every place.** Every light in the scene costs every lit pixel whether it shines or not, so the six spotlights (one a place, five of them dark) are one that stands over whichever place is highlighted (world/spotlights.js, run/highlight.js).
- **A smaller shadow map.** 2048 pixels each way instead of 4096: at the board's scale the larger one showed no more.
- **Lighter passes.** The occlusion pass takes 8 samples instead of 16 (its denoise covers the difference) and the picture is drawn with 2 samples of multisampling instead of 4, each sample being another full-screen buffer to resolve.
- **Occlusion from the scene's own depth, at half size.** The occlusion pass used to draw the whole city a second time for its depth and normals. Now the scene is drawn with a depth texture, and the occlusion pass reads that and works its normals out from it; the tilt-shift reads the same depth, so it no longer needs the occlusion pass to run (core/lighting.js). The occlusion and its denoise are worked at half the picture's width and height, a quarter of the pixels (`occlusionScale`), and the denoise takes 8 samples instead of 16.
- **Multisampling only where the scene is drawn.** The composer's buffers were multisampled, so each pass after the scene (the occlusion's copy and blend, the bloom, the tilt-shift) paid to resolve the samples of a flat picture. The scene is now drawn into a multisampled picture of its own and the composer's buffers are plain.
- **The blur skips what is in focus.** A pixel in focus came out of the tilt-shift's nine taps unchanged; now it is passed straight through (run/tiltshift.js), so the blur costs only where it blurs.
- **Shadows held while the camera flies.** The shadow map was drawn every other frame whatever the camera did, so during the pull-back from the intro frames with a shadow pass alternated with frames without, and the flight looked uneven. While the camera flies the map is held and drawn again as the flight ends (run/frame.js); shadows a little behind the traffic don't show while the view is sweeping.
- **A lower sharpness cap on phones.** 1.25 device pixels per screen point instead of 1.5 (`CAMERA.dprCapPhone` in look.js): a phone's screen is dense enough that the difference is hard to see, and its graphics are slower. The dev panel's Performance section shows the longest frame of the last five seconds, for catching the skips a frame-rate average hides.

### Performance record

Per frame, desktop overview, including the shadow pass. Removing post-processing barely moves these counts; what it saves is about 13 full-screen passes a frame, which they don't show. From the last row on, the shadow pass runs every other frame, so there are two figures: a frame with the shadow pass and one without.

| When                                        | Draw calls | Triangles                  | Geometries | Room draw calls |
| ------------------------------------------- | ---------- | -------------------------- | ---------- | --------------- |
| Three.js 0.128, before any performance work | 3,429      | 860,462                    | 873        | 533             |
| Bloom and post-processing removed           | 3,416      | 860,916                    | 872        | 519             |
| Meshes merged by material (core/merge.js)   | 934        | 862,320                    | 447        | 519             |
| One door light, shadows every other frame   | 932 or 577 | 431,568 or 266,228         | 447        | 519             |
| Three.js 0.187                              | 934 or 576 | 435,216 or 264,308         | 436        | 480             |
| Flat and tiny pieces stop casting shadows   | 866 or 577 | 396,824 or 266,180         | 436        | 480             |
| The toy kits, as handed off                 | 453 or 319 | 4,135,868 (no shadow pass) | 161        | 342             |
| Parts' detail by size, one spotlight        | 453 or 319 | 457,548 (no shadow pass)   | 161        | 342             |

From the toy kits on, the triangle count includes the occlusion pass, which draws the city a second time for its depth and normals, so a frame without the shadow pass draws the city twice and one with it three times; the counts above that row drew it once or twice. The city itself is 231,000 triangles (`window.__city.triangles()`), against the handoff's 2,070,000.

The changes that don't show in these counts are in the list above (`yarn test:city still` checks the reduced-motion one).

Frame times can be measured on a real graphics card by driving a Chromium with `--use-angle=metal --disable-gpu-vsync --disable-frame-rate-limit` at `?perf&off=...` (the checks' own browser draws in software, so its times mean nothing). On an M4 Pro at 2268 by 1350 device pixels, on 2026-12-17, a frame at the overview took about 18 ms before the depth sharing and the plain buffers and about 13 ms after; of that the spot and point lights are about 4 ms, the occlusion 2 to 3 and the tilt-shift 2 to 3.

What could still be done, if a device shows a problem, is listed under Performance in TODO.md.

## Models in Storybook

```
yarn storybook          # http://localhost:6006
yarn build-storybook    # static build in storybook-static/
```

Stories are in five groups: the buildings, the rooms, the scenery, moments of the experience, and the reading surface.

| Storybook group | Builders                                                                     | What the city does with them                                                   |
| --------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Buildings       | build/buildings.js (the kit): the six places, `ordinary`, `sears`, `hancock` | world/places.js, world/blocks.js                                               |
| Buildings/Rooms | build/rooms/\*.js through build/rooms/index.js                               | run/room.js loads and builds one when a door is entered                        |
| Scenery         | build/scenery.js (the kit): the handoff's four sets, then each piece         | world/ground.js, blocks.js, elevated.js, traffic.js, streetlife.js, bridges.js |
| Moments         | dev/moments.js (see Moments below)                                           | the real page, opened on one scene                                             |
| Reading         | src/lib/components/reading/ (see Reading surface above)                      | ui/Page.svelte, components/Entry.svelte and the other pages                    |

A builder is `(ctx, options) => Group`: it builds at the origin, front to the south (+z), from a build context (core/context.js: `ctx.box`, `ctx.mat`, `ctx.rnd` and the rest) and adds nothing to the scene, so Storybook can load it without starting the city. The world/ modules place what builders return with `ctx.place(group, { x, y, z, ry })` and add it to the context's parts. The buildings and the scenery are different: each kit (`createBuildingKit`, `createSceneryKit`, async, since the signs' Poppins has to load first) returns builders that take no context and make a finished group, with their windows, halos and signs inside; the city scales it, places it, and keeps its hooks (the door group, `setGlow`, the flashing parts, a bridge's `setOpen`, a track's `place`). Stories live in stories/, a tree that mirrors src/ and holds only the story files (stories/lib/city/build/buildings.stories.js for src/lib/city/build/buildings.js); they render through src/lib/city/dev/stories.js (`stage` for a builder, `kitStage` for a kit builder, which gets both kits as `{ buildings, scenery }`) on src/lib/city/dev/ModelStage.svelte, which:

- gives a builder a build context of its own and places the model with `ctx.place`, or hands a kit builder the kits;
- lights the model with the city's lights, occlusion, bloom and tone mapping (core/lighting.js) under the handoff's night sky (or its sunset sky, the `sky` prop) with the table shadow beneath, or a room's lights (core/scene.js), and fits the key light's shadow to the model, so its colors and light are as in the city (the view is the stage's own);
- gives background scenery the city's blue tint (`tintScenery`);
- stands the model on its floor when its group says it was built on the board (`userData.base`, 0.14);
- draws only when something changes.

Story args are the model's options, so Storybook's controls edit them.

To add a model: write its builder in build/ (or add to a module there), have a world/ module place what it returns, and add a story with the city's values as args. The module's picks come from its own stream, so the rest of the city stays where it was; check the module's own layout visually. The buildings' shapes and colors are the handoff's: a change to them is a question for Diana, not a story.

## Moments

A moment is one scene of the experience, set up on the real page so it can be looked at on its own: the intro, the ride offer, driving, driving stopped at a door, the L arriving at a station, the L between stations. Each is a short script in src/lib/city/dev/moments.js that starts from the whole city (skipping the welcome) and puts the experience into that state.

- On the site: `?moment=name`, e.g. `http://localhost:5173/?moment=drive-door`. Add `&live` to keep the city moving.
- In Storybook: Moments (stories/lib/city/dev/moments.stories.js), through dev/MomentStory.svelte, which renders the real page (threlte/CityPage.svelte; Storybook can't load a `+page.svelte` file, since its Svelte plugin names the component after the file). The city builds once per page, so switching to another moment reloads the frame. The `live` control keeps the city moving.

The city holds still in a moment: traffic, boats, bridges, water, sign flicker and the slow drift run on the world's own clock (`wdt` and `wnow` in `frame`, run/frame.js), which stops unless the moment is live. The camera, doors and the page's own animations keep real time. Moments use the visitor's storage like a visit does (a drive moment unlocks the steering wheel, for example).

To add one: add a script to `MOMENTS` in dev/moments.js, and a story with the same name in stories/lib/city/dev/moments.stories.js. The stories file repeats the names, since importing moments.js would build the city before the page mounts.
