import { THREE } from '$lib/city/core/three.js';
import { PAL } from '$lib/city/core/materials.js';
import { stage, color, range, onBoard, look } from '$lib/city/dev/stories.js';
import { fronts, loft, loftCols, office, officeCols, tower, twoflat, waterTower } from './kit.js';

// The background blocks the city fills its districts with. The city picks each one's size within
// a range and its color from a list in kit.js; the stories start in the middle of each range.
// Which windows are lit is random, as in the city.

const size = (w, d, h) => ({ w: range(...w), d: range(...d), h: range(...h) });

export default {
	title: 'City/Buildings',
	parameters: { layout: 'fullscreen' }
};

export const TwoFlat = {
	name: 'Two-flat',
	render: stage(
		onBoard((g, o, x) =>
			twoflat(g, x, 0, o.w, o.d, o.h, o.color, true, o.bay, {
				litP: o.litP,
				door: o.door && o.doorColor
			})
		)
	),
	args: {
		look: 'Both',
		color: fronts[0],
		w: 1.4,
		d: 2.05,
		h: 2.45,
		bay: true,
		door: true,
		doorColor: '#3b2b24',
		litP: 0.6
	},
	argTypes: {
		...look,
		color,
		doorColor: color,
		...size([1.0, 1.8], [1.6, 2.6], [2.0, 3.0]),
		litP: range(0, 1)
	}
};

export const Office = {
	render: stage(onBoard((g, o, x) => office(g, x, 0, o.w, o.d, o.h, o.color))),
	args: { look: 'Both', color: officeCols[0], w: 1.6, d: 3.05, h: 4.4 },
	argTypes: { ...look, color, ...size([1.0, 2.4], [2.4, 3.6], [3.0, 6.0]) }
};

export const Loft = {
	render: stage(
		onBoard((g, o, x) => loft(g, x, 0, o.w, o.d, o.h, o.color, { waterTower: o.waterTower }))
	),
	args: { look: 'Both', color: loftCols[0], w: 1.9, d: 3.0, h: 3.1, waterTower: true },
	argTypes: { ...look, color, ...size([1.2, 2.6], [2.2, 4.0], [2.2, 4.2]) }
};

export const Tower = {
	render: stage(onBoard((g, o, x) => tower(g, x, 0, o.w, o.d, o.h, o.color, { litP: o.litP }))),
	args: { look: 'Both', color: PAL.blue, w: 1.3, d: 1.3, h: 5.2, litP: 0.5 },
	argTypes: { ...look, color, ...size([0.8, 1.8], [0.8, 1.8], [3.0, 8.0]), litP: range(0, 1) }
};

export const WaterTower = {
	render: stage(() => {
		const g = new THREE.Group();
		waterTower(g, 0, 0, 0);
		return g;
	})
};
