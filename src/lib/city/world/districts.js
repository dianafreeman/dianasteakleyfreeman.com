import { Group } from '../core/three.js';
import { banner } from '../build/street.js';

// Lamp posts carry a banner in their district's color, the way Chicago marks its neighborhoods.
const BANNERS = {
	systems: [
		[-15.5, -2.95],
		[-15.5, -1.45],
		[-15.5, 3.05],
		[-20.35, -1.45],
		[-20.35, 3.05]
	],
	society: [
		[-11.15, -1.45],
		[-4.75, 3.05],
		[-3.25, 3.05],
		[2.25, 3.05],
		[-3.25, -1.45],
		[5.05, -1.45]
	],
	science: [
		[-3.25, 11.15],
		[2.25, 11.15]
	],
	neighborhood: [
		[-4.75, 11.15],
		[-11.15, 11.15],
		[-11.15, 4.25],
		[-15.5, 11.15]
	]
};
const districts = (ctx, { districts }) => {
	const g = new Group();
	ctx.add(g);
	const banners = districts.flatMap((d) =>
		(BANNERS[d.id] || []).map(([x, z]) =>
			g.add(ctx.place(banner(ctx, { color: d.color }), { x, y: 0.14, z }))
		)
	);
	return { banners };
};

export { BANNERS, districts };
