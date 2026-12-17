import { stage, range } from '$lib/city/dev/stories.js';
import { lCar } from '$lib/city/build/vehicles.js';
import { station, track } from '$lib/city/build/elevated.js';

// The L: a car, a length of its track and a station. In the city the track runs the loop in
// plan.js and the two stations sit on it (world/elevated.js); the car also has a story under
// Scenery/Vehicles.

export default {
	title: 'Scenery/The L',
	parameters: { layout: 'fullscreen' }
};

export const LCar = {
	name: 'L car',
	render: stage(lCar)
};

export const Track = {
	render: stage(track),
	args: { len: 3.8, pillars: 2 },
	argTypes: { len: range(1, 8, 0.1), pillars: range(0, 4, 1) }
};

export const Station = {
	render: stage(station),
	args: { name: 'State/Lake', entrance: -1 },
	argTypes: {
		entrance: {
			control: { type: 'select', labels: { '-1': 'West', 0: 'None', 1: 'East' } },
			options: [-1, 0, 1]
		}
	}
};
