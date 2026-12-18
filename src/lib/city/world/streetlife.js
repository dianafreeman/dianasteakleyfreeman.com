import { V } from '../core/env.js';
import { heights } from '../build/scenery.js';
import { STREETS, THEATRE_SQUARE } from '../plan.js';
import { S, put } from './kit.js';

// Life at street level, from the scenery kit (build/scenery.js), in the handoff's amounts: the
// fountain in theatre square, four street lamps, three people on the street (two of them walking
// the sidewalks, as movers, world/traffic.js) and two waiting on each platform.
const streetlife = (ctx, scenery, { addMover, STATIONS }) => {
	const sx = (THEATRE_SQUARE[0] + THEATRE_SQUARE[1]) / 2,
		sz = (THEATRE_SQUARE[2] + THEATRE_SQUARE[3]) / 2,
		PLAZA = 0.58; // the plaza's surface, in the kit's units
	put(ctx, scenery.fountain(), sx, sz + 0.2, { y: 0.5 });
	[
		[THEATRE_SQUARE[0] - 0.2, sz],
		[THEATRE_SQUARE[1] + 0.2, sz],
		[-4.75, STREETS.randolph - 0.45],
		[2.25, STREETS.randolph - 0.45]
	].forEach(([x, z]) => put(ctx, scenery.streetLamp(), x, z, { y: heights.sidewalk - 0.05 }));

	const people = [];
	let seed = 0;
	const stand = (x, z, y) =>
		people[people.push(put(ctx, scenery.person({ seed: seed++ }), x, z, { y })) - 1];
	stand(sx - 0.55, sz - 0.5, PLAZA);
	const walk = (path, speed, phase) =>
		addMover(stand(0, 0, 0), path, speed, false, heights.sidewalk * S, phase);
	walk([V(-3.2, 0, 11.2), V(2.2, 0, 11.2)], 0.22, 0.1);
	walk([V(-11.1, 0, 2.78), V(-4.8, 0, 2.78)], 0.2, 0.3);
	// On each platform, two people a little along from the station's middle.
	STATIONS.forEach((st) => {
		const toward = Math.cos(st.ry) * 0.02;
		[-0.8, -1.08].forEach((dx) => stand(st.x + dx, st.z + toward, heights.platform));
	});

	return { people };
};

export { streetlife };
