import { Group, Mesh, SphereGeometry } from '../core/three.js';
import { V } from '../core/env.js';
import { STREETS } from '../plan.js';
import { bus, car, lCar, sailboat, tourBoat, waterTaxi } from '../build/vehicles.js';

// Everything that moves on its own: the L train, the cars and the bus on their routes, the boats
// on the river and the branch, and the clouds. A mover follows a path at a speed; closed paths
// loop, open ones run out and back. Movers with a kind ('car', 'boat') ask canMove before each
// step, so they can wait at a bridge (world/bridges.js); a held mover is driven by something else
// (the ride) and is skipped. The sailboats bob and the clouds drift (animators); stepping the
// movers is wired up in src/lib/city/index.js, where the bridges are known.
const traffic = (ctx, { lpath, deckY }) => {
	const movers = [],
		train = [],
		CAR_GAP = 1.8; // train: the L's lead car, then the one behind it
	const addMover = (obj, path, speed, closed, yOff, phase = 0, kind = null) => {
		const segs = [];
		let L = 0;
		const n = closed ? path.length : path.length - 1;
		for (let i = 0; i < n; i++) {
			const a = path[i],
				b = path[(i + 1) % path.length];
			const l = a.distanceTo(b);
			segs.push({ a, b, l });
			L += l;
		}
		const m = { obj, segs, L, speed, closed, yOff, t: phase * L, kind };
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
	const inCity = (obj) => {
		ctx.add(obj);
		return obj;
	};
	// Each car is its own mover, a fixed distance apart, so the train bends around the Loop's
	// curves.
	const loopLength = lpath.reduce(
		(sum, p, i) => sum + p.distanceTo(lpath[(i + 1) % lpath.length]),
		0
	);
	[CAR_GAP, 0].forEach((offset) =>
		train.push(addMover(inCity(lCar(ctx)), lpath, 1.4, true, deckY, offset / loopLength))
	);
	const lane = (pts, off) => pts.map((p) => p.clone().add(off));
	addMover(
		inCity(car(ctx, { color: '#f2c94c', taxi: true })),
		lane(
			[
				V(STREETS.state, 0, STREETS.lake),
				V(STREETS.michigan, 0, STREETS.lake),
				V(STREETS.michigan, 0, STREETS.randolph),
				V(STREETS.state, 0, STREETS.randolph)
			],
			V(0.22, 0, 0.22)
		),
		1.6,
		true,
		0.04,
		0
	);
	addMover(
		inCity(car(ctx, { color: '#e27d6a' })),
		lane(
			[
				V(STREETS.wacker, 0, STREETS.randolph),
				V(STREETS.state, 0, STREETS.randolph),
				V(STREETS.state, 0, STREETS.cermak),
				V(STREETS.wacker, 0, STREETS.cermak)
			],
			V(-0.22, 0, -0.22)
		),
		1.3,
		true,
		0.04,
		0.4
	);
	addMover(
		inCity(bus(ctx)),
		[
			V(STREETS.michigan, 0, STREETS.lake),
			V(STREETS.michigan, 0, STREETS.cermak),
			V(STREETS.wacker, 0, STREETS.cermak),
			V(STREETS.wacker, 0, STREETS.lake)
		],
		1.0,
		true,
		0.04,
		0.2
	);
	addMover(
		inCity(car(ctx, { color: '#f2c94c', taxi: true })),
		[V(5.6, 0, -12), V(5.6, 0, 12)],
		2.2,
		false,
		0.04,
		0.1,
		'car'
	);
	addMover(
		inCity(car(ctx, { color: '#9fb3c9' })),
		[V(6.0, 0, 12), V(6.0, 0, -12)],
		2.0,
		false,
		0.04,
		0.6,
		'car'
	);
	addMover(
		inCity(car(ctx, { color: '#c4846c' })),
		[V(-14.95, 0, -11.5), V(-14.95, 0, 12.2)],
		1.5,
		false,
		0.04,
		0.3
	);
	addMover(
		inCity(car(ctx, { color: '#f4f1ec' })),
		[V(-14.55, 0, 12.2), V(-14.55, 0, -11.5)],
		1.2,
		false,
		0.04,
		0.7
	);

	const boats = [];
	[
		[8.6, -7.5, 0.3],
		[10.8, -2.0, -0.6],
		[9.4, 2.5, 0.9],
		[11.5, 9.5, -0.2]
	].forEach(([x, z, ry]) => {
		const b = inCity(sailboat(ctx));
		b.position.set(x, 0.03, z);
		b.rotation.y = ry;
		boats.push(b);
	});
	addMover(
		inCity(tourBoat(ctx)),
		[V(-11.5, 0, -4.0), V(6.9, 0, -4.0)],
		0.5,
		false,
		0.03,
		0.3,
		'boat'
	);
	// A water taxi works the South Branch, so those bridges lift too.
	addMover(
		inCity(waterTaxi(ctx)),
		[V(-13.6, 0, -12.1), V(-13.6, 0, 12.1)],
		0.45,
		false,
		0.03,
		0.15,
		'boat'
	);
	const clouds = [];
	[
		[-26, 11, -9],
		[12, 12.5, -15],
		[16, 9.5, 11],
		[-27, 8.5, 12]
	].forEach(([x, y, z]) => {
		const g = new Group();
		g.position.set(x, y, z);
		[
			[0, 0, 0, 1.1],
			[0.9, 0.2, 0.2, 0.8],
			[-0.9, -0.1, 0.1, 0.75],
			[0.3, 0.5, -0.3, 0.7]
		].forEach(([a, b, c, r]) => {
			const s = new Mesh(new SphereGeometry(r, 18, 14), ctx.mat('#d9d6ef', { roughness: 1 }));
			s.position.set(a, b, c);
			g.add(s);
		});
		ctx.add(g);
		clouds.push(g);
	});
	// The sailboats bob at their moorings and the clouds drift up and down.
	ctx.animate((dt, now) => {
		const t = now * 0.001;
		boats.forEach((b, i) => {
			b.position.y = 0.03 + Math.sin(t * 1.4 + i) * 0.02;
			b.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.06;
			b.rotation.x = Math.sin(t * 0.9 + i) * 0.05;
		});
		if (dt)
			clouds.forEach((c, i) => {
				c.position.y += Math.sin(now * 0.0004 + i) * 0.002;
			});
	});

	return { movers, train, CAR_GAP, addMover, poseAt, place, stepMovers, boats, clouds };
};

export { traffic };
