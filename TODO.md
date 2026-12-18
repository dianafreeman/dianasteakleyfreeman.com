# TODO

The city is the whole site (root layout `src/routes/+layout.svelte`, code in `src/lib/city/`). Content is markdown in `src/content/`. Background: [docs/](docs/README.md).

## Features

- [x] Fill the rooms from the site's real content: blog posts in the Library, projects in the Workshop, resources in the Community Center (`src/content/`)
- [x] Link room items to their full pages, and give those pages a way back into the city
- [ ] Contact: use `ContactForm` (`src/lib/components/Forms/`) for the city's Contact link
- [ ] City Hall feedback: use `FeedbackForm`, which no page uses yet
- [ ] Feedback submissions
- [x] City Hall accessibility: dyslexia font (`src/lib/settings.svelte.js`, OpenDyslexic fonts in `static/fonts/`)
- [ ] City Hall accessibility: light and dark mode
- [x] City Hall privacy: show the privacy policy
- [x] A loading screen of some kind (the city staggers a little while it loads)
- [ ] Write the About content (Home room and `/about`, which still says the page is on its way)
- [ ] Add more resources
- [x] Item-specific consent for Google Analytics
- [ ] Driving: stop the car when it touches other traffic (it passes through today)
- [ ] Lower Wacker underground (idea only, not started)
- [x] Write redirects for existing URLs
- [x] Once the "explorer mode" easter egg is unlocked, a user who exits that mode should be able to re-enable it
- [ ] add small features to the environment that are clickable shortcuts to pages that are otherwise only accessible from inside rooms
  - [ ] crosswalk

## Visuals

- [x] Decide whether to keep the bloom pass (removed)
- [x] Style the root error page
- [ ] Blurred lazy loading of images on the site pages (lazy loading is in; the blur is not)
- [ ] cars drive through the bridges -- they should bump up a little bit
- [ ] the lake waves north of the river intersect with the surface -- it looks like a bug, not like waves
- [ ] we should find a way to show the instructions that appear in the intro on the screen consistently, or at least while navigating the city

## Backend and code

- [x] Move the screenshot and ride test scripts into the repo as `npm test` (now `yarn test:city`)
- [x] Put real text in the city page's server-sent HTML (21 ESLint warnings: buttons and headings are empty until the script fills them)
- [x] Split the experience module into camera, focus, hop, rail and render-loop modules (now `src/lib/city/run/`)
- [ ] Keep the ride test hooks (`rideState`, `keys` in `src/lib/city/run/rides/ride.js`) out of production builds
- [x] Once the rooms carry the content, retire the older pages and what only they use
- [x] Use the `focusTrap` action (`src/lib/actions/`) for the city's dialogs, or delete it (deleted)
- [x] Storybook: write stories for the kept components or remove Storybook
- [x] Remove dependencies nothing imports
- [x] Run Prettier over the older site files
- [x] Self-host the city fonts
- [ ] implement TypeScript for the city code
- [x] Port the scene to Threlte, in stages:
  - [x] `<Canvas>` and Threlte's scheduler own the renderer and the loop, drawing only when something changes
  - [x] `<CameraControls>` replaces `flyTo`, the orbit setup and `clampTarget`
  - [x] `interactivity()` replaces the hand-written raycasting, and `<HTML>` replaces the projected labels
  - [x] The rail, room menu, intro, ride dialogs and HUD become Svelte components over a small state module
  - [x] The model builders stay plain functions, mounted with `<T is={...}>`
- [ ] Swagger docs for the API

## Performance (optional, if a device shows a problem)

Numbers and history in [docs/performance.md](docs/performance.md#the-record).

- [ ] Instance the repeated street pieces (trees, lamps, people) to cut draw calls
- [x] Replace the six building spotlights (one spotlight now moves to the highlighted place, `src/lib/city/world/spotlights.js`)
- [x] Pixel-ratio cap: 1.75 or 1.5 (1.5, `CAMERA.dprCap` in `src/lib/city/look.js`)
- [x] Try turning off `logarithmicDepthBuffer` (off)
- [x] Create the room-only textures on the first room entry instead of at city load
- [x] Share cylinder geometries the way rounded boxes are shared (the build context's geometry cache)

## Offline - Record sounds

| Place            | What to record                                           | Where                                                                     |
| ---------------- | -------------------------------------------------------- | ------------------------------------------------------------------------- |
| City             | Low traffic hum, at night                                | A quiet corner a block off a main street                                  |
| City             | The L passing overhead: the rumble and the wheel screech | Under the tracks on Lake St or Wabash, in the Loop                        |
| City             | Water lapping                                            | Montrose Harbor, or the lakefront path on a calm night                    |
| Library          | Reading-room hush, pages turning                         | Harold Washington Library or the Cultural Center (be discreet, no voices) |
| Home             | Fire crackling; your dog's tags; floorboards             | Your place                                                                |
| Workshop         | Fan whir, quiet keyboard                                 | Your desk                                                                 |
| Theatre          | Pre-show audience murmur                                 | Any theatre lobby before a show                                           |
| City Hall        | Footsteps on stone; a counter bell                       | Any marble lobby; a bell from a hardware store                            |
| Community Center | Distant gym echoes, a basketball bouncing                | A park district field house                                               |
