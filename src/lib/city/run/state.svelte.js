// The city's shared state. The runtime (src/lib/city/run/) changes it; the Svelte components in
// src/lib/city/ui/ show it and call `act`. This module imports nothing from the city, so the page
// can render the components (and the server can prerender them) before the city has loaded.

// What the page shows. Plain data only: Three.js objects go in `world` below.
export const ui = $state({
	booted: false, // the city's script is running, so the page's document defers to it
	boot: 'up', // the loading cover: 'up', 'out' (fading), 'failed', or null once gone
	flat: false, // no 3D (no WebGL, or the city failed to load): the pages show as documents
	flatSeen: false, // the "no 3D" line has been shown on a page already (ui/Page.svelte)
	mode: 'city', // 'city', or 'room' while the visitor is inside a place
	mobile: false, // the phone layout (see ui/breakpoints.js)
	focus: null, // the place being entered, or the one the visitor is inside
	previewId: null, // the place the camera is looking at
	hoverPin: null, // the place pointed at, in the scene or in the rail
	sticky: false, // the preview stays until dismissed (see run/preview.js)
	intro: null, // the welcome: null (closed), 'play' or 'out'
	introRun: 0, // counts openings, so the welcome's animation restarts each time
	introOn: false, // the welcome is up, or the camera is still on its way from it
	riding: false,
	veil: false, // the fade between the city and a room
	live: '', // announced to screen readers
	tip: null, // { text, x, y }: the name of the room item under the pointer
	covered: false, // a page fills the screen, so nothing needs drawing
	rail: { w: 0, h: 0 }, // the rail's size, kept by ui/Rail.svelte
	pad: { on: false, dirs: {} }, // the arrow pad: dirs[key] is the place name that way, or ''
	room: null, // { id, where, desc, items: [{ title, kind, cta, href }] } while inside
	roomPreview: -1, // index of the room item being framed
	hoverItem: -1, // index of the room item pointed at
	page: null, // { rect, full, closing }: the page growing out of an item, see ui/Page.svelte
	ride: {
		ask: null, // the ride offer: null, 'play' or 'out'
		askRun: 0,
		hud: null, // { title, sub, exit }
		stop: null, // { k, name, go, off }
		pedals: false, // driving: the arrow pad drives the car (ui/HopPad.svelte)
		unlocked: false // the visitor has driven before, so the steering wheel shows
	}
});

// The city's Three.js objects that the components need. Fields are $state.raw, so the objects
// themselves are never wrapped in proxies.
class World {
	roomItems = $state.raw([]); // [{ id, g, groups, data }] (run/room.js)
	roomGroup = $state.raw(null);
	labels = $state.raw(null); // the element the place signs are placed in (ui/CityUI.svelte)
}
export const world = new World();

// What the components can ask of the city. run/actions.js fills these in as the runtime loads;
// until then the buttons do nothing (the loading cover is up anyway).
export const act = {};

// Where the page's URL says the visitor is (src/routes/+layout.svelte keeps it): the place to be
// in, or null for the whole city, and the entry to have open, or null. run/route.js moves the
// city to match.
export const route = { place: null, url: null };

// A moment to open on instead of the welcome (dev/moments.js), for looking at one scene: set by
// ?moment=name on the page, or by a Storybook story (dev/MomentStory.svelte) before the city
// loads. The city holds still in it unless live is set (?live, or the story's control). booted is
// the moment this page opened on.
export const moment = { id: null, live: false, booted: null };

// Not shown, but shared between the rail and the city.
export const input = {
	lastPtr: 'mouse', // how the visitor last pointed: 'mouse', 'touch', 'pen' or 'kb'
	intentT: null // the rail's hover delay before a preview starts
};
