import { V } from '../core/env.js';
import { camera } from '../core/renderer.js';
import { OVERVIEW, city } from '../camera/cameras.js';
import { H } from '../threlte/handles.js';
import { route, ui } from './state.svelte.js';
import { commit } from './preview.js';
import { goInside, leaveRoom, visit } from './enter.js';
import { focusItem, items, roomState, unfocusItem } from './room.js';
import { closeWelcome, start } from './welcome.js';

// The URL leads and the city follows. The layout (src/routes/+layout.svelte) keeps `route` (the
// place to be in and the entry to have open) from the page's address and calls sync() when it
// changes; a click in the city or the rail only changes the address (goto), and the effect does
// the rest. So the back button, deep links and prerendering all work the same way.

let on = false; // the city is ready to move (threlte/boot.js says so)
const wake = () => {
	on = true;
};
const go = (place, url) => {
	visit.pendingItem = url;
	commit(place);
};
const sync = () => {
	if (!on || ui.riding) return;
	const { place, url } = route;
	if (ui.intro === 'play') closeWelcome();
	if (ui.mode === 'room') {
		if (ui.room?.id !== place) {
			leaveRoom(() => place && go(place, url));
			return;
		}
		const cur = roomState.focusItem;
		if (url && cur?.data.url !== url) {
			const it = items().find((q) => q.data.url === url);
			if (!it) return;
			if (cur) unfocusItem(() => focusItem(it));
			else focusItem(it);
		} else if (!url && cur) unfocusItem();
		return;
	}
	if (!place) return;
	if (ui.focus) {
		// Already on the way in: only what to open on arrival can change.
		visit.pendingItem = url;
		return;
	}
	go(place, url);
};
// A page opened by its address: straight into its place, with no intro and no flight, and the
// entry open at once. Leaving the room returns to the whole city.
const arrive = () => {
	wake();
	const { place, url } = route,
		k = H.places.get(place);
	if (!k) return start();
	ui.focus = place;
	visit.saved = { p: OVERVIEW.p.clone(), t: OVERVIEW.t.clone() };
	visit.pendingItem = url;
	city.enabled = false;
	camera.near = 0.15;
	camera.updateProjectionMatrix();
	city.set(k.door.clone().add(k.out(V(0.9, 1.1, 3.6))), k.door.clone().add(V(0, 0.15, 0)));
	goInside(place, true);
};
export { wake, sync, arrive };
