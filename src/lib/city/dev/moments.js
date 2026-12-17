import { H } from '../threlte/handles.js';
import { OVERVIEW, city } from '../camera/cameras.js';
import { openWelcome } from '../run/welcome.js';
import { startPreview } from '../run/preview.js';
import { openAsk } from '../run/rides/offer.js';
import { rideState } from '../run/rides/ride.js';
import { startDrive } from '../run/rides/drive.js';
import { startTrain } from '../run/rides/train.js';
import { moment } from '../run/state.svelte.js';

// Moments: named scenes of the experience, each set up from a fresh page so it can be looked at
// on its own. Open one with ?moment=name (add &live to keep the city moving), or from Storybook's
// Moments stories (stories/lib/city/dev/moments.stories.js, which lists them by these names; it can't import
// this module, which needs the city loaded). The city holds still in a moment unless it is
// live (see run/frame.js). Each run starts from the whole city, as a visitor would
// after the welcome, without the welcome itself.

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Resolves once a ride has started (rides fade in first).
const riding = async () => {
	while (!rideState()) await wait(50);
	return rideState();
};

const MOMENTS = {
	// Dialogs
	intro: {
		run: () => openWelcome(true)
	},
	offer: {
		// Over City Hall, where the fifth move of the test route lands.
		run: async () => {
			startPreview('services', true);
			await wait(1200);
			openAsk();
		}
	},
	// Rides
	drive: {
		run: () => startDrive('home')
	},
	'drive-door': {
		// The drive starts 1.6 back from City Hall's curb, heading for it; this rolls it up to the
		// door, where the way in is offered.
		run: async () => {
			startDrive('services');
			const d = await riding();
			d.P.x += Math.cos(d.P.h) * 1.4;
			d.P.z -= Math.sin(d.P.h) * 1.4;
			d.snap = true;
		}
	},
	'train-station': {
		// Boards at Cermak and rides straight to the next stop, where the train has just pulled in.
		run: async () => {
			startTrain('home');
			const t = await riding();
			t.wait = 0;
			t.step(1e-4); // leaves: sets the next stop as its target
			H.train[0].t = t.target;
			t.step(0); // arrives
			t.snap = true;
		}
	},
	'train-between': {
		run: async () => {
			startTrain('home');
			const t = await riding();
			t.wait = 0;
			t.step(1e-4);
			H.train[0].t = (H.train[0].t + t.target) / 2;
			t.v = 2.4;
			t.snap = true;
		}
	}
};

const play = async (id) => {
	moment.booted = id;
	const m = MOMENTS[id];
	city.set(OVERVIEW.p, OVERVIEW.t);
	city.enabled = true;
	if (!m) {
		console.warn(`No moment named "${id}". Moments: ${Object.keys(MOMENTS).join(', ')}`);
		return;
	}
	await m.run();
};

export { MOMENTS, play };
