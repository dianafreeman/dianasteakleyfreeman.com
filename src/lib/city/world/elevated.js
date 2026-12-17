import { BoxGeometry, Euler, Group, InstancedMesh, Matrix4, Quaternion } from '../core/three.js';
import { V } from '../core/env.js';
import { L } from '../plan.js';
import {
	PILLAR_STEP,
	RIB,
	RIB_STEP,
	TIE,
	TIE_STEP,
	W,
	girders,
	lMats,
	pillarPair,
	station
} from '../build/elevated.js';

// The L runs as a closed loop (plan.js): Lake St (beside the river), Michigan Av, Cermak Rd, and
// Wacker beside the South Branch, so it circles downtown and the blocks with City Hall and the
// Library. Corners are quarter curves so the cars can bend around them. The pieces are
// build/elevated.js. Returns the loop's path (the train follows it, world/traffic.js), the
// stations and the pillars (a driven car bumps into them, run/rides/drive.js).
const elevated = (ctx) => {
	const g = new Group();
	ctx.add(g);
	const DECK_Y = L.deckY,
		LOOP = L.loop,
		CURVE_R = L.curveR;
	const roundedLoop = ({ x0, x1, z0, z1 }, r, n = 12) => {
		const pts = [],
			arc = (cx, cz, a0) => {
				for (let i = 0; i <= n; i++) {
					const a = a0 + (i / n) * (Math.PI / 2);
					pts.push(V(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r));
				}
			};
		arc(x1 - r, z0 + r, -Math.PI / 2);
		arc(x1 - r, z1 - r, 0);
		arc(x0 + r, z1 - r, Math.PI / 2);
		arc(x0 + r, z0 + r, Math.PI);
		return pts;
	};
	const lpath = roundedLoop(LOOP, CURVE_R);
	// One line leaves the loop's northwest corner and runs north along the branch, over the river,
	// to the edge.
	const spur = [V(LOOP.x0, 0, LOOP.z0 + CURVE_R), V(LOOP.x0, 0, -12.4)];
	// The two stations sit on opposite sides of the loop and at opposite ends: State/Lake at the
	// east end of Lake, Cermak at the west end of Cermak, each just short of the corner's curve (a
	// platform is 2.9 long). entrance is the side of the platform its street-level entrance stands
	// on (-1 west, 1 east), or 0 for none.
	const END = CURVE_R + 1.6;
	const STATIONS = [
		{ name: 'State/Lake', x: LOOP.x1 - END, z: LOOP.z0, entrance: -1 },
		{ name: 'Cermak', x: LOOP.x0 + END, z: LOOP.z1, entrance: 0 }
	];
	const pillars = [];
	const { steelD, tie } = lMats(ctx),
		gy = DECK_Y - 0.3;
	// Each piece of the loop, with its direction (ang, as used for rotation.y) and the sideways
	// normal.
	const toPieces = (pts, closed) =>
		(closed ? pts : pts.slice(0, -1)).map((a, i) => {
			const b = pts[(i + 1) % pts.length],
				len = a.distanceTo(b),
				dx = (b.x - a.x) / len,
				dz = (b.z - a.z) / len;
			return { a, b, len, mid: a.clone().lerp(b, 0.5), ang: Math.atan2(-dz, dx), n: V(-dz, 0, dx) };
		});
	const tracks = [toPieces(lpath, true), toPieces(spur, false)],
		pieces = tracks.flat();
	const RIVER = { z0: -4.7, z1: -3.3 };
	pieces.forEach((pc) => girders(ctx, g, pc, DECK_Y));
	// Walk the loop at fixed spacing for ties and ribs.
	const along = (step, start, fn) =>
		tracks.forEach((pieces) => {
			let next = start,
				done = 0;
			pieces.forEach((pc) => {
				for (; next < done + pc.len; next += step)
					fn(pc, pc.a.clone().lerp(pc.b, (next - done) / pc.len));
				done += pc.len;
			});
		});
	const ribs = [],
		ties = [];
	along(TIE_STEP, 0.05, (pc, p) =>
		ties.push({ p: V(p.x, DECK_Y + 0.025, p.z), ry: pc.ang + Math.PI / 2 })
	);
	along(RIB_STEP, 0.2, (pc, p) =>
		[-1, 1].forEach((sd) =>
			ribs.push(
				p
					.clone()
					.addScaledVector(pc.n, sd * (W / 2 + 0.045))
					.setY(gy + 0.16)
			)
		)
	);
	// Pillar pairs along the straight legs only, none in the river.
	pieces
		.filter((pc) => pc.len > 0.5)
		.forEach((pc) => {
			for (let t = 0.6; t < pc.len - 0.3; t += PILLAR_STEP) {
				const p = pc.a.clone().lerp(pc.b, t / pc.len);
				if (p.z > RIVER.z0 && p.z < RIVER.z1) continue;
				const pg = pillarPair(ctx, DECK_Y);
				pg.position.set(p.x, 0, p.z);
				pg.rotation.y = pc.ang + Math.PI / 2;
				g.add(pg);
				[-0.5, 0.5].forEach((o) => pillars.push(p.clone().addScaledVector(pc.n, -o)));
			}
		});
	const ribIM = new InstancedMesh(new BoxGeometry(...RIB), steelD, ribs.length),
		tieIM = new InstancedMesh(new BoxGeometry(...TIE), tie, ties.length),
		mtx = new Matrix4(),
		q = new Quaternion();
	ribs.forEach((p, k) => {
		mtx.makeTranslation(p.x, p.y, p.z);
		ribIM.setMatrixAt(k, mtx);
	});
	ties.forEach((t, k) => {
		q.setFromEuler(new Euler(0, t.ry, 0));
		mtx.compose(t.p, q, V(1, 1, 1));
		tieIM.setMatrixAt(k, mtx);
	});
	ribIM.castShadow = tieIM.castShadow = true;
	g.add(ribIM, tieIM);
	STATIONS.forEach((st) => g.add(ctx.place(station(ctx, st), { x: st.x, z: st.z })));

	return { lpath, STATIONS, pillars, DECK_Y };
};

export { elevated };
