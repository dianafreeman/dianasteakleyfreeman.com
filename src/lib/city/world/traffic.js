import { V } from '../core/env.js';
import { heights } from '../build/scenery.js';
import { BRANCH, L, LANE, RIVER, STREETS } from '../plan.js';
import { S } from './kit.js';

// Everything that moves on its own, from the scenery kit (build/scenery.js): the L train, a taxi
// on Lake Shore Drive, the water taxi that works the South Branch and the main stem, and the two
// sailboats moored on the lake. A mover follows a path at a speed; closed paths loop, open ones
// run out and back. Movers with a kind ('car', 'boat') ask canMove before each step, so they can
// wait at a bridge (world/bridges.js); a held mover is driven by something else (the ride) and is
// skipped. The sailboats bob (an animator); stepping the movers is wired up in
// src/lib/city/index.js, where the bridges are known.
const traffic = (ctx, scenery, { lpath }) => {
	const movers = [],
		train = [],
		CAR_GAP = 5 * S; // train: the L's lead car, then the one behind it (the kit's spacing)
	const addMover = (obj, path, speed, closed, yOff, phase = 0, kind = null) => {
		const segs = [];
		let len = 0;
		const n = closed ? path.length : path.length - 1;
		for (let i = 0; i < n; i++) {
			const a = path[i],
				b = path[(i + 1) % path.length];
			const l = a.distanceTo(b);
			segs.push({ a, b, l });
			len += l;
		}
		const m = { obj, segs, L: len, speed, closed, yOff, t: phase * len, kind };
		movers.push(m);
		place(m, m.t);
		return m;
	};
	// Where a mover is at a given distance along its path; open paths run out and back, turning
	// around at the ends.
	const poseAt = (m, dist) => {
		let d = dist,
			turn = 0;
		if (!m.closed) {
			const period = m.L * 2;
			d = ((d % period) + period) % period;
			if (d > m.L) {
				d = period - d;
				turn = Math.PI;
			}
		} else d = ((d % m.L) + m.L) % m.L;
		const s =
			m.segs.find((q) => {
				if (d <= q.l) return true;
				d -= q.l;
				return false;
			}) || m.segs[m.segs.length - 1];
		const k = Math.min(1, d / s.l);
		return {
			x: s.a.x + (s.b.x - s.a.x) * k,
			z: s.a.z + (s.b.z - s.a.z) * k,
			ry: Math.atan2(-(s.b.z - s.a.z), s.b.x - s.a.x) + turn
		};
	};
	const place = (m, dist) => {
		const p = poseAt(m, dist);
		m.obj.position.set(p.x, m.yOff, p.z);
		m.obj.rotation.y = p.ry;
	};
	const stepMovers = (dt, canMove = () => true) =>
		movers.forEach((m) => {
			if (m.held) return;
			const nt = m.t + m.speed * dt;
			if (m.kind && !canMove(m, poseAt(m, m.t), poseAt(m, nt))) return;
			m.t = nt;
			place(m, nt);
		});
	// A kit piece, at the board's scale, that moves: the mover sets where it is.
	const inCity = (obj) => {
		obj.scale.setScalar(S);
		ctx.add(obj);
		return obj;
	};
	// Each car is its own mover, a fixed distance apart, so the train bends around the Loop's
	// curves. The lead car has the windshield and headlights.
	const loopLength = lpath.reduce(
		(sum, p, i) => sum + p.distanceTo(lpath[(i + 1) % lpath.length]),
		0
	);
	[CAR_GAP, 0].forEach((offset, i) =>
		train.push(
			addMover(
				inCity(scenery.trainCar({ front: i === 0 })),
				lpath,
				1.4,
				true,
				L.trainY,
				offset / loopLength
			)
		)
	);
	addMover(
		inCity(scenery.car({ taxi: true })),
		[V(STREETS.lakeShore - LANE, 0, -12), V(STREETS.lakeShore - LANE, 0, 12)],
		2.2,
		false,
		0,
		0.1,
		'car'
	);

	// The water taxi runs the branch and turns up the stem to the lake, so every bridge lifts.
	addMover(
		inCity(scenery.waterTaxi()),
		[V(BRANCH.x, 0, 12.1), V(BRANCH.x, 0, RIVER.z), V(6.9, 0, RIVER.z)],
		0.45,
		false,
		heights.river * S,
		0.15,
		'boat'
	);
	const boats = [];
	[
		[9.4, 2.5, 0.9],
		[11.5, 9.5, -0.2]
	].forEach(([x, z, ry]) => {
		const b = inCity(scenery.sailboat());
		b.position.set(x, heights.lake * S, z);
		b.rotation.y = ry;
		boats.push(b);
	});
	// The sailboats bob at their moorings.
	ctx.animate((dt, now) => {
		const t = now * 0.001;
		boats.forEach((b, i) => {
			b.position.y = heights.lake * S + Math.sin(t * 1.4 + i) * 0.02;
			b.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.06;
			b.rotation.x = Math.sin(t * 0.9 + i) * 0.05;
		});
	});

	return { movers, train, CAR_GAP, addMover, poseAt, place, stepMovers, boats };
};

export { traffic };
