# Design context: Diana's Chicago

This is the background a new contributor (human or agent) needs before changing anything. Read it in full before your first change.

## What this is

Diana Steakley-Freeman's portfolio site: a miniature Chicago diorama built in Three.js, styled like an architect's model. Each building that has content is a section of the site. Clicking a building flies the camera to its door, and the visitor steps inside a room where the content lives as objects.

It started as a standalone Vite prototype and now lives in this SvelteKit app as the home page (/). The scene is Three.js (0.187) under src/lib/city/, started from src/lib/city/app/CityPage.svelte, which src/routes/+page.svelte renders. The rest of the site (blog, projects, about and so on) is in src/routes/(site)/ with its own layout. It runs in Threlte; the stages of that move are listed in TODO.md.

How it is put together:

- The page waits for the fonts, then loads src/lib/city/app/CityCanvas.svelte: Threlte's `<Canvas>`, which makes the renderer with `makeRenderer` (core/renderer.js) and owns the frame loop. Its props set the pixel-ratio cap, plain PCF shadows and no tone mapping; Threlte's defaults differ, so leaving one out changes the look.
- Inside it, app/CityFrames.svelte imports the city (main.js), which builds as its modules load. The builders add what they make to a list (core/parts.js) rather than to the scene; core/merge.js folds the list down, and app/World.svelte mounts it into the city's scene with Threlte's `<T is>`, along with the room being visited into the room's scene. The scene is mounted before app/boot.js prepares it behind the loading cover. Each frame a Threlte task calls `frame(now)` in app/experience.js, which moves what moves and returns the scene and camera to draw (the city or a room) or null when nothing needs drawing; a task in Threlte's render stage draws it. Threlte's own drawing is off.
- What the page shows over the city (the rail, the welcome, the arrow pad, the ride screens, the item card and page) is Svelte components in src/lib/city/ui/, gathered in ui/CityUI.svelte and prerendered with the page, so the rail's text is in the HTML. They show `ui`, the city's shared state in app/state.svelte.js, and call the city through `act` in the same module. app/experience.js and app/ride.js change `ui` and fill in `act` as they load. state.svelte.js imports nothing from the city, so the components can render before it loads; until then their buttons do nothing (the loading cover is up).
- Pointing and clicking go through Threlte's `interactivity()`, set up in app/CityScene.svelte with the camera being drawn (the city's or the room's) as Threlte's camera. app/Picking.svelte gives the clickable places, and a room's items, their pointer events and passes them to the city through `act`. The place signs are app/Labels.svelte: one Threlte `<HTML>` per place, placed above its building and drawn into the page's `#labels` layer.
- Threlte 8 ships its components in TypeScript and needs a recent Svelte 5, so the Svelte files are preprocessed with `vitePreprocess` (svelte.config.js).
- The camera: app/rig.js wraps camera-controls, with one rig for the city and one for rooms. camera-controls handles the visitor's dragging, zooming and panning, with their limits, smoothing and the box the view's center stays within. Scripted moves (previews, the door, the intro, the return from a ride) are flights: a straight path with eased speed over a fixed time. A flight can end outside the limits; once the visitor has the camera back, the rig pulls it inside, as the old orbit controls did. The library is used directly rather than through Threlte's `<CameraControls>`, because the city switches between two cameras that it draws itself.

## The idea the city carries

"The city is made of ordinary people." Downtown is the institutions: Theatre, Library, Workshop, offices, and towers emblematic of the Sears and Hancock towers. In front of downtown is a neighborhood of ordinary Chicago two-flats. Diana's home is a two-flat too, on a lawn across the river with two others the same size, set a little in front of them. Only the lit windows and the name on the transom set it apart. Never make her house bigger, grander, or louder than its neighbors. That contrast is the point.

## Places (src/lib/city/content/places.json)

| id               | Building                                               | Rail label       | What lives there                                          |
| ---------------- | ------------------------------------------------------ | ---------------- | --------------------------------------------------------- |
| home             | Chicago two-flat                                       | Home             | About, career chapters, résumé, contact                   |
| workshop         | Brick loft, painted wall sign                          | Workshop         | Code and experiences                                      |
| services         | City Hall: granite, giant columns, faces east          | City Hall        | Privacy, accessibility, feedback                          |
| library          | After Harold Washington: red brick, arches, green roof | Library          | Research, essays, poetry                                  |
| hall             | Grand theatre, neon blade sign, marquee                | Theatre          | Talks and presentations                                   |
| community        | Tan-brick community center, canopy sign, Chicago flag  | Community Center | Organizations, causes, resources (cards are placeholders) |
| gallery / coffee | not built yet (stage "later")                          |                  | Art (Studio), poetry                                      |

