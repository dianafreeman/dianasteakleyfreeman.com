# The scene

How the 3D city is built. The code is `src/lib/city/`.

## Where to look

| To change                                          | Open                                 |
| -------------------------------------------------- | ------------------------------------ |
| Where a street, the river, a block or the L is     | `plan.js`                            |
| Lights, highlight, blur, spotlights, camera poses  | `look.js`                            |
| Colors of roads, water, trees, walls               | `theme.js`                           |
| What is built, and in what order                   | `index.js`                           |
| A building's shape                                 | `build/buildings.js` (ask first)     |
| A scenery piece: trees, lamps, people, cars, boats | `build/scenery.js`, `build/parts.js` |
| A room's interior                                  | `build/room-kit/<room>.js`           |
| Which entries a room shows, and as what            | `content/rooms.js`                   |
| How pieces are placed on the board                 | `world/*.js`                         |
| City lights, shadows and post-processing           | `core/lighting.js`                   |

## Three files hold every number

- **`plan.js` is the board.** The land, the lake, the river and its South Branch, the street grid, the blocks, the L loop and its stations, the bridges. Every module that places something reads its coordinates here. Move a street and its markings, its signs, its lanes and the L above it all move.
- **`look.js` is the look.** The highlight and night values, shadow frequency, the tilt-shift blur, the spotlight, the camera's limits and poses, the idle turn. The dev panel edits these live and copies them out as code.
- **`theme.js` is the paint.** The approved palette: roads, walks, lawns, water, ordinary buildings, and each place's wall and base colors.

Units are the city's own. A building storey is about 1. x runs east and z runs south. The lake fills the east edge.

### The streets

| Street           | Runs        | Position   | Note                                     |
| ---------------- | ----------- | ---------- | ---------------------------------------- |
| West Loop edge   | north-south | x = -14.75 | West of the South Branch                 |
| Wacker           | north-south | x = -11.85 | Along the branch; the L's west leg above |
| State            | north-south | x = -4     |                                          |
| Michigan         | north-south | x = 3      |                                          |
| Lake Shore Drive | north-south | x = 5.8    |                                          |
| Lake             | east-west   | z = -2.2   | The L overhead                           |
| Randolph         | east-west   | z = 3.5    | Downtown buildings face it               |
| Cermak           | east-west   | z = 11.85  | The neighborhood's street                |

The river runs east into the lake north of downtown, under a Lake Shore Drive bridge. The South Branch runs the length of the board and is crossed by the three east-west streets. The L loops over Wacker, Lake, Michigan and Cermak, with a spur north along the branch. Its stations are State/Lake and Cermak. Theatre square, with a plaza, a fountain and a crosswalk, sits across Randolph from the theatre so its facade is visible.

## Building the city

One function builds the whole city. It makes a context, then calls the `world/` modules in a fixed order, then merges what they made.

```js
const land = ground(ctx.rng('ground'), scenery);
const town = blocks(ctx.rng('blocks'), { pads: land.pads, places, kit, scenery });
const rail = elevated(ctx.rng('elevated'), scenery);
// traffic, streetlife, bridges, places, spotlights ...
const merged = merge(ctx, { roots: [...] });
```

Nothing is built when a module is imported. The dev panel, Storybook and the tests can import any module freely.

### The context

Every builder receives a context. It holds the material cache, the parts list, the random streams and helpers for boxes and cylinders. Builders add what they make to the context's parts list, never to a scene. The Threlte layer mounts the parts afterwards.

### Random streams

Every random choice comes from a named stream, one per module and one per room. Changing the order or number of picks in one module changes only what that module places. The rest of the city stays put. Check the result visually anyway.

Windows do not use a stream. Whether a window is lit, and its color, come from its position. Buildings can gain or lose windows without reshuffling the city.

### Builders and kits

A plain builder is `(ctx, options) => Group`. It builds at the origin, front facing south, and adds nothing to a scene. A `world/` module places what it returns with `ctx.place(group, { x, y, z, ry })`.

The buildings and the scenery come as kits instead. Each kit is made once, after the sign font has loaded, and returns builders that take no context and make a finished group with its windows, halos and signs inside. The city scales each group to `BUILDING_SCALE` and keeps its hooks: the door group, the window glow, the flashing parts, a bridge's open state.

Small rounded pieces get less geometry as they get smaller, down to a plain box when the rounding is under a pixel. This keeps the toy look at a fraction of the triangles.

### The merge pass

The city is built from thousands of small boxes. After the build, pieces that share a material are joined into one mesh. Anything that moves, or that the runtime changes later, is listed as a root and left out of the merge.

## Places on the board

Each place's `face` says which way its front looks. South when not given. City Hall faces east. The door flights, the spotlight, the preview target and where a driven car stops all turn with it.

The ordinary buildings on the blocks and the two towers come from the same kit as the six places.

## Rooms

Rooms come from the room kit in `build/room-kit/`: one file per room, the shapes, paint and printed text they share (`kit.js`), their lights and post-processing (`roomLook.js`) and their camera views and close-ups (`roomCameras.js`). The kit loads the first time a door is entered, so rooms are not in the main bundle. A room is thrown away when the next one is built, so memory does not grow with visits.

`content/rooms.js` gives each room its place's entries in the shape the kit reads: books for research, manuscripts for essays, screens for case studies. The number of objects comes from the content, up to what each room can hold. An entry past that is still in the rail and opens straight to its page.

Rooms have their own lights, night sky and post-processing (occlusion and bloom), not the city's, because the room's left wall would block the city's key light.

## Adding a model

1. Write the builder in `build/`, or add to a module there.
2. Have a `world/` module place what it returns.
3. Add a story under `stories/` with the city's values as its args. See [testing.md](testing.md#storybook).
