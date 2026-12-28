import { Group } from '../core/three.js';
import { createTableShadow } from '../build/scenery.js';
import {
	BLOCK_COLUMNS,
	BRANCH,
	LAKE,
	LAND,
	RIVER,
	STREETS,
	THEATRE_SQUARE,
	WEST_LOOP
} from '../plan.js';
import { K, S, put } from './kit.js';

// The board, from the scenery kit (build/scenery.js): the walnut base and the shadow it casts on
// the sky, the street-level slabs, the river and its South Branch with their curbs, the lake and
// its beach, the pier, the blocks the buildings stand on, the rail yard, theatre square's plaza
// and a crosswalk, and the lane markings that show only while driving (run/rides/drive.js).
// Ground pieces sit at their own heights (the street is y = 0), so they are placed by x and z.
// Returns the pads for the blocks (world/blocks.js) and the ride (a driven car can't cross
// them), and the markings.
const OVERLAP = 0.2 * S; // water overlaps the slabs so no seam shows
const ground = (ctx, scenery) => {
	const WEST_BANK = BRANCH.x - BRANCH.half,
		EAST_BANK = BRANCH.x + BRANCH.half;
	// A ground piece over a rectangle of the board.
	const over = (make, x0, x1, z0, z1, ry = 0) =>
		put(ctx, make({ w: (x1 - x0) * K, d: (z1 - z0) * K }), (x0 + x1) / 2, (z0 + z1) / 2, { ry });

	const shadow = createTableShadow();
	put(ctx, shadow, 0, 0, { y: shadow.position.y });
	over(scenery.base, LAND.x0 - 0.8 * S, LAKE.x1 + 0.8 * S, LAND.z0 - 0.8 * S, LAND.z1 + 0.8 * S);

	// The land: the West Loop's bank, and east of the branch the two banks of the main stem.
	over(scenery.slab, LAND.x0, WEST_BANK, LAND.z0, LAND.z1);
	over(scenery.slab, EAST_BANK, LAND.x1, LAND.z0, RIVER.z0);
	over(scenery.slab, EAST_BANK, LAND.x1, RIVER.z1, LAND.z1);
	// The water: the branch the length of the board, the stem from it to the lake, and the lake.
	over(scenery.river, WEST_BANK - OVERLAP, EAST_BANK + OVERLAP, LAND.z0, LAND.z1);
	over(scenery.river, BRANCH.x, LAND.x1 + OVERLAP, RIVER.z0 - OVERLAP, RIVER.z1 + OVERLAP);
	over(scenery.lake, LAKE.x0 - OVERLAP, LAKE.x1, LAND.z0, LAND.z1);

	// Curbs along the banks, broken where a bridge crosses (so a driven car rolls on) and where
	// the stem leaves the branch; the beach along the lakefront, broken where the stem comes in.
	// A curb on the stem runs along x; the kit's runs along z, so its sides are swapped.
	const gaps = (from, to, breaks) => {
		const runs = [];
		let at = from;
		breaks
			.sort((a, b) => a[0] - b[0])
			.forEach(([a, b]) => {
				if (a > at) runs.push([at, a]);
				at = Math.max(at, b);
			});
		if (to > at) runs.push([at, to]);
		return runs;
	};
	const span = (at, half) => [at - half, at + half];
	const crossings = [STREETS.lake, STREETS.randolph, STREETS.cermak].map((z) => span(z, 0.6)),
		stem = [span(RIVER.z, (RIVER.z1 - RIVER.z0) / 2 + 0.3)];
	const curbZ = (x, w, runs) =>
		runs.forEach(([z0, z1]) => put(ctx, scenery.curb({ w, d: (z1 - z0) * K }), x, (z0 + z1) / 2));
	const curbX = (z, runs) =>
		runs.forEach(([x0, x1]) =>
			put(ctx, scenery.curb({ w: (x1 - x0) * K, d: 0.6 }), (x0 + x1) / 2, z)
		);
	curbZ(WEST_BANK, 0.6, gaps(LAND.z0, LAND.z1, crossings));
	curbZ(EAST_BANK, 0.6, gaps(LAND.z0, LAND.z1, [...crossings, ...stem]));
	const stemBridges = [span(STREETS.state, 0.6), span(STREETS.michigan, 0.6), span(5.9, 0.75)];
	[RIVER.z0, RIVER.z1].forEach((z) => curbX(z, gaps(EAST_BANK + 0.3, LAND.x1, stemBridges)));
	curbZ(LAND.x1, 1.8, gaps(LAND.z0, LAND.z1, stem));
	put(ctx, scenery.pier({ length: 4.4 * K }), 9.7, 6.2);

	// The blocks: a raised sidewalk with a lawn inside, by kind ('walk', 'park', 'campus', 'yard',
	// 'loft'), and the rail yard ('rail'). The buildings stand on the lawns (world/blocks.js) and a
	// driven car can't cross any of them.
	const pads = [];
	const pad = (x0, x1, z0, z1, kind = 'walk') => {
		if (kind === 'rail')
			// The kit's yard runs its tracks along z; here they run along x, so it is turned.
			put(
				ctx,
				scenery.railYard({ w: (z1 - z0) * K, d: (x1 - x0) * K }),
				(x0 + x1) / 2,
				(z0 + z1) / 2,
				{
					ry: Math.PI / 2
				}
			);
		else over(scenery.block, x0, x1, z0, z1);
		pads.push({ x0, x1, z0, z1, kind });
	};
	BLOCK_COLUMNS.forEach(([a, b], i) => {
		pad(a, b, -1.6, 2.9, i === 2 ? 'park' : 'walk');
		pad(a, b, 4.1, 11.3, i === 2 ? 'park' : i === 1 ? 'campus' : 'walk');
		pad(a, b, -12.4, -4.7, i === 2 ? 'park' : 'walk');
	});
	// Across the South Branch: the West Loop (Systems) to the north with its rail yard, and to the
	// south the Apartment and two two-flats on a lawn.
	pad(...WEST_LOOP, -12.4, -6.6, 'rail');
	pad(...WEST_LOOP, -6.4, -2.8, 'loft');
	pad(...WEST_LOOP, -1.6, 2.9, 'loft');
	pad(...WEST_LOOP, 4.1, 11.3, 'yard');

	// Theatre square's plaza, on its block, and the crosswalk over Randolph in front of it.
	const [sx0, sx1, sz0, sz1] = THEATRE_SQUARE,
		sx = (sx0 + sx1) / 2;
	over(scenery.plaza, sx0 + 0.25, sx1 - 0.25, sz0 + 0.3, sz1 - 0.3);
	put(ctx, scenery.crosswalk({ stripes: 6, reach: 1.2 * K }), sx, STREETS.randolph);

	// Lane dashes along the streets, except where they cross the water: for the driving view,
	// hidden until a drive starts.
	const markings = new Group();
	markings.name = 'markings';
	ctx.add(markings);
	const dashes = (x0, x1, z0, z1, ry = 0) => {
		const length = ry ? z1 - z0 : x1 - x0,
			g = scenery.laneMarkings({ length: length * K });
		g.scale.setScalar(S);
		ctx.place(g, { x: (x0 + x1) / 2, z: (z0 + z1) / 2, ry });
		markings.add(g);
	};
	const edge = 0.4;
	[STREETS.westLoop, STREETS.state, STREETS.michigan, STREETS.lakeShore].forEach((x) =>
		gaps(LAND.z0 + edge, LAND.z1 - edge, x > BRANCH.x ? [span(RIVER.z, 0.9)] : []).forEach(
			([z0, z1]) => dashes(x, x, z0, z1, Math.PI / 2)
		)
	);
	[STREETS.lake, STREETS.randolph, STREETS.cermak].forEach((z) =>
		gaps(LAND.x0 + edge, LAND.x1 - edge, [span(BRANCH.x, 0.9)]).forEach(([x0, x1]) =>
			dashes(x0, x1, z, z)
		)
	);

	return { pads, markings };
};

export { ground };