Rules:

- A building exists only when it has at least one entry. Nothing is shown empty. Placeholders are allowed only where Diana asked for them.
- The rail label, the in-world sign, and the room title use the same name.
- `face` (south when not given) is the way the front faces; `w` is the front's width and `d` the depth behind it. City Hall faces east, onto its street rather than the L on Cermak. The door flights, the spotlight, the preview target and the drive ride's stopping place turn with it (`out` and `ry` on the place's parts, buildings/places.js).
- Each building carries its name in its own architectural way. Only the theatre uses neon.

## Layout facts

- The tabletop is square. Lake Michigan is on the east (+x), and the river runs north of downtown into the lake, under a Lake Shore Drive bridge.
- Streets: State St (x = -4), Michigan Av (x = 3), Lake Shore Dr (x ≈ 5.8). East–west: Lake St (z = -2.2, with the L overhead), Randolph St (z = 3.5, where downtown buildings face), Cermak Rd (z = 11.85, in the neighborhood).
- The L runs north–south over State and east–west over Lake, with State/Lake station signage.
- Theatre square (plaza, fountain, benches) sits across Randolph from the theatre so its facade is visible.
- `rnd()` is a seeded generator shared by everything. Changing the order or number of `rnd()` calls changes the scenery layout. That's fine, but check the result visually. Windows don't use it: whether one is lit, and its color, come from its position (`hashAt` in core/env.js), so buildings can gain or lose windows without reshuffling the city.

## Experience principles (Diana's own standards)

- "A masterclass in experience design that considers everything and balances it cleanly." Every part must be legible.
- The legible layer drives the world. Essential text lives in the rail and in pages; text in the world reinforces it. Hovering or focusing a rail item moves the camera, so people discover the scene mechanics by accident.
- UI blends into the scene and feels theatrical: dark, slightly transparent overlays and type over the image. It must not look like a stock dialog or a generic app card. She rejected cream dialogs, white bars, and glassy panels with unreadable text.
- No gold theme. Accents are a single warm light (#ffd9a0 family) on the active item. Color comes from the scene (window light, the neon) rather than from the UI.
- Type: Instrument Sans throughout. Her name in the intro is weight contrast only, with no decorative serif or italic gold. She found those "cheap and elementary".
- The city and its rooms look like an architect's model (core/materials.js, `relief` in buildings/kit.js): crisp, slightly softened edges, a faint grain on plain surfaces, fewer and bigger windows set back behind sills and borders (quiet frames on offices and towers, none on the two skyscrapers), and cornices, piers and string courses for depth.
- A shallow depth of field makes the city read as a miniature (app/tiltshift.js): what is as far from the camera as the focus (the camera's target, or the building being pointed at) is sharp, and the rest blurs by how much nearer or further it is, from the depth each pixel was drawn at. As with a real lens, zooming in makes the focus shallower and the blur stronger. Rooms are drawn without it. The dev panel can swap it for the earlier flat blur around a circle or band on the screen.
- Enterable buildings get texture, detail and spotlights. Scenery stays low-detail and slightly cooled so it recedes.
- Accessibility is architectural: keyboard paths through the rail, focus management on page open and close, aria-live announcements, and prefers-reduced-motion (highlights only, no camera flights).
- Wording follows the voice guide in .claude/artifacts/VOICE.md. The identity, intro, rail and navigation labels, arrival and leaving announcements, and the page title and description are in src/content/strings.json; the ride's copy is in src/lib/city/content/ride.json. A rail entry's visible text is its accessible name. In the city every place's entry says "Step inside"; each place's own invitation ("Step up to the counter") shows under the room's description once inside (`invite`), since what a place holds isn't known until the visitor is there.

## Interaction model

- Moving around: dragging slides the city like a map (one finger on a phone), and the wheel or a pinch zooms. Nothing turns it by hand: it turns slowly by itself behind the welcome and whenever it's left alone, swaying within a front arc so it never looks back past the skyscrapers, and stops as soon as the visitor drags, zooms or highlights a building. Clicking or tapping empty ground, with no building in view, glides the view to center that spot.
- Desktop: left rail. Hovering (with a 170 ms intent delay) or focusing an item glides the camera to a preview pose for that building, defined per building in `PV` in experience.js. Leaving the rail returns the camera. The city is seen at evening. A building being pointed at, looked at or entered is lit up: its spotlight brightens and the building brightens in its own colors, while night falls on the rest of the city, so pointing shows what can be clicked (app/highlight.js). Clicking a building in the scene focuses it the same way, and that focus stays until the visitor clicks empty ground, presses Escape or asks for the whole city. While a building is focused, the arrow keys (or the arrow pad in the bottom-right corner) hop to the nearest place in that direction on screen, the pad's middle OK button (or Enter) goes inside, and the Back button under it (or Escape) goes back to the whole city. Clicking commits: the camera flies to the door, the door opens, and the visitor goes inside. Inside, the rail lists the room's contents. Hovering an item frames it, and clicking opens it. Workshop monitors grow into a full page.
- Phone (≤ 760 px): the rail becomes a bottom sheet of swipeable cards. The centered card drives the camera (src/lib/city/ui/mobile.js), and the first card returns to the wide view. Tapping a card enters. The tilt is fixed. The arrow pad sits above the card sheet, on the right, whenever a place is centered. Rooms use one composed shot (no orbit), and every item opens as a page that grows out of the object.
- First visit: theatrical intro. It opens close on Diana's lit window, then pulls back to the whole city. localStorage `dsf-welcomed` skips it on return.
- Loading: a cover (`#boot` in src/lib/city/app/CityPage.svelte) is up from the first paint. The page waits for the web fonts (signs are drawn to canvases with them), then loads the city; src/lib/city/app/boot.js lifts the cover once frames come steadily (or after 10 frames or 8 seconds) and only then starts the intro.

## Known debts (fix opportunistically, not all at once)

1. `src/lib/city/app/experience.js` (about 1,100 lines) still holds the camera moves, rooms, the welcome, hopping and the per-frame update together. What they share is now in objects (`ui` and `world` in app/state.svelte.js, `st` inside experience.js) rather than module-level `let`s, so it can be split into modules.
2. Imports were generated by a script, so some are unused. Lint them away.
3. Fonts load from Google Fonts. Self-host them before production.
4. three is 0.187 (exact version in package.json). Conventions that came with it: colours written as hex are sRGB and converted automatically (`C()` in core/env.js), colour canvas textures are tagged `SRGBColorSpace`, and light intensities are physical. Point and spot lights fall off with the square of distance, so a light close to a surface is much brighter than its number suggests. Surface relief uses normal maps generated from height pictures (`finishTex` in core/materials.js), because bump maps now change strength with zoom. Restart the dev server after changing the three version.
5. The Community Center cards are placeholders. Diana will supply the organizations.

## The ride easter egg (src/lib/city/app/ride.js)

- Every deliberate move from one place to another is counted: the arrow keys or pad, clicking another building, or swiping cards on a phone (pointing along the desktop rail is a peek and does not count). On the `afterHops`th hop (src/lib/city/content/ride.json, default 5), a dialog in the intro's style asks "You seem like an explorer, care to go for a ride?" It is offered once per browser session (sessionStorage `dsf-ride-offered`), never with reduced motion, and not while inside a room.
- **Drive a car:** the car starts on the street in front of the focused place. Arrow keys or WASD drive it, or holding the arrow pad's arrows. Its OK button goes inside when the car is stopped at a door, and Back (or Escape) stops driving; there is no exit button up top. The camera follows behind the car. Roads are everything that isn't a block, water or an L pillar. Bridges count as road only while they're down, and they wait for the driven car like any other. Stopping in front of a door offers the way in; leaving that room returns to the view from before the ride.
- **Ride the L:** the visitor boards at the station nearest the focused place and rides the lead car's front window to the next station. C or "Change view" switches to riding along above and behind the train. On arrival they can ride on or get off, which flies out to a city view over that station. The other cars and boats keep moving.
- Escape ends either ride (so do the pad's Back button while driving and the exit button on the train) and flies back out to the city.
- After the first drive, a steering wheel button shows in the top-right button group (src/lib/city/ui/Shortcuts.svelte) and starts a drive from the focused place, or the last one hopped to. It stays across visits (localStorage `dsf-drive-unlocked`) and hides during the intro, rides and rooms. The dev panel's ride offer reset clears it too.
- All the copy lives in src/lib/city/content/ride.json. experience.js exposes `ride.step` (run each frame in place of the camera rig), `beginRide`, `endRide` and `rideInto`.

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

Opening the site with `?perf` loads src/lib/city/dev/probe.js, which exposes `window.__city` (`perf()`, `counts()` of frames and draws, the shared `ui` state, and the ride and traffic modules the checks use). `?perf&off=shadows,lights,blur` starts with those switched off.

### Dev panel (`?dev`)

Open the site with `?dev` on any build (the dev server, a phone, a preview channel) for a panel of collapsible sections (src/lib/city/dev/DevPanel.svelte, sections in dev/panel/):

- **Performance:** live frame rate, time in render, draw calls, triangles and memory counts; switches to turn off shadows, spot and point lights, or backdrop blur; the pixel-ratio cap (reloads with `?dpr=`).
- **Drive / L:** start the train or a car from any place, end the ride, leave a station now or skip to the next stop, and show or reset the ride offer.
- **Camera & places:** the current pose (Copy pose gives `{ p: V(…), t: V(…) }` to paste into the code), the overview, the intro, looking at or going inside any place, leaving a room, and reduced motion (reloads with `?reduce`).
- **Look:** the lighting, glow, surface (matte or plastic, clear or frosted glass), tilt-shift blur, highlight and filter controls (dev/look.js, dev/surfaces.js, app/tiltshift.js), and presets that set a whole look at once (Evening as built, a Night, and a Toy experiment). Values that differ from the city as built persist in this browser until Reset; Copy values gives them all, to paste into the code. The light and lit-window sliders set the evening the city rests at; the highlight's night is figured from it (app/highlight.js).

The sections load only after the city has (app/load.js). Importing the city's modules earlier would change the order they build in, and with it the random layout.

### Performance fixes, in plain terms

Overall, the computer now does about a quarter of the drawing work per frame that it did before (about 870 draw requests instead of 3,400) and draws under half the triangles (about 400,000 instead of 860,000).

- **No glow effect.** A bloom pass redrew the whole screen about a dozen times every frame for an effect set to zero. It's gone.
- **Fewer, bigger pieces.** The city is built from thousands of small boxes, and each one used to be a separate request to the graphics card. Pieces that share a color are now joined into one shape after the city is built (core/merge.js).
- **Simpler corners on small boxes.** Small pieces get one bevel instead of a two-step curve. At their size on screen nobody can see the difference.
- **Fewer lights.** Every light costs something for every pixel. All doors share one light, which only turns on while a door opens, and places that aren't open have no lights.
- **Cheaper shadows.** Shadows are redrawn every other frame instead of every frame (rarely with reduced motion), and pieces too flat or small to cast a visible shadow don't cast one.
- **No stutter after loading.** Behind the loading cover the whole city is prepared and drawn once, so the first pull-back doesn't hitch as new parts come into view.
- **Less work when you can't see it.** The city stops moving while you're in a room, nothing is drawn while a full page covers the scene, and the lake's waves update every other frame.
- **Rooms clean up after themselves.** Leaving a room frees everything it created, so memory doesn't grow with each visit.
- **Reduced motion draws only on change.** With reduced motion on, the scene is redrawn only when something changes, about once a second at rest, which saves battery.
- **A lower sharpness cap.** On high-resolution screens the city draws at most 1.5 pixels per screen point instead of 1.75. That's about a quarter fewer pixels, and the difference is barely visible.

### Performance record

Per frame, desktop overview, including the shadow pass. Removing post-processing barely moves these counts; what it saves is about 13 full-screen passes a frame, which they don't show. From the last row on, the shadow pass runs every other frame, so there are two figures: a frame with the shadow pass and one without.

| When                                        | Draw calls | Triangles          | Geometries | Room draw calls |
| ------------------------------------------- | ---------- | ------------------ | ---------- | --------------- |
| Three.js 0.128, before any performance work | 3,429      | 860,462            | 873        | 533             |
| Bloom and post-processing removed           | 3,416      | 860,916            | 872        | 519             |
| Meshes merged by material (core/merge.js)   | 934        | 862,320            | 447        | 519             |
| One door light, shadows every other frame   | 932 or 577 | 431,568 or 266,228 | 447        | 519             |
| Three.js 0.187                              | 934 or 576 | 435,216 or 264,308 | 436        | 480             |
| Flat and tiny pieces stop casting shadows   | 866 or 577 | 396,824 or 266,180 | 436        | 480             |

The changes that don't show in these counts are in the list above (`yarn test:city still` checks the reduced-motion one).

What could still be done, if a device shows a problem, is listed under Performance in TODO.md.

## Models in Storybook

```
yarn storybook          # http://localhost:6006
yarn build-storybook    # static build in storybook-static/
```

Stories are in four groups: the buildings that can be entered (outside and in), the decorative buildings, the scenery, and moments of the experience.

| Storybook group                   | Builders                                       | What the city does with them                        |
| --------------------------------- | ---------------------------------------------- | --------------------------------------------------- |
| Buildings/Exteriors               | buildings/places.js: `building`, `theatreSign` | buildings/build.js, buildings/signs.js              |
| Buildings/Rooms                   | rooms/\*.js through rooms/index.js             | app/experience.js builds one when a door is entered |
| Decorative buildings/Building kit | buildings/kit.js: two-flat, office, loft, etc. | city/scenery.js fills the districts                 |
| Decorative buildings/Skyscrapers  | buildings/skyscrapers.js: `sears`, `hancock`   | city/scenery.js, at the back of downtown            |
| Scenery/Vehicles                  | city/vehicles.js                               | city/traffic.js, app/ride.js                        |
| Scenery/Street                    | city/street.js: person, tree, lamp, sign       | city/streetlife.js, city/scenery.js                 |
| Moments                           | dev/moments.js (see Moments below)             | the real page, opened on one scene                  |

City Hall and the Library are built by `cityHall` and `library` in buildings/landmarks.js, through `building`; their stories are under Buildings/Exteriors.

The builder modules add nothing to the scene when imported, so Storybook can load them without starting the city. The modules that do build the city (city/scenery.js, city/streetlife.js, buildings/build.js and the like) import them and add what they return to the city's list (core/parts.js). Stories sit next to their builders and render through src/lib/city/dev/stories.js on src/lib/city/dev/ModelStage.svelte, which:

- lights the model with the city's sky and lights, or a room's (core/scene.js), and fits the sun's shadow to the model;
- draws the windows the model listed (windows are listed, not built: see `addWindows` and `windowsInto` in core/materials.js and core/windowmesh.js);
- gives background blocks the city's blue tint (`tintScenery`), on copies of their materials;
- stands the model on its floor when its group says it was built on the board (`userData.base`, 0.14);
- draws only when something changes.

Builders put a building's front to the south (+z). `turned` in core/materials.js turns one about its center afterwards, windows included (the two-flats beside Home face north this way, and City Hall east).

Story args are the model's options, so Storybook's controls edit them. Two shapes of builder exist: the newer ones (vehicles, street) take an options object and return a group at the origin; the building kit, the skyscrapers and the places keep the city's footprint arguments, and their stories call them at the origin.

To add a model: move its builder into a module that only builds (or give it its own), have the city module place what it returns, and add a story with the city's values as args. Check the city is unchanged with `yarn test:city` and the counts in the performance record: moving code must not change the order of calls to `rnd()`, or the random layout changes with it.

## Moments

A moment is one scene of the experience, set up on the real page so it can be looked at on its own: the intro, the ride offer, driving, driving stopped at a door, the L arriving at a station, the L between stations. Each is a short script in src/lib/city/dev/moments.js that starts from the whole city (skipping the welcome) and puts the experience into that state.

- On the site: `?moment=name`, e.g. `http://localhost:5173/?moment=drive-door`. Add `&live` to keep the city moving.
- In Storybook: Moments (dev/moments.stories.js), through dev/MomentStory.svelte, which renders the real page (app/CityPage.svelte; Storybook can't load a `+page.svelte` file, since its Svelte plugin names the component after the file). The city builds once per page, so switching to another moment reloads the frame. The `live` control keeps the city moving.

The city holds still in a moment: traffic, boats, bridges, water, sign flicker and the slow drift run on the world's own clock (`wdt` and `wnow` in `frame`, app/experience.js), which stops unless the moment is live. The camera, doors and the page's own animations keep real time. Moments use the visitor's storage like a visit does (a drive moment unlocks the steering wheel, for example).

To add one: add a script to `MOMENTS` in dev/moments.js, and a story with the same name in dev/moments.stories.js. The stories file repeats the names, since importing moments.js would build the city before the page mounts.
