import { Group } from '../core/three.js';
import { V } from '../core/env.js';
import { heights, loopPoints } from '../build/scenery.js';
import { BRANCH, L, LAND, RIVER, STREETS } from '../plan.js';
import { K, S, put, scaleLight } from './kit.js';

// The L, from the scenery kit (build/scenery.js). It runs as a closed loop (plan.js): Lake St
// (beside the river), Michigan Av, Cermak Rd, and Wacker beside the South Branch, so it circles
// downtown and the blocks with City Hall and the Library, with a spur north along the branch,
// over the river, to the edge. Corners are the kit's curves so the train can bend around them.
// Supports stand along the straight legs, not over water or in a crossing street. Returns the
// loop's path (the train follows it, world/traffic.js), the stations, the supports (a driven car
// bumps into them, run/rides/drive.js) and the train's front window for the ride.
const SUPPORT_STEP = 5.1, // the kit's spacing of its supports along a track, in its units
	SUPPORT_SIDE = 1.05; // and how far each of a pair stands from the track's center line
const CAB_SCALE = 0.25; // the front window, made for the camera at the kit's size, drawn closer
const elevated = (ctx, scenery) => {
	const LOOP = L.loop,
		r = L.curveR;
	// The loop's center line, in the kit's units, and the path the train follows along it.
	const loop = loopPoints({
		left: LOOP.x0 * K,
		right: LOOP.x1 * K,
		back: LOOP.z0 * K,
		front: LOOP.z1 * K,
		radius: r * K
	});
	const lpath = loop.map(([x, z]) => V(x * S, 0, z * S));
	const spur = [
		[LOOP.x0 * K, (LOOP.z0 + r) * K],
		[LOOP.x0 * K, (LAND.z0 + 0.3) * K]
	];
	// Where a support may stand: not over the water, and not in a street crossing the leg.
	const canStand = (kx, kz) => {
		const x = kx * S,
			z = kz * S;
		if (Math.abs(x - BRANCH.x) < BRANCH.half + 0.3) return false;
		if (x > BRANCH.x && z > RIVER.z0 - 0.3 && z < RIVER.z1 + 0.3) return false;
		const alongZ = Math.abs(x - LOOP.x0) < 0.3 || Math.abs(x - LOOP.x1) < 0.3;
		const across = alongZ
			? [STREETS.lake, STREETS.randolph, STREETS.cermak].map((s) => z - s)
			: [STREETS.wacker, STREETS.state, STREETS.michigan].map((s) => x - s);
		return !across.some((d) => Math.abs(d) < 0.75);
	};
	const tracks = [
		scenery.track({ points: loop, canStand }),
		scenery.track({ points: spur, closed: false, canStand })
	];
	tracks.forEach((t) => put(ctx, t, 0, 0));

	// The supports, where the kit stands them (its spacing along the center line), for the ride.
	const pillars = [];
	tracks.forEach(({ userData: { curve, length } }) => {
		const n = Math.floor(length / SUPPORT_STEP);
		for (let i = 0; i < n; i++) {
			const u = (i + 0.5) / n,
				p = curve.getPointAt(u),
				t = curve.getTangentAt(u);
			if (!canStand(p.x, p.z)) continue;
			[-1, 1].forEach((side) =>
				pillars.push(
					V((p.x - side * SUPPORT_SIDE * t.z) * S, 0, (p.z + side * SUPPORT_SIDE * t.x) * S)
				)
			);
		}
	});

	// The two stations sit on opposite sides of the loop and at opposite ends: State/Lake at the
	// east end of Lake, Cermak at the west end of Cermak, each just short of the corner's curve,
	// with its platform toward the block beside the track (the kit's track runs along a station's
	// +z side, its center 2.75 of the kit's units from the center line).
	const END = r + 1.6,
		OFF = 2.75 * S;
	const STATIONS = [
		{ name: 'State/Lake', x: LOOP.x1 - END, z: LOOP.z0 + OFF, ry: Math.PI },
		{ name: 'Cermak', x: LOOP.x0 + END, z: LOOP.z1 - OFF, ry: 0 }
	];
	STATIONS.forEach((st) => {
		const g = put(ctx, scenery.station({ name: st.name, length: 8 }), st.x, st.z, { ry: st.ry });
		g.traverse((o) => o.isPointLight && scaleLight(o));
		const half = 4 - 0.8; // where the kit stands a station's legs, from its center
		[-half, half].forEach((x) => pillars.push(g.localToWorld(V(x, -heights.track, -0.3)).setY(0)));
	});

	// The train's front window, for the ride (run/rides/train.js): the kit made it to hang on the
	// camera at its own size; here it hangs on a rig that follows the camera, smaller and closer,
	// so it stays inside the street. Its parts are hidden until a ride, and its lamp is left out
	// (one more point light would cost every lit pixel in the city).
	const cab = new Group();
	cab.name = 'cab';
	const frame = scenery.trainCab();
	frame.children.filter((o) => o.isLight).forEach((o) => frame.remove(o));
	cab.add(frame);
	cab.scale.setScalar(CAB_SCALE);
	cab.traverse((o) => {
		if (o.isMesh) o.visible = false;
	});
	ctx.add(cab);

	return { lpath, STATIONS, pillars, DECK_Y: L.deckY, cab };
};

export { elevated };
