import { V, reduce, say } from '../../core/env.js';
import { S } from '../../core/copy.js';
import { camera, scene } from '../../core/renderer.js';
import { CONTENT, active } from '../../content/places.js';
import { car } from '../../build/vehicles.js';
import { H } from '../../threlte/handles.js';
import { BRANCH, DRIVABLE, LANE, STREETS } from '../../plan.js';
import { ui } from '../state.svelte.js';
import { unlock } from './offer.js';
import {
	begin,
	clamp,
	detach,
	hideStop,
	live,
	keys,
	rideInto,
	showHud,
	showStop,
	touchy,
	towards
} from './ride.js';

// Driving: a car through the streets, from the curb outside a place, with the camera following
// behind. Roads are whatever isn't a block, the river or the lake; bridges count as road only
// while they're down. Stopping in front of a door offers the way in.

const MAIN = () => H.bridges.filter((b) => b.sp.axis === 'z'),
	SIDE = () => H.bridges.filter((b) => b.sp.axis === 'x'),
	down = (b) => b.a < 0.01;
const onRoad = (x, z) => {
	if (x < DRIVABLE.x0 || x > DRIVABLE.x1 || z < DRIVABLE.z0 || z > DRIVABLE.z1) return false;
	if (H.pads.some((p) => x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1)) return false;
	if (z > -4.85 && z < -2.8 && x > -13.1)
		return MAIN().some((b) => Math.abs(x - b.sp.x) < b.sp.width / 2 - 0.04 && down(b));
	if (Math.abs(x - BRANCH.x) < 0.62)
		return SIDE().some((b) => Math.abs(z - b.sp.z) < b.sp.width / 2 - 0.04 && down(b));
	return true;
};
const HL = 0.3,
	HW = 0.15;
const fits = (x, z, h) => {
	const c = Math.cos(h),
		s = Math.sin(h);
	for (const a of [-HL, 0, HL])
		for (const b of [-HW, HW]) if (!onRoad(x + c * a + s * b, z - s * a + c * b)) return false;
	return !H.pillars.some((p) => {
		const dx = p.x - x,
			dz = p.z - z;
		if (dx * dx + dz * dz > 0.3) return false;
		return Math.abs(dx * c - dz * s) < HL + 0.06 && Math.abs(dx * s + dz * c) < HW + 0.06;
	});
};
// A place's door faces south onto the next street down, or east onto the next street across
// (City Hall); pulling up there offers the way in. along is the street's direction.
const ROADS_Z = [STREETS.randolph, STREETS.cermak],
	ROADS_X = [STREETS.westLoop, STREETS.state, STREETS.michigan, STREETS.lakeShore];
const curbOf = (id) => {
	const k = H.places.get(id),
		d = k.door;
	if (Math.sin(k.ry) > 0.5)
		return { x: ROADS_X.find((x) => x > d.x + 0.3) ?? ROADS_X[3], z: d.z, along: 'z' };
	return { x: d.x, z: ROADS_Z.find((z) => z > d.z + 0.3) ?? ROADS_Z[1], along: 'x' };
};
const startDrive = (id) =>
	begin((back) => {
		const curb = curbOf(H.places.has(id) ? id : 'home'),
			east = curb.x < -6;
		unlock();
		const obj = car(H.ctx, { color: '#3f7d5c' });
		scene.add(obj);
		const me = {
			obj,
			segs: [],
			L: 1,
			speed: 0,
			closed: true,
			yOff: 0.04,
			t: 0,
			kind: 'car',
			held: true
		};
		H.movers.push(me); // so the bridges wait for this car too
		// Back down the street from the door, in the right-hand lane, heading toward it: along a
		// street across the board, east or west; along one up the board, north.
		const P =
			curb.along === 'z'
				? { x: curb.x + LANE, z: curb.z + 1.6, h: Math.PI / 2, v: 0 }
				: {
						x: curb.x + (east ? -1.6 : 1.6),
						z: curb.z + (east ? LANE : -LANE),
						h: east ? 0 : Math.PI,
						v: 0
					};
		const drive = {
			kind: 'car',
			P,
			back,
			view: 'out',
			snap: true,
			look: V(0, 0, 0),
			eye: V(0, 0, 0),
			camH: P.h,
			door: null,
			step(dt) {
				const thr = (keys.gas ? 1 : 0) - (keys.back ? 1 : 0),
					st = (keys.left ? 1 : 0) - (keys.right ? 1 : 0);
				let v = P.v;
				if (thr > 0) v += (v < 0 ? 5 : 2.0) * dt;
				else if (thr < 0) v -= (v > 0 ? 5 : 1.6) * dt;
				else v -= Math.sign(v) * Math.min(Math.abs(v), 1.8 * dt);
				v = clamp(v, -0.9, 2.6);
				const h = P.h + st * 2.2 * dt * clamp(v / 0.7, -1, 1),
					nx = P.x + Math.cos(h) * v * dt,
					nz = P.z - Math.sin(h) * v * dt;
				if (fits(nx, nz, h)) {
					P.x = nx;
					P.z = nz;
					P.h = h;
				} else if (fits(nx, P.z, P.h)) {
					P.x = nx;
					v *= 0.6;
				} else if (fits(P.x, nz, P.h)) {
					P.z = nz;
					v *= 0.6;
				} else v = 0;
				P.v = v;
				obj.position.set(P.x, 0.04, P.z);
				obj.rotation.y = P.h;
				// Camera: following behind.
				const k = this.snap ? 1 : 1 - Math.exp(-dt * 9);
				this.camH += towards(this.camH, P.h) * k;
				const fx = Math.cos(this.camH),
					fz = -Math.sin(this.camH);
				this.eye.set(P.x - fx * 1.3, 0.66, P.z - fz * 1.3);
				this.look.set(P.x + fx * 0.9, 0.16, P.z + fz * 0.9);
				this.snap = false;
				camera.position.copy(this.eye);
				camera.lookAt(this.look);
				// Offer the way in when stopped (or nearly) in front of a door.
				const near =
					Math.abs(v) < 1.2 &&
					CONTENT.filter(active).find((c) => {
						const q = curbOf(c.id),
							[along, across] = q.along === 'z' ? [P.z - q.z, P.x - q.x] : [P.x - q.x, P.z - q.z];
						return Math.abs(along) < 0.9 && Math.abs(across) < 0.75;
					});
				if ((near && near.id) !== this.door) {
					this.door = near ? near.id : null;
					if (near) {
						const t = S.ride.drive.doors[near.id] || say(S.ride.drive.door, { name: near.where });
						showStop(null, null, say(S.ride.drive.stopLabel, { door: t }));
						live(t);
					} else hideStop();
				}
			},
			go() {
				if (!this.door) return;
				const id = this.door,
					back2 = this.back,
					close = { p: camera.position.clone(), t: this.look.clone() };
				detach();
				rideInto(id, close, back2);
			},
			teardown() {
				const i = H.movers.indexOf(me);
				if (i >= 0) H.movers.splice(i, 1);
				setTimeout(() => obj.parent && obj.parent.remove(obj), reduce ? 0 : 2300);
			}
		};
		const t = touchy();
		// No exit button up top: the pad's Back button (ui/HopPad.svelte) stops driving.
		showHud(S.ride.drive.title, t ? S.ride.drive.hintTouch : S.ride.drive.hint, null);
		ui.ride.pedals = true;
		live(S.ride.drive.title);
		return drive;
	});

export { startDrive };
