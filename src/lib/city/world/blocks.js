import { heights } from '../build/scenery.js';
import { THEATRE_SQUARE } from '../plan.js';
import { footprint } from '../content/places.js';
import { K, put } from './kit.js';

// The background city: the kit's ordinary buildings (build/buildings.js) on the downtown blocks'
// lawns, in the West Loop, and behind downtown with the two skyscrapers; and the trees, from the
// scenery kit. Each block is filled along its street side, skipping any spot a place
// (content/places.js) stands on or that is kept clear. Sizes are in the city's units; the kits
// build at their own scale (world/kit.js), and the same seed always gives the same building.
const blocks = (ctx, { pads, places, kit, scenery }) => {
	let seed = 0;
	const building = (w, h, d) => kit.ordinary({ w: w * K, h: h * K, d: d * K, seed: seed++ });
	const stand = (g, x, z, ry = 0) => put(ctx, g, x, z, { y: heights.lawn, ry });
	// Whether a footprint overlaps a place (with a margin) or a reserved square.
	const occupied = (x0, x1, z0, z1) =>
		places.some((c) => {
			const { hx, hz } = footprint(c);
			return (
				c.stage !== 'later' &&
				x1 > c.x - hx - 0.35 &&
				x0 < c.x + hx + 0.35 &&
				z1 > c.z - hz - 0.35 &&
				z0 < c.z + hz + 0.35
			);
		}) || [THEATRE_SQUARE].some(([a, b, c0, c1]) => x1 > a && x0 < b && z1 > c0 && z0 < c1);
	// Background buildings stand back from the edges of their blocks, leaving a sidewalk all round:
	// EDGE from any edge, and a front row of two-flats STOOP from the street, so their stoops stay
	// on the block. Rows line up on the street side, so their fronts (or backs) make a straight line.
	const EDGE = 0.45,
		STOOP = 0.8;
	pads
		.filter((p) => p.kind.startsWith('walk') && p.z0 > -3)
		.forEach((p) => {
			if (p.z0 < 3) {
				for (let x = p.x0 + EDGE; x < p.x1 - 1.0; ) {
					const w = 1.3 + ctx.rnd() * 0.6,
						d = 2.9 + ctx.rnd() * 0.3,
						h = 3.3 + ctx.rnd() * 2.2;
					if (x + w > p.x1 - EDGE) break;
					if (!occupied(x, x + w, 0.9 - d / 2, 0.9 + d / 2))
						stand(building(w, h, d), x + w / 2, 0.9);
					x += w + 0.12;
				}
				return;
			}
			[
				['front', (d) => p.z1 - STOOP - d / 2],
				['back', (d) => p.z0 + EDGE + d / 2]
			]
				.filter(([row]) => row === 'front' || p.kind === 'walk')
				.forEach(([, rowAt]) => {
					for (let x = p.x0 + EDGE; x < p.x1 - 1.0; ) {
						const w = 1.2 + ctx.rnd() * 0.35,
							d = 1.9 + ctx.rnd() * 0.3,
							h = 2.3 + ctx.rnd() * 0.35,
							cz = rowAt(d);
						if (x + w > p.x1 - EDGE) break;
						if (!occupied(x, x + w, cz - d / 2, cz + d / 2))
							stand(building(w, h, d), x + w / 2, cz);
						x += w + 0.1;
					}
				});
		});

	// West Loop: bigger blocks, plus a rail yard. rowAt(d) is where a row's building of depth d is
	// centered.
	const loftRow = (p, rowAt, dMin, dSpan) => {
		for (let x = p.x0 + EDGE; x < p.x1 - 1.2; ) {
			const w = 1.5 + ctx.rnd() * 0.8,
				d = dMin + ctx.rnd() * dSpan,
				h = 2.4 + ctx.rnd() * 1.4,
				cz = rowAt(d);
			if (x + w > p.x1 - EDGE) break;
			if (!occupied(x, x + w, cz - d / 2, cz + d / 2)) stand(building(w, h, d), x + w / 2, cz);
			x += w + 0.12;
		}
	};
	pads
		.filter((p) => p.kind === 'loft')
		.forEach((p) => {
			const depth = p.z1 - p.z0;
			if (depth < 4) loftRow(p, () => (p.z0 + p.z1) / 2, 2.4, 0.5);
			else if (depth < 5) loftRow(p, () => (p.z0 + p.z1) / 2, 3.2, 0.5);
			else {
				loftRow(p, (d) => p.z1 - EDGE - d / 2, 2.6, 0.4);
				loftRow(p, (d) => p.z0 + EDGE + d / 2, 2.6, 0.4);
			}
		});

	// The skyline behind downtown: the two skyscrapers and the towers.
	stand(kit.sears(), -8.0, -8.6);
	stand(kit.hancock(), 0.6, -9.6);
	[
		[-10.4, -11.2, 1.4, 1.4, 5.2],
		[-10.6, -6.2, 1.3, 1.6, 3.6],
		[-5.8, -11.2, 1.3, 1.3, 6.6],
		[-5.6, -6.0, 1.2, 1.2, 4.4],
		[-2.4, -6.2, 1.4, 1.2, 5.8],
		[-2.5, -11.3, 1.2, 1.2, 4.2],
		[1.9, -6.0, 1.0, 1.1, 3.4],
		[-1.0, -6.0, 1.0, 1.0, 7.4]
	].forEach(([x, z, w, d, h]) => stand(building(w, h, d), x, z));

	// The trees: two originals, one of each shade, and clones of them, each turned a little and
	// sized from 0.75 to 1.25 as the kit asks. Trees on a lawn stand on it; the row along Randolph
	// stands on the sidewalk.
	const trees = [];
	const originals = [scenery.tree({ shade: 0 }), scenery.tree({ shade: 1 })];
	const plantTree = (x, z, size = 1, y = heights.lawn) => {
		const g = ctx.pick(originals).clone();
		put(ctx, g, x, z, { y, ry: ctx.rnd() * Math.PI * 2, size });
		trees.push(g);
	};
	pads
		.filter((p) => p.kind === 'park')
		.forEach((p) => {
			for (let i = 0; i < 3; i++)
				plantTree(
					p.x0 + 0.5 + ctx.rnd() * (p.x1 - p.x0 - 1),
					p.z0 + 0.7 + ctx.rnd() * (p.z1 - p.z0 - 1.4),
					0.9 + ctx.rnd() * 0.35
				);
		});
	[-9.0, -5.6, -2.2, 0.7, 2.1].forEach((x) => plantTree(x, 4.22, 0.75, heights.sidewalk));
	// Green blocks: lawn with a few trees around the edges, skipping any spot a building stands on.
	const grounds = (p, keepOut = []) => {
		const clear = (x, z) =>
			!occupied(x - 0.35, x + 0.35, z - 0.35, z + 0.35) &&
			!keepOut.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
		[p.x0 + 0.5, p.x1 - 0.5].forEach((x) =>
			[p.z0 + 0.7, p.z1 - 1.0].forEach((z) => clear(x, z) && plantTree(x, z, 0.85))
		);
	};
	// Library grounds: the whole block is lawn.
	pads
		.filter((p) => p.kind === 'campus')
		.forEach((p) => {
			grounds(p);
		});
	// A yard block on a lawn, landscaped like the Library grounds: two houses side by side at the
	// north end, turned to face the street behind them, and the Apartment (content/places.json) staggered
	// in front of the slot east of them, facing south. They are the Apartment's size, so it is no bigger
	// than its neighbors.
	pads
		.filter((p) => p.kind === 'yard')
		.forEach((p) => {
			const home = places.find((c) => c.id === 'home'),
				w = home.w,
				gap = 0.1,
				d = home.d,
				x0 = (p.x0 + p.x1) / 2 - 1.5 * w - gap,
				cz = p.z0 + STOOP + d / 2;
			for (let i = 0; i < 2; i++) {
				const x = x0 + w / 2 + i * (w + gap),
					h = home.h + ctx.rnd() * 0.3;
				stand(building(w, h, d), x, cz, Math.PI);
			}
			// Their fronts face north now, so the trees keep clear of the stoops on that side.
			grounds(p, [[x0 - 0.4, x0 + 2 * w + gap + 0.4, cz - d / 2 - 1.06, cz + d / 2 + 0.4]]);
		});

	return { trees };
};

export { blocks };
