import { reduce } from '../core/env.js';
import { OPENING, OVERVIEW, atOpening, city } from '../camera/cameras.js';
import { ui } from './state.svelte.js';
import { drift, resetPreview } from './preview.js';

// The welcome: the intro over the opening view on a first visit, the pull-back to the whole city
// when it closes, and the plain pull-back for a visitor who has seen it. ui/Intro.svelte shows
// it from ui.intro and takes the focus itself.

const openWelcome = (instant) => {
	if (ui.mode === 'room') return;
	ui.introOn = true;
	city.enabled = false;
	ui.introRun++;
	ui.intro = 'play';
	const settle = () => {
		drift.intro = true;
	};
	if (instant || reduce) {
		atOpening();
		settle();
	} else city.fly(OPENING.p, OPENING.t, 2200, settle);
};
const closeWelcome = () => {
	if (ui.intro !== 'play') return;
	try {
		localStorage.setItem('dsf-welcomed', '1');
	} catch {
		// Storage can be blocked (private mode); the intro just shows again.
	}
	drift.intro = false;
	ui.intro = 'out';
	const run = ui.introRun;
	setTimeout(
		() => {
			if (ui.introRun === run) ui.intro = null;
		},
		reduce ? 0 : 1400
	);
	city.fly(OVERVIEW.p, OVERVIEW.t, reduce ? 0 : 4200, () => {
		city.enabled = true;
		ui.introOn = false;
	});
};
const replayIntro = () => {
	resetPreview();
	openWelcome(false);
};
// threlte/boot.js calls this once the city is ready to be seen.
const start = () => {
	let seen = false;
	try {
		seen = localStorage.getItem('dsf-welcomed') === '1';
	} catch {
		// Storage can be blocked (private mode); the intro just shows again.
	}
	if (!seen) openWelcome(true);
	else {
		ui.introOn = true;
		city.enabled = false;
		setTimeout(
			() =>
				city.fly(OVERVIEW.p, OVERVIEW.t, reduce ? 0 : 3200, () => {
					city.enabled = true;
					ui.introOn = false;
				}),
			400
		);
	}
};

export { openWelcome, closeWelcome, replayIntro, start };
