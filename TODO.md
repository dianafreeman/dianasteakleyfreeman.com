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

## Visuals

- [ ] Check the car drive and L ride on a real phone and desktop (only tested frame by frame so far)
- [ ] Decide whether the City Hall sign keeps "· 311"
- [ ] Decide whether Home gets a sign
- [x] Decide whether to keep the bloom pass (removed)
- [ ] Style the root error page (a broken in-site link shows it without the site's styles)
- [ ] Blurred lazy loading of images on the site pages
- [ ] cars drive through the bridges -- they should bump up a little bit
- [ ] design

## Backend and code

- [x] Move the screenshot and ride test scripts into the repo as `npm test` (now `yarn test:city`)
- [ ] Put real text in the city page's server-sent HTML (21 ESLint warnings: buttons and headings are empty until the script fills them)
- [ ] Split `src/lib/city/app/experience.js` into camera, focus, hop, rail and render-loop modules
- [ ] Keep the ride test hooks (`rideState`, `keys`) out of production builds
- [ ] Once the rooms carry the content, retire the pages in `src/routes/(site)/` and what only they use (`MainNav`, `Footer`, `Masonry`, Tailwind)
- [ ] Use the `focusTrap` action (`src/lib/actions/`) for the city's dialogs, or delete it
- [ ] Fix `yarn test`: `jsdom` is missing from the dependencies, so the two form-field specs don't run
- [ ] Storybook: config and `__templates_/` are kept, but there are no stories now. Write stories for the kept components or remove Storybook
- [ ] Remove dependencies nothing imports: `@sveltejs/adapter-netlify`, `reading-time`, `mdsvex`
- [ ] Run Prettier over the older site files (only the city files are formatted)
- [ ] Self-host the city fonts (Google Fonts can be slow on first load)
- [ ] Decide on TypeScript for the city code
- [ ] Port the scene to Threlte, in stages:
  - [ ] `<Canvas>` and Threlte's scheduler own the renderer and the loop, drawing only when something changes
  - [ ] `<CameraControls>` replaces `flyTo`, the orbit setup and `clampTarget`
  - [ ] `interactivity()` replaces the hand-written raycasting, and `<HTML>` replaces the projected labels
  - [ ] The rail, room menu, intro, ride dialogs and HUD become Svelte components over a small state module
  - [ ] The model builders stay plain functions, mounted with `<T is={...}>`
- [ ] Swagger docs for the API
