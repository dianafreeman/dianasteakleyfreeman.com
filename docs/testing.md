# Testing

A change is not done until you have looked at it.

## Where to look

| To                                      | Use                                                       |
| --------------------------------------- | --------------------------------------------------------- |
| See the city while you work             | `yarn dev`, then `?dev` for the panel                     |
| Jump to one scene of the experience     | `?moment=<name>`                                          |
| Build and run every check               | `yarn test:city`                                          |
| Run some checks after a build           | `yarn playwright test shots perf`                         |
| Run the checks at one size              | `yarn playwright test --project=phone`                    |
| See a building, room or page on its own | `yarn storybook`                                          |
| Add a check                             | A `tests/city/<name>.spec.js`, using `tests/city/city.js` |
| Add a moment                            | `src/lib/city/dev/moments.js` and its story               |

## In the browser

Query strings on any build, including the dev server, a phone or a preview channel:

| Query                                  | Does                                                                                    |
| -------------------------------------- | --------------------------------------------------------------------------------------- |
| `?dev`                                 | Opens the dev panel                                                                     |
| `?perf`                                | Exposes `window.__city` for the console: frame counts, draw calls, the state, the rides |
| `?perf&off=shadows,lights,blur,passes` | Starts with those switched off                                                          |
| `?moment=drive-door`                   | Sets up one moment of the experience and holds the city still                           |
| `?moment=drive-door&live`              | The same, with the city moving                                                          |
| `?reduce`                              | Starts with reduced motion, without changing any setting                                |
| `?dpr=1`                               | Sets the pixel-ratio cap                                                                |

`window.__city.triangles()` counts the triangles in the city by the group they belong to.

### The dev panel

A panel of collapsible sections. It loads only after the city is ready, since it reads its handles.

| Section         | Has                                                                                                                                                                                                             |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Performance     | Live frame rate, time in render, draw calls, triangles, memory, and the longest recent frame. Switches for shadows, lights, blur, the occlusion and tilt-shift passes. The shadow schedule. The pixel-ratio cap |
| Drive / L       | Start the train or a car from any place, end a ride, leave a station, show or reset the ride offer                                                                                                              |
| Camera & places | The current pose with a Copy button that gives code to paste, the overview, the intro, look at or enter any place, reduced motion                                                                               |
| Look            | Lights, glow, occlusion and bloom, tilt-shift, highlight and filter controls. Values that differ from the build persist in this browser until Reset. Copy values gives them all as code                         |

The Look section's light and window sliders set the evening the city rests at. The highlight's night is figured from it.

## The visual checks

`yarn test:city` builds the site, serves it, and drives it in headless Chromium with software WebGL at two sizes: a 1400 by 860 desktop and a 390 by 844 phone with touch. The runner is Playwright Test, set up in `playwright.config.js`. Each size is a project, `desktop` and `phone`, and each check is a spec file in `tests/city/`.

| Check   | Does                                                                      | Result              |
| ------- | ------------------------------------------------------------------------- | ------------------- |
| `shots` | Overview, building preview, door and room screenshots                     | Pictures to look at |
| `offer` | The ride offer appears on the fifth move and not before                   | Pass or fail        |
| `rides` | Steps a train ride and a car drive by hand and screenshots them           | Pictures to look at |
| `still` | Opens with reduced motion and checks it draws only when something changes | Pass or fail        |
| `perf`  | Prints the renderer's per-frame counts in the overview and in a room      | Numbers             |

Screenshots land in `tests/city/out/`. After a build, `yarn playwright test` runs every check. Name the ones you want after it, and add `--project=desktop` or `--project=phone` for one size.

A check gets the city from the `city` fixture in `tests/city/city.js`. The fixture opens the page past the intro and waits for the city to be ready. It gives the check `point`, `enter` and `move`, which work with a mouse and with touch, and `shot` for a screenshot. When the check ends it fails the test if the page logged an error.

Software WebGL runs at about one frame a second, so frame times there only compare runs on the same machine. Check real smoothness on a device.

## Storybook

```
yarn storybook          # http://localhost:6006
yarn build-storybook    # static build in storybook-static/
```

Stories live in `stories/`, a tree that mirrors `src/`. Story args are the model's options, so the controls edit them.

| Group           | Shows                                                                                                                            |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Buildings       | The six places, the ordinary buildings and the two towers                                                                        |
| Buildings/Rooms | Each room, filled as the city fills it, with controls for how many entries it shows. Drag, right-drag and scroll move the camera |
| Scenery         | The scenery sets, then each piece                                                                                                |
| Moments         | The real page, opened on one moment                                                                                              |
| Reading/Pages   | One sample page per kind of content, built from blocks                                                                           |
| Reading/Blocks  | Each block on its own                                                                                                            |
| Reading/Lists   | The index, place, directory and Lost & Found pages with real content                                                             |
| Reading/Entries | Every published entry from its own markdown                                                                                      |

A model story stands on a stage that lights it with the city's lights and sky, stands it on its floor, and draws only when something changes. A kit builder gets both kits. Storybook serves `static/`, so sample pictures show.

To add a model: write the builder, have a `world/` module place it, and add a story with the city's values as args.

## Moments

A moment is one scene of the experience, set up on the real page: the intro, the ride offer, driving, stopped at a door, the L arriving, the L between stations. Each is a short script that starts from the whole city, skips the welcome, and puts the experience into that state.

The city holds still in a moment. The camera, doors and page animations keep moving. Add `&live` to let the world run.

To add one: add a script to `MOMENTS` in `src/lib/city/dev/moments.js` and a story with the same name in `stories/lib/city/dev/moments.stories.js`. The stories file repeats the names on purpose, since importing the moments would build the city before the page mounts.
