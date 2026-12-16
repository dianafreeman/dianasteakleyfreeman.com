import { THREE } from '../core/three.js';
import { V, rnd } from '../core/env.js';
import { scene } from '../core/renderer.js';
import { glowMat, mat, rbox } from '../core/materials.js';
import { bus, car, sailboat, tourBoat, waterTaxi } from '../city/vehicles.js';
import { envTex } from '../city/terrain.js';
import { DECK_Y, lpath } from '../city/elevated.js';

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
	movers.push({ obj, segs, L, speed, closed, yOff, t: phase * L, kind });
};
// Where a mover is at a given distance along its path; open paths run out and back, turning around at the ends.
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
// Movers with a kind ('car', 'boat') check canMove before each step, so they can wait at a bridge.
// A held mover is driven by something else (the ride), so it is skipped here.
const stepMovers = (dt, canMove = () => true) =>
	movers.forEach((m) => {
		if (m.held) return;
		const nt = m.t + m.speed * dt;
		if (m.kind && !canMove(m, poseAt(m, m.t), poseAt(m, nt))) return;
		m.t = nt;
		place(m, nt);
	});
{
	// Each car is its own mover, a fixed distance apart, so the train bends around the Loop's curves.
	const body = mat('#c4c9cf', {
			metalness: 0.55,
			roughness: 0.32,
			envMap: envTex,
			envMapIntensity: 0.9
		}),
		glass = mat('#232a3d', { roughness: 0.15, metalness: 0.3 }),
		stripe = mat('#b8323a');
	const L = lpath.reduce((sum, p, i) => sum + p.distanceTo(lpath[(i + 1) % lpath.length]), 0);
	[CAR_GAP, 0].forEach((offset) => {
		const car = new THREE.Group();
		scene.add(car);
		rbox(1.72, 0.5, 0.6, body, 0, 0.12, 0, car, 0.1);
		rbox(
			1.66,
			0.06,
			0.56,
			mat('#aeb3ba', { metalness: 0.5, roughness: 0.35 }),
			0,
			0.62,
			0,
			car,
			0.03
		);
		rbox(1.73, 0.05, 0.61, stripe, 0, 0.27, 0, car, 0.01);
		for (let k = 0; k < 5; k++) {
			const wx = -0.62 + k * 0.31;
			[-1, 1].forEach((sd) => {
				const w = new THREE.Mesh(
					new THREE.BoxGeometry(0.2, 0.15, 0.02),
					rnd() < 0.6 ? glowMat('#ffe8c4', 0.5) : glass
				);
				w.position.set(wx, 0.47, sd * 0.305);
				car.add(w);
			});
		}
		[-0.45, 0.45].forEach((ddx) =>
			[-1, 1].forEach((sd) => {
				const d = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.4, 0.015), glass);
				d.position.set(ddx, 0.36, sd * 0.304);
				car.add(d);
			})
		);
		[-1, 1].forEach((end) => {
			const f = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.2, 0.4), glass);
			f.position.set(end * 0.865, 0.47, 0);
			car.add(f);
		});
		rbox(1.4, 0.1, 0.45, mat('#2b2f38'), 0, 0.02, 0, car, 0.02);
		addMover(car, lpath, 1.4, true, DECK_Y, offset / L);
		train.push(movers[movers.length - 1]);
	});
}
const lane = (pts, off) => pts.map((p) => p.clone().add(off));
const inCity = (obj) => {
	scene.add(obj);
	return obj;
};
addMover(
	inCity(car({ color: '#f2c94c', taxi: true })),
	lane([V(-4, 0, -2.2), V(3, 0, -2.2), V(3, 0, 3.5), V(-4, 0, 3.5)], V(0.22, 0, 0.22)),
	1.6,
	true,
	0.04,
	0
);
addMover(
	inCity(car({ color: '#e27d6a' })),
	lane(
		[V(-11.85, 0, 3.5), V(-4, 0, 3.5), V(-4, 0, 11.85), V(-11.85, 0, 11.85)],
		V(-0.22, 0, -0.22)
	),
	1.3,
	true,
	0.04,
	0.4
);
addMover(
	inCity(bus()),
	[V(3.0, 0, -2.2), V(3.0, 0, 11.85), V(-11.85, 0, 11.85), V(-11.85, 0, -2.2)],
	1.0,
	true,
	0.04,
	0.2
);
addMover(
	inCity(car({ color: '#f2c94c', taxi: true })),
	[V(5.6, 0, -12), V(5.6, 0, 12)],
	2.2,
	false,
	0.04,
	0.1,
	'car'
);
addMover(
	inCity(car({ color: '#9fb3c9' })),
	[V(6.0, 0, 12), V(6.0, 0, -12)],
	2.0,
	false,
	0.04,
	0.6,
	'car'
);
addMover(
	inCity(car({ color: '#c4846c' })),
	[V(-14.95, 0, -11.5), V(-14.95, 0, 12.2)],
	1.5,
	false,
	0.04,
	0.3
);
addMover(
	inCity(car({ color: '#f4f1ec' })),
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
	const b = inCity(sailboat());
	b.position.set(x, 0.03, z);
	b.rotation.y = ry;
	boats.push(b);
});
addMover(inCity(tourBoat()), [V(-11.5, 0, -4.0), V(6.9, 0, -4.0)], 0.5, false, 0.03, 0.3, 'boat');
// A water taxi works the South Branch, so those bridges lift too.
addMover(
	inCity(waterTaxi()),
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
	const g = new THREE.Group();
	g.position.set(x, y, z);
	[
		[0, 0, 0, 1.1],
		[0.9, 0.2, 0.2, 0.8],
		[-0.9, -0.1, 0.1, 0.75],
		[0.3, 0.5, -0.3, 0.7]
	].forEach(([a, b, c, r]) => {
		const s = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat('#d9d6ef', { roughness: 1 }));
		s.position.set(a, b, c);
		g.add(s);
	});
	scene.add(g);
	clouds.push(g);
});

export { train, CAR_GAP, movers, addMover, poseAt, place, stepMovers, lane, boats, clouds };
