import { Group } from '../core/three.js';
import { PAL } from '../look.js';
import { THEATRE_SQUARE } from '../plan.js';
import { footprint } from '../content/places.js';
import { fronts, loft, loftCols, office, officeCols, tower, twoflat } from '../build/kit.js';
import { hancock, sears } from '../build/skyscrapers.js';
import { streetLamp, tree } from '../build/street.js';

// The background city: offices and two-flats on the downtown blocks, lofts and a rail yard in
// the West Loop, the two skyscrapers and the towers behind downtown, the trees and the street
// lamps. Each block is filled along its street side, skipping any spot a place (content/places.js)
// stands on or that is kept clear.
const blocks = (ctx, { pads, places }) => {
	const scenery = new Group();
	ctx.add(scenery);
	const at = (g, x, z, ry = 0, y = 0) => scenery.add(ctx.place(g, { x, y, z, ry }));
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
						at(office(ctx, { w, d, h, color: ctx.pick(officeCols) }), x + w / 2, 0.9);
					x += w + 0.12;
				}
				return;
			}
			[
				['front', (d) => p.z1 - STOOP - d / 2],
				['back', (d) => p.z0 + EDGE + d / 2]
			]
				.filter(([row]) => row === 'front' || p.kind === 'walk')
				.forEach(([row, rowAt]) => {
					for (let x = p.x0 + EDGE; x < p.x1 - 1.0; ) {
						const w = 1.2 + ctx.rnd() * 0.35,
							d = 1.9 + ctx.rnd() * 0.3,
							h = 2.3 + ctx.rnd() * 0.35,
							cz = rowAt(d);
						if (x + w > p.x1 - EDGE) break;
						if (!occupied(x, x + w, cz - d / 2, cz + d / 2))
							at(
								twoflat(ctx, {
									w,
									d,
									h,
									color: ctx.pick(fronts),
									scenery: true,
									front: row === 'front'
								}),
								x + w / 2,
								cz
							);
						x += w + 0.1;
					}
				});
		});

	// West Loop: brick lofts, some with water towers, plus a rail yard. rowAt(d) is where a row's
	// loft of depth d is centered.
	const loftRow = (p, rowAt, dMin, dSpan) => {
		for (let x = p.x0 + EDGE; x < p.x1 - 1.2; ) {
			const w = 1.5 + ctx.rnd() * 0.8,
				d = dMin + ctx.rnd() * dSpan,
				h = 2.4 + ctx.rnd() * 1.4,
				cz = rowAt(d);
			if (x + w > p.x1 - EDGE) break;
			if (!occupied(x, x + w, cz - d / 2, cz + d / 2))
				at(loft(ctx, { w, d, h, color: ctx.pick(loftCols) }), x + w / 2, cz);
			x += w + 0.12;
		}
	};
	const railYard = (x0, x1, z0, z1) => {
		const len = x1 - x0,
			cx = (x0 + x1) / 2;
		ctx.box(len, 0.03, z1 - z0, ctx.mat('#8a817a'), cx, 0.14, (z0 + z1) / 2, scenery, 0.02, true);
		const tracks = [];
		for (let z = z0 + 0.6; z < z1 - 0.4; z += 1.0) tracks.push(z);
		tracks.forEach((z) =>
			[-0.16, 0.16].forEach((dz) =>
				ctx.box(len - 0.2, 0.04, 0.04, ctx.mat('#141518'), cx, 0.17, z + dz, scenery, 0.01)
			)
		);
		const cars = ['#7a3b32', '#4f6b5c', '#3c4a6b', '#8c6a3c'];
		tracks.forEach((z) => {
			for (let x = x0 + 0.4; x < x1 - 1.2; x += 1.25)
				if (ctx.rnd() < 0.55)
					ctx.box(1.05, 0.42, 0.42, ctx.mat(ctx.pick(cars)), x + 0.52, 0.2, z, scenery, 0.04, true);
		});
	};
	pads
		.filter((p) => p.kind === 'loft')
		.forEach((p) => {
			const depth = p.z1 - p.z0;
			if (p.z0 < -10) {
				railYard(p.x0, p.x1, p.z0 + 0.2, p.z1 - 3.6);
				loftRow(p, (d) => p.z1 - EDGE - d / 2, 2.4, 0.5);
			} else if (depth < 5) loftRow(p, () => (p.z0 + p.z1) / 2, 3.2, 0.5);
			else {
				loftRow(p, (d) => p.z1 - EDGE - d / 2, 2.6, 0.4);
				loftRow(p, (d) => p.z0 + EDGE + d / 2, 2.6, 0.4);
			}
		});

	// The skyline behind downtown.
	at(sears(ctx, { s: 0.82 }), -8.0, -8.6);
	at(hancock(ctx), 0.6, -9.6);
	[
		[-10.4, -11.2, 1.4, 1.4, 5.2, '#6f7684'], // dark glass
		[-10.6, -6.2, 1.3, 1.6, 3.6, '#a5958a'], // brown granite
		[-5.8, -11.2, 1.3, 1.3, 6.6, '#d9d2c4'],
		[-5.6, -6.0, 1.2, 1.2, 4.4, '#c9b9a3'], // limestone
		[-2.4, -6.2, 1.4, 1.2, 5.8, '#8f96a3'], // steel and glass
		[-2.5, -11.3, 1.2, 1.2, 4.2, '#d6cbb8'], // terra cotta
		[1.9, -6.0, 1.0, 1.1, 3.4, PAL.cream],
		[-1.0, -6.0, 1.0, 1.0, 7.4, '#cfd6e4']
	].forEach(([x, z, w, d, h, color]) => at(tower(ctx, { w, d, h, color }), x, z));

	const trees = [];
	const plantTree = (x, z, scale = 1) => {
		const g = tree(ctx, { scale });
		at(g, x, z, 0, 0.14);
		trees.push(g);
	};
	pads
		.filter((p) => p.kind === 'park')
		.forEach((p) => {
			for (let i = 0; i < 7; i++)
				plantTree(
					p.x0 + 0.4 + ctx.rnd() * (p.x1 - p.x0 - 0.8),
					p.z0 + 0.5 + ctx.rnd() * (p.z1 - p.z0 - 1)
				);
		});
	[-10.6, -9.0, -7.3, -5.6, -2.2, -0.9, 0.7, 2.1].forEach((x) => plantTree(x, 4.22, 0.7));
	// Green blocks: lawn with trees around the edges, skipping any spot a building stands on.
	const grounds = (p, keepOut = []) => {
		const cx = (p.x0 + p.x1) / 2,
			clear = (x, z) =>
				!occupied(x - 0.35, x + 0.35, z - 0.35, z + 0.35) &&
				!keepOut.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
		[p.x0 + 0.45, p.x1 - 0.45].forEach((x) =>
			[p.z0 + 0.6, p.z0 + 2.2, p.z1 - 2.6, p.z1 - 0.9].forEach(
				(z) => clear(x, z) && plantTree(x, z, 0.85)
			)
		);
		[cx - 1.6, cx, cx + 1.6].forEach(
			(x) => clear(x, p.z0 + 0.55) && plantTree(x, p.z0 + 0.55, 0.75)
		);
	};
	// Library grounds: the whole block is lawn, with a path from the door's step to the street.
	pads
		.filter((p) => p.kind === 'campus')
		.forEach((p) => {
			const lib = places.find((c) => c.kind === 'library'),
				from = lib.z + lib.d / 2 + 0.3;
			ctx.box(
				1.0,
				0.02,
				p.z1 - from,
				ctx.mat('#d8cfc4', { tex: 'paving' }),
				lib.x,
				0.14,
				(from + p.z1) / 2,
				scenery,
				0.02
			);
			grounds(p);
		});
	// A yard block on a lawn, landscaped like the Library grounds: two two-flats side by side at
	// the north end, turned to face the street behind them, and Home (content/places.json)
	// staggered in front of the slot east of them, facing south. They are Home's size, so Home is
	// no bigger than its neighbors.
	pads
		.filter((p) => p.kind === 'yard')
		.forEach((p) => {
			const w = 1.45,
				gap = 0.1,
				d = 2.1,
				x0 = (p.x0 + p.x1) / 2 - 1.5 * w - gap,
				cz = p.z0 + STOOP + d / 2,
				doors = ['#2f4a3c', '#5a2a2a'];
			for (let i = 0; i < 2; i++) {
				const x = x0 + w / 2 + i * (w + gap),
					h = 2.3 + ctx.rnd() * 0.3,
					color = ctx.pick(fronts);
				at(twoflat(ctx, { w, d, h, color, scenery: true, door: doors[i] }), x, cz, Math.PI);
			}
			// Their fronts face north now, so the trees keep clear of the stoops on that side.
			grounds(p, [[x0 - 0.4, x0 + 2 * w + gap + 0.4, cz - d / 2 - 1.06, cz + d / 2 + 0.4]]);
		});

	[
		[-4.75, -1.2],
		[-4.75, 1.8],
		[-4.75, 5.0],
		[-4.75, 8.0],
		[2.25, -1.2],
		[2.25, 1.8],
		[2.25, 5.0],
		[2.25, 8.0],
		[-8.0, 3.05],
		[-1.9, 3.05],
		[-8.0, 11.2],
		[0.1, 11.25],
		[5.15, -8],
		[5.15, 0],
		[5.15, 8]
	].forEach(([x, z]) => at(streetLamp(ctx), x, z, 0, 0.14));

	return { scenery, trees };
};

export { blocks };
