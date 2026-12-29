# Performance

What was done, in plain terms, and the numbers.

## First pass

The computer now does about a quarter of the drawing work per frame it did at the start, and draws under half the triangles.

- **No glow effect.** A bloom pass redrew the whole screen about a dozen times a frame for an effect set to zero. Gone.
- **Fewer, bigger pieces.** Thousands of small boxes, each a separate request to the graphics card, are joined into one shape per material after the build.
- **Simpler corners on small boxes.** One bevel instead of a two-step curve. Nobody can see the difference at their size.
- **Fewer lights.** Every light costs something for every pixel. All doors share one light that is on only while a door opens.
- **Cheaper shadows.** Redrawn every other frame, rarely with reduced motion. Flat or tiny pieces cast none.
- **No stutter after loading.** The whole city is prepared and drawn once behind the cover.
- **Less work when you cannot see it.** The city stops moving inside a room. Nothing is drawn while a page fills the window.
- **Rooms clean up.** Leaving a room frees everything it made.
- **Reduced motion draws only on change.** About once a second at rest.
- **A lower sharpness cap.** At most 1.5 device pixels per screen point, instead of 1.75.

## Second pass, after the toy buildings

The toy look is made of light: a shadow map, ambient occlusion, bloom and the tilt-shift, on buildings made of rounded parts. It brought its own costs.

- **Fewer triangles in rounded parts.** The kit drew every rounded box with four segments per edge, every cylinder with 28 sides, down to window frames a few pixels across: 2.07 million triangles. Now a rounding under a pixel is a plain box, a small one gets one segment, the rest two. 231,000 triangles, with the same shapes. The largest saving, since each triangle is drawn two or three times a frame.
- **One spotlight for every place.** Six spotlights, five of them dark, still cost every lit pixel. One light now stands over whichever place is highlighted.
- **A smaller shadow map.** 2048 pixels instead of 4096. At this scale the larger showed no more.
- **Lighter passes.** 8 occlusion samples instead of 16. 2 multisamples instead of 4.
- **Multisampling only where the scene is drawn.** The scene goes into its own multisampled picture. The passes after it work on plain buffers.
- **The blur skips what is in focus.** A pixel in focus passes straight through.
- **Shadows held while the camera flies.** Frames with and without a shadow pass used to alternate during a flight and made it look uneven. The map is held and redrawn as the flight ends.
- **A lower cap on phones.** 1.25 device pixels per screen point. The dev panel shows the longest recent frame, for catching skips an average hides.

## Third pass, the rooms

The rooms still drew as the room kit's handoff did, with none of the city's savings.

- **Shadows drawn once.** Nothing in a room moves on its own, but its 4096-pixel shadow map was redrawn every other frame, with every piece in it. Now it is drawn when the room is in its scene, and again only when a highlight moves something: the Theatre's posters step forward.
- **The city's passes.** A room drew the scene into four-sample buffers for every pass, and its occlusion ran at full size with 24 samples and a second drawing of the scene for its normals. It now goes through the city's composer: the scene drawn once with two samples, occlusion from its depth at half size with 8 samples, and the room's own occlusion reach. The glow halos write no depth, so they no longer need hiding from the occlusion every frame.
- **Fewer, bigger pieces.** Pieces that share a material are joined into one, inside each item and across the rest of the room. An item's pieces now share its copy of each material, so they can join, and lighting an item touches only its own copies.
- **Fewer triangles in rounded parts.** Gentler than the city's, since a close-up brings an item much nearer: a rounding keeps one to three segments by size instead of four, and small cylinders and balls get 16 or 24 sides instead of 40 and 32.

## The record

Per frame, desktop overview, including the shadow pass. From the fourth row the shadow pass runs every other frame, so there are two figures: with and without it.

| When                                        | Draw calls           | Triangles                  | Geometries | Room draw calls |
| ------------------------------------------- | -------------------- | -------------------------- | ---------- | --------------- |
| Three.js 0.128, before any performance work | 3,429                | 860,462                    | 873        | 533             |
| Bloom and post-processing removed           | 3,416                | 860,916                    | 872        | 519             |
| Meshes merged by material                   | 934                  | 862,320                    | 447        | 519             |
| One door light, shadows every other frame   | 932 or 577           | 431,568 or 266,228         | 447        | 519             |
| Three.js 0.187                              | 934 or 576           | 435,216 or 264,308         | 436        | 480             |
| Flat and tiny pieces stop casting shadows   | 866 or 577           | 396,824 or 266,180         | 436        | 480             |
| The toy kits, as handed off                 | 453 or 319           | 4,135,868 (no shadow pass) | 161        | 342             |
| Parts' detail by size, one spotlight        | 453 or 319           | 457,548 (no shadow pass)   | 161        | 342             |
| The rooms: shadows once, the city's passes  | 173 (no shadow pass) | 228,978 (no shadow pass)   | 156        | 117             |

From the toy kits on, the triangle count includes the occlusion pass, which draws the city a second time. The city itself is 231,000 triangles, against the handoff's 2,070,000. In the last row the occlusion pass works from the scene's depth and draws nothing again, so the count is the city alone. That row's room is the Library: 168,106 triangles a frame, with no shadow pass after the first.

On a phone (390 by 844), recorded from the rooms pass on.

| When                                       | Draw calls           | Triangles                | Geometries | Room draw calls | Room triangles |
| ------------------------------------------ | -------------------- | ------------------------ | ---------- | --------------- | -------------- |
| The rooms: shadows once, the city's passes | 171 (no shadow pass) | 228,602 (no shadow pass) | 156        | 79              | 85,988         |

## Still on the table

- **Instance the repeated street pieces.** Trees, lamps and people as one draw per material with `BatchedMesh`. The merge pass stays for everything else.
- **Keep dev code out of the production bundle.** The ride's test hooks are still exported from the ride module.

Numbers come from the Performance section of the dev panel, or `?perf` and the `perf` check. See [testing.md](testing.md).
