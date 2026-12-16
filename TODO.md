# TODO

The city is the home page (`src/routes/+page.svelte`, code in `src/lib/city/`). The older pages live in `src/routes/(site)/`. Background: [docs/city.md](docs/city.md).

## Features

- [ ] Fill the rooms from the site's real content: blog posts in the Library, projects in the Workshop, resources in the Community Center (`src/content/`)
- [ ] Link room items to their full pages (`/posts/...`), and give those pages a way back into the city
- [ ] Contact: use `ContactForm` (`src/lib/components/Forms/`) for the city's Contact link
- [ ] City Hall feedback: use `FeedbackForm`, which no page uses yet (`/feedback` says "Coming soon!")
- [ ] City Hall accessibility: wire up `SettingsStore` (dyslexia font, light and dark mode) with `ToggleSwitch` and the OpenDyslexic fonts in `static/fonts/`
- [ ] City Hall privacy: show the privacy policy (`src/content/privacy-policy.md`)
- [x] A loading screen of some kind (the city staggers a little while it loads)
- [ ] Write the About content (Home room and `/about`, which still says "Coming soon!")
- [ ] Add more resources
- [ ] Item-specific consent for Google Analytics, which now also runs on the city page
- [ ] Driving: stop the car when it touches other traffic (it passes through today)
- [ ] Lower Wacker underground (idea only, not started)
- [ ] Once the "explorere mode" easter egg is unlocked, a user who exits that mode should be able to re-enable it 
- [ ] add small features to the environment that are clickable shortcuts to pages that are otherwise only accessible from inside rooms
  - [ ] crosswalk (o )

## Visuals

- [ ] Check the car drive and L ride on a real phone and desktop (only tested frame by frame so far)
- [ ] Decide whether the City Hall sign keeps "· 311"
- [ ] Decide whether Home gets a sign
- [x] Decide whether to keep the bloom pass (removed)
- [ ] Style the root error page (a broken in-site link shows it without the site's styles)
- [ ] Blurred lazy loading of images on the site pages
- [ ] cars drive through the bridges -- they should bump up a little bit
- [ ] the lake waves north of the river intersect with the surface -- it looks like a bug, not like waves
- [ ] we should find a way to show the instructions that appear in the intro on the screen consistentntly, or at least while navigating the city
- [ ] 


## Backend and code

- [x] Move the screenshot and ride test scripts into the repo as `npm test` (now `yarn test:city`)
- [x] Put real text in the city page's server-sent HTML (21 ESLint warnings: buttons and headings are empty until the script fills them)
- [ ] Split `src/lib/city/app/experience.js` into camera, focus, hop, rail and render-loop modules
- [ ] Keep the ride test hooks (`rideState`, `keys`) out of production builds
- [ ] Once the rooms carry the content, retire the pages in `src/routes/(site)/` and what only they use (`MainNav`, `Footer`, `Masonry`, Tailwind)
- [x] Use the `focusTrap` action (`src/lib/actions/`) for the city's dialogs, or delete it (deleted)
- [ ] Fix `yarn test`: `jsdom` is missing from the dependencies, so the two form-field specs don't run
- [ ] Storybook: config and `__templates_/` are kept, but there are no stories now. Write stories for the kept components or remove Storybook
- [ ] Remove dependencies nothing imports: `@sveltejs/adapter-netlify`, `reading-time`, `mdsvex`
- [ ] Run Prettier over the older site files (only the city files are formatted)
- [ ] Self-host the city fonts (Google Fonts can be slow on first load)
- [ ] implement TypeScript for the city code
- [x] Port the scene to Threlte, in stages:
  - [x] `<Canvas>` and Threlte's scheduler own the renderer and the loop, drawing only when something changes
  - [x] `<CameraControls>` replaces `flyTo`, the orbit setup and `clampTarget`
  - [x] `interactivity()` replaces the hand-written raycasting, and `<HTML>` replaces the projected labels
  - [x] The rail, room menu, intro, ride dialogs and HUD become Svelte components over a small state module
  - [x] The model builders stay plain functions, mounted with `<T is={...}>`
- [ ] Swagger docs for the API

## Performance (optional, if a device shows a problem)

Numbers and history in [docs/city.md](docs/city.md#performance-record).

- [ ] Instance the repeated street pieces (trees, lamps, people) to cut draw calls (about 870 in the overview now)
- [ ] Replace the six building spotlights with glow in the materials (changes the look slightly: compare before and after)
- [ ] Pixel-ratio cap: 1.75 or 1.5 (`DPR_CAP` in `src/lib/city/core/renderer.js`)
- [ ] Try turning off `logarithmicDepthBuffer` (check the ride views for flickering surfaces)
- [ ] Create the room-only textures on the first room entry instead of at city load
- [ ] Share cylinder geometries (`cyl` in `src/lib/city/core/materials.js`) the way rounded boxes are shared

## Offline - Record sounds
| Place | What to record | Where |
|---|---|---|
| City | Low traffic hum, at night | A quiet corner a block off a main street |
| City | The L passing overhead: the rumble and the wheel screech | Under the tracks on Lake St or Wabash, in the Loop |
| City | Water lapping | Montrose Harbor, or the lakefront path on a calm night |
| Library | Reading-room hush, pages turning | Harold Washington Library or the Cultural Center (be discreet, no voices) |
| Home | Fire crackling; your dog's tags; floorboards | Your place |
| Workshop | Fan whir, quiet keyboard | Your desk |
| Theatre | Pre-show audience murmur | Any theatre lobby before a show |
| City Hall | Footsteps on stone; a counter bell | Any marble lobby; a bell from a hardware store |
| Community Center | Distant gym echoes, a basketball bouncing | A park district field house |