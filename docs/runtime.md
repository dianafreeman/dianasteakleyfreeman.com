# The runtime

How the city runs once it is built. The code is `src/lib/city/run/`, `camera/` and `threlte/`.

## Where to look

| To change                                          | Open                                           |
| -------------------------------------------------- | ---------------------------------------------- |
| What happens when a place is pointed at or focused | `run/preview.js`                               |
| Doors, the veil, going in and out                  | `run/enter.js`                                 |
| How the URL moves the city                         | `run/route.js`                                 |
| Building a room and opening its items              | `run/room.js`                                  |
| The intro                                          | `run/welcome.js`                               |
| Keyboard and pointer                               | `run/input.js`                                 |
| The highlight and the night                        | `run/highlight.js`                             |
| The blur                                           | `run/tiltshift.js`                             |
| What moves each frame and what is drawn            | `run/frame.js`                                 |
| The car, the train and the ride offer              | `run/rides/`                                   |
| Camera poses, limits and flights                   | `camera/cameras.js`, `camera/rig.js`           |
| The shared state the UI reads                      | `run/state.svelte.js`                          |
| The canvas and the loading cover                   | `threlte/CityCanvas.svelte`, `CityPage.svelte` |

## One direction of control

The URL leads and the city follows. The layout keeps the current place and entry from the address and asks the city to match them. Clicks in the city and the rail only call `goto`. The back button, deep links, prerendering and analytics all come from this.

The UI components read one shared state object, `ui`, and call the city through one object of actions, `act`. The state module imports nothing from the city, so the components render before it loads. Until then their buttons do nothing, and the loading cover is up.

## The frame

Each frame, one function moves what moves and returns the scene and camera to draw, or nothing when nothing changed. Threlte's own drawing is off. The city stops moving while the visitor is in a room, and nothing is drawn while a page covers the whole window.

The world has its own clock. Traffic, boats, bridges, water and sign flicker run on it. The camera, doors and page animations run on real time. This is what lets a moment hold the city still while the camera keeps moving.

Shadows are redrawn every other frame, rarely with reduced motion, and are held still while the camera flies.

## Cameras

There are two camera rigs, one for the city and one for rooms, both built on camera-controls. The library handles dragging, zooming and panning, with limits, smoothing and a box the view's center stays inside.

Scripted moves are flights: a straight path with eased speed over a fixed time. A flight can end outside the limits. Once the visitor has the camera back, the rig pulls it inside.

The library is used directly rather than through Threlte's component, because the city switches between two cameras it draws itself.

## The Threlte layer

| Component           | Does                                                                         |
| ------------------- | ---------------------------------------------------------------------------- |
| `CityPage.svelte`   | Imports the fonts, waits for them, shows the loading cover, loads the canvas |
| `CityCanvas.svelte` | Threlte's `<Canvas>`. Makes the renderer and owns the frame loop             |
| `CityFrames.svelte` | Builds the city, hands its handles to the runtime, runs the frame            |
| `CityScene.svelte`  | Pointer events, with whichever camera is being drawn                         |
| `World.svelte`      | Mounts the merged city and the current room into their scenes                |
| `Picking.svelte`    | Makes places and room items clickable                                        |
| `Labels.svelte`     | One HTML sign per place, floated above its building                          |
| `boot.js`           | Prepares the scene behind the cover and lifts it when frames come steadily   |

The canvas props set the pixel-ratio cap, plain shadows and no tone mapping. Threlte's defaults differ, so leaving one out changes the look.

## Interaction

### Moving around

Dragging slides the city like a map. The wheel or a pinch zooms. Nothing turns the city by hand. It turns slowly on its own when left alone, swaying within a front arc so it never looks back past the towers, and stops as soon as the visitor does anything. Clicking empty ground glides the view to that spot.

### Desktop

- The rail is on the left. Hovering an item for 170 ms, or focusing it, glides the camera to that building's preview pose. Leaving the rail returns the camera.
- A building being pointed at or entered lights up in its own colors while night falls on the rest. Pointing shows what can be clicked.
- Clicking a building focuses it. The focus stays until the visitor clicks empty ground, presses Escape or asks for the whole city.
- While a building is focused, the arrow keys or the arrow pad hop to the nearest place in that direction on screen. Enter or the pad's middle button goes inside. Escape or Back returns to the whole city.
- Going inside: the camera flies to the door, the door opens, the room builds. The rail lists the room's contents. Hovering an item frames it. Clicking opens it as a page that grows out of the object.

### Phone (760 px and under)

The rail becomes a bottom sheet of swipeable cards. The centered card drives the camera. The first card returns to the wide view. Tapping a card enters. The tilt is fixed. The arrow pad sits above the sheet on the right whenever a place is centered. Rooms use one composed shot with no orbit.

### First visit and loading

- A first visit gets the intro: it opens close on the Apartment's lit window and pulls back to the whole city. It is skipped on return (localStorage `dsf-welcomed`).
- The loading cover is up from the first paint. It lifts once frames come steadily, or after 10 frames or 8 seconds. Only then does the intro start, or the deep link's place open.
- Without WebGL, or if the city fails to load, the cover goes and the pages stay as documents beside the rail.

## The ride easter egg

Every deliberate move from one place to another counts as a hop: arrow keys, the pad, clicking another building, or swiping cards. Pointing along the rail is a peek and does not count. On the fifth hop a dialog in the intro's style offers a ride. It is offered once per browser session, never with reduced motion, and never inside a room.

| Ride        | How it works                                                                                                                                                                                                                                                                                                                                  |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Drive a car | Starts on the street in front of the focused place. Arrow keys or WASD drive, or holding the pad's arrows. The camera follows behind. Roads are everything that is not a block, water or an L pillar. Bridges count as road only while down. Stopping at a door offers the way in. Leaving that room returns to the view from before the ride |
| Ride the L  | Boards at the nearest station and rides the front window to the next stop. C or "Change view" switches to a view above and behind the train. On arrival: ride on, or get off and fly out over that station                                                                                                                                    |

Escape ends either ride. So do the pad's Back button while driving and the exit button on the train.

After the first drive, a steering wheel button appears in the top-right corner and starts a drive from the focused place. It stays across visits (localStorage `dsf-drive-unlocked`) and hides during the intro, rides and rooms.

| Setting                | Where                                  |
| ---------------------- | -------------------------------------- |
| Hops before the offer  | `ride.afterHops` in `strings.json` (5) |
| Offered this session   | sessionStorage `dsf-ride-offered`      |
| Wheel unlocked         | localStorage `dsf-drive-unlocked`      |
| All the ride's wording | `ride` in `strings.json`               |
