import { PAL } from '$lib/city/look.js';
import { stage, color, range } from '$lib/city/dev/stories.js';
import {
	fronts,
	loft,
	loftCols,
	office,
	officeCols,
	tower,
	twoflat,
	waterTower
} from '$lib/city/build/kit.js';

// The background blocks the city fills its districts with (world/blocks.js). The city picks each
// one's size within a range and its color from a list in kit.js; the stories start in the middle
// of each range. Which windows are lit is random, as in the city.

const size = (w, d, h) => ({ w: range(...w), d: range(...d), h: range(...h) });

export default {
	title: 'Decorative buildings/Building kit',
	parameters: { layout: 'fullscreen' }
};

export const TwoFlat = {
	name: 'Two-flat',
	render: stage((ctx, o) =>
		twoflat(ctx, {
			w: o.w,
			d: o.d,
			h: o.h,
			color: o.color,
			scenery: true,
			front: o.bay,
			litP: o.litP,
			door: o.door && o.doorColor
		})
	),
	args: {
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
		color,
		doorColor: color,
		...size([1.0, 1.8], [1.6, 2.6], [2.0, 3.0]),
		litP: range(0, 1)
	}
};

export const Office = {
	render: stage(office),
	args: { color: officeCols[0], w: 1.6, d: 3.05, h: 4.4 },
	argTypes: { color, ...size([1.0, 2.4], [2.4, 3.6], [3.0, 6.0]) }
};

export const Loft = {
	render: stage(loft),
	args: { color: loftCols[0], w: 1.9, d: 3.0, h: 3.1, waterTower: true },
	argTypes: { color, ...size([1.2, 2.6], [2.2, 4.0], [2.2, 4.2]) }
};

export const Tower = {
	render: stage(tower),
	args: { color: PAL.blue, w: 1.3, d: 1.3, h: 5.2, litP: 0.5 },
	argTypes: { color, ...size([0.8, 1.8], [0.8, 1.8], [3.0, 8.0]), litP: range(0, 1) }
};

export const WaterTower = {
	render: stage(waterTower)
};
