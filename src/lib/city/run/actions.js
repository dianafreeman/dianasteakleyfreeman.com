import { goto } from '$app/navigation';
import { place } from '$lib/content';
import { act, input, ui } from './state.svelte.js';
import './input.js';
import {
	endPreview,
	hop,
	leavePlace,
	missPlace,
	pickPlace,
	pointPlace,
	startPreview,
	toOverview
} from './preview.js';
import {
	backUrl,
	endRoomPreview,
	items,
	leaveItem,
	pickItem,
	pointItem,
	startRoomPreview
} from './room.js';
import { closeWelcome, replayIntro } from './welcome.js';
import { sync } from './route.js';
import { closeAsk, decline, lastHop } from './rides/offer.js';
import { finish, go, keys, off, switchView } from './rides/ride.js';
import { startDrive } from './rides/drive.js';
import { startTrain } from './rides/train.js';

// What the page's components can ask of the city (see run/state.svelte.js), gathered from the
// modules that do it. Going somewhere (into a place, into an item, back out) is asked for by
// address: the page's URL changes and run/route.js moves the city to match. Rail entries for
// room items pass their index. Loading this module also starts listening to the keyboard and
// pointer (run/input.js).

// The name at the top of the rail: out of a room, or back to the whole city.
const brand = () => {
	if (ui.mode === 'room') goto('/');
	else toOverview();
};

Object.assign(act, {
	route: sync,
	visit: (id) => goto(place(id).url),
	closeItem: () => ui.room && goto(backUrl()),
	out: () => goto('/'),
	startPreview,
	endPreview,
	startRoomPreview: (i) => startRoomPreview(items()[i]),
	endRoomPreview,
	openItem: (i) => {
		clearTimeout(input.intentT);
		goto(items()[i].data.url);
	},
	toOverview,
	replayIntro,
	closeWelcome,
	brand,
	hop,
	padBack: () => endPreview(true),
	pickPlace,
	pointPlace,
	leavePlace,
	missPlace,
	pickItem,
	pointItem,
	leaveItem,
	// The ride offer and the rides (ui/Ride.svelte, ui/Shortcuts.svelte, ui/HopPad.svelte).
	rideNo: decline,
	rideCar: () => closeAsk(() => startDrive(lastHop())),
	rideTrain: () => closeAsk(() => startTrain(lastHop())),
	drive: () => {
		if (!ui.riding && !ui.veil && ui.mode === 'city' && !ui.focus)
			startDrive(ui.previewId || lastHop());
	},
	rideExit: () => finish(),
	rideView: switchView,
	rideGo: go,
	rideOff: off,
	pedal: (k, on) => {
		keys[k] = on;
	}
});
