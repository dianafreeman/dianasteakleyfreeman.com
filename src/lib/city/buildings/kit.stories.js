import { THREE } from '$lib/city/core/three.js';
import { PAL } from '$lib/city/core/materials.js';
import { stage, color, range } from '$lib/city/dev/stories.js';
import { fronts, loft, loftCols, office, officeCols, tower, twoflat, waterTower } from './kit.js';

// The background blocks the city fills its districts with. The city picks each one's size within
// a range and its color from a list in kit.js; the stories start in the middle of each range.
// Which windows are lit is random, as in the city.

// The kit builds on the board's surface (y = 0.14) at a footprint; these build at the middle.
const onBoard = (build) => (o) => {
	const g = new THREE.Group();
	g.userData.base = 0.14;
	build(g, o);
	return g;
};
const size = (w, d, h) => ({ w: range(...w), d: range(...d), h: range(...h) });

export default {
	title: 'City/Buildings',
	parameters: { layout: 'fullscreen' }
};

export const TwoFlat = {
	name: 'Two-flat',
	render: stage(
		onBoard((g, o) => twoflat(g, 0, 0, o.w, o.d, o.h, o.color, true, o.bay, { litP: o.litP }))
	),
	args: { color: fronts[0], w: 1.4, d: 2.05, h: 2.45, bay: true, litP: 0.6 },
	argTypes: { color, ...size([1.0, 1.8], [1.6, 2.6], [2.0, 3.0]), litP: range(0, 1) }
};

export const Office = {
	render: stage(onBoard((g, o) => office(g, 0, 0, o.w, o.d, o.h, o.color))),
	args: { color: officeCols[0], w: 1.6, d: 3.05, h: 4.4 },
	argTypes: { color, ...size([1.0, 2.4], [2.4, 3.6], [3.0, 6.0]) }
};

export const Loft = {
	render: stage(
		onBoard((g, o) => loft(g, 0, 0, o.w, o.d, o.h, o.color, { waterTower: o.waterTower }))
	),
	args: { color: loftCols[0], w: 1.9, d: 3.0, h: 3.1, waterTower: true },
	argTypes: { color, ...size([1.2, 2.6], [2.2, 4.0], [2.2, 4.2]) }
};

export const Tower = {
	render: stage(onBoard((g, o) => tower(g, 0, 0, o.w, o.d, o.h, o.color, { litP: o.litP }))),
	args: { color: PAL.blue, w: 1.3, d: 1.3, h: 5.2, litP: 0.5 },
	argTypes: { color, ...size([0.8, 1.8], [0.8, 1.8], [3.0, 8.0]), litP: range(0, 1) }
};

export const WaterTower = {
	render: stage(() => {
		const g = new THREE.Group();
		waterTower(g, 0, 0, 0);
		return g;
	})
};
