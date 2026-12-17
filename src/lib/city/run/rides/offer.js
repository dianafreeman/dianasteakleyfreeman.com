import { reduce } from '../../core/env.js';
import { S } from '../../core/copy.js';
import { ui } from '../state.svelte.js';

// The ride easter egg's offer. After the visitor has hopped between places `afterHops` times
// (`ride` in src/content/strings.json), an offer appears: drive a car through the streets, or
// ride the L from one station to the next. Its screen is ui/Ride.svelte, a dialog shown from
// ui.ride.ask; it takes the focus and gives it back when it closes.
// Once the visitor has driven, the steering wheel in ui/Shortcuts.svelte starts a drive whenever
// they like (localStorage `dsf-drive-unlocked`).

let hops = 0,
	lastPlace = 'home',
	offered = false;
try {
	offered = sessionStorage.getItem('dsf-ride-offered') === '1';
} catch {
	// Storage can be blocked (private mode); the offer may then repeat.
}
try {
	ui.ride.unlocked = localStorage.getItem('dsf-drive-unlocked') === '1';
} catch {
	// Storage blocked: the steering wheel shows from the first drive on, for this visit only.
}
const unlock = () => {
	ui.ride.unlocked = true;
	try {
		localStorage.setItem('dsf-drive-unlocked', '1');
	} catch {
		// As above.
	}
};
// The place last hopped to: where a ride starts from.
const lastHop = () => lastPlace;
document.addEventListener('city:hop', (e) => {
	lastPlace = e.detail.to;
	if (offered || reduce) return;
	// Wait for the camera to land on the place before asking.
	if (++hops >= S.ride.afterHops) {
		offered = true;
		setTimeout(openAsk, 1200);
	}
});
const openAsk = () => {
	// If they've gone inside a building meanwhile, wait for the next run of hops.
	if (ui.riding || ui.mode !== 'city' || ui.focus) {
		offered = false;
		hops = 0;
		return;
	}
	try {
		sessionStorage.setItem('dsf-ride-offered', '1');
	} catch {
		// Storage can be blocked (private mode); the offer may then repeat.
	}
	ui.ride.askRun++;
	ui.ride.ask = 'play';
};
const closeAsk = (then) => {
	if (ui.ride.ask !== 'play') return;
	ui.ride.ask = 'out';
	setTimeout(
		() => {
			ui.ride.ask = null;
			then();
		},
		reduce ? 0 : 500
	);
};
const decline = () => closeAsk(() => {});

export { unlock, lastHop, openAsk, closeAsk, decline };
