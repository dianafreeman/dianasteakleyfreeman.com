import { THREE } from '$lib/city/core/three.js';
import { PAL, ctx } from '$lib/city/core/materials.js';
import { stage, color, range } from '$lib/city/dev/stories.js';
import { fronts, loft, loftCols, office, officeCols, tower, twoflat, waterTower } from './kit.js';

// The background blocks the city fills its districts with. The city picks each one's size within
// a range and its color from a list in kit.js; the stories start in the middle of each range.
// Which windows are lit is random, as in the city.

// The kit builds on the board's surface (y = 0.14) at a footprint (x is passed to build). Each
// story shows the building as the city has it and, beside it, with an architect's model's relief
// (see relief in kit.js); `look` shows one or both.
const LOOKS = ['Both', 'As built', 'Relief'];
const onBoard = (build) => (o) => {
	const g = new THREE.Group();
	g.userData.base = 0.14;
	const gap = (o.w ?? 1.5) / 2 + 0.7,
		at = {
			Both: [
				[false, -gap],
				[true, gap]
			],
			'As built': [[false, 0]],
			Relief: [[true, 0]]
		};
	(at[o.look] || at.Both).forEach(([on, x]) => {
		ctx.relief = on;
		try {
			build(g, o, x);
		} finally {
			ctx.relief = false;
		}
	});
	return g;
};
const look = { look: { control: 'inline-radio', options: LOOKS } };
const size = (w, d, h) => ({ w: range(...w), d: range(...d), h: range(...h) });

export default {
	title: 'City/Buildings',
	parameters: { layout: 'fullscreen' }
};

export const TwoFlat = {
	name: 'Two-flat',
	render: stage(
		onBoard((g, o, x) => twoflat(g, x, 0, o.w, o.d, o.h, o.color, true, o.bay, { litP: o.litP }))
	),
	args: { look: 'Both', color: fronts[0], w: 1.4, d: 2.05, h: 2.45, bay: true, litP: 0.6 },
	argTypes: { ...look, color, ...size([1.0, 1.8], [1.6, 2.6], [2.0, 3.0]), litP: range(0, 1) }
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
