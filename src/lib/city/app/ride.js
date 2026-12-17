import { $, V, reduce, typing } from '../core/env.js';
import { camera, scene } from '../core/renderer.js';
import { CONTENT, active } from '../content/places.js';
import RIDE from '../content/ride.json';
import { CAR_GAP, movers, place, poseAt, train } from '../city/traffic.js';
import { car } from '../city/vehicles.js';
import { bridges } from '../city/bridges.js';
import { BRANCH_X, pads } from '../city/terrain.js';
import { DECK_Y, STATIONS, pillars } from '../city/elevated.js';
import { contentGroups } from '../buildings/build.js';
import { OV_DIR, beginRide, endRide, lens, ride, rideInto, veil } from './experience.js';
import { act, ui } from './state.svelte.js';

// The ride easter egg. After the visitor has hopped between places RIDE.afterHops times (src/content/ride.json),
// an offer appears: drive a car through the streets, or ride the L from one station to the next.
// Its screens are ui/Ride.svelte, shown from ui.ride. Once the visitor has driven, the steering
// wheel in ui/Shortcuts.svelte starts a drive whenever they like (localStorage `dsf-drive-unlocked`).

const say = (t, vars = {}) => t.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const towards = (a, b) => {
	let d = b - a;
	while (d > Math.PI) d -= Math.PI * 2;
	while (d < -Math.PI) d += Math.PI * 2;
	return d;
};
const touchy = () => matchMedia('(hover: none), (pointer: coarse)').matches;
const live = (t) => {
	ui.live = t;
};

// ---------- The offer ----------
let hops = 0,
	lastPlace = 'home',
	offered = false,
	askFrom = null;
try {
	offered = sessionStorage.getItem('dsf-ride-offered') === '1';
} catch {
	// Storage can be blocked (private mode); the offer may then repeat.
}
try {
	ui.ride.unlocked = localStorage.getItem('dsf-drive-unlocked') === '1';
} catch {
	// Storage blocked: the steering wheel shows from the first drive on, for this visit only.
}
const unlock = () => {
	ui.ride.unlocked = true;
	try {
		localStorage.setItem('dsf-drive-unlocked', '1');
	} catch {
		// As above.
	}
};
document.addEventListener('city:hop', (e) => {
	lastPlace = e.detail.to;
	if (offered || reduce) return;
	// Wait for the camera to land on the place before asking.
	if (++hops >= RIDE.afterHops) {
		offered = true;
		setTimeout(openAsk, 1200);
	}
});
const openAsk = () => {
	// If they've gone inside a building meanwhile, wait for the next run of hops.
	if (ui.riding || ui.mode !== 'city' || ui.focus) {
		offered = false;
		hops = 0;
		return;
	}
	try {
		sessionStorage.setItem('dsf-ride-offered', '1');
	} catch {
		// Storage can be blocked (private mode); the offer may then repeat.
	}
	askFrom = document.activeElement;
	ui.ride.askRun++;
	ui.ride.ask = 'play';
	setTimeout(() => $('ask-title').focus({ preventScroll: true }), 50);
};
const closeAsk = (then) => {
	if (ui.ride.ask !== 'play') return;
	ui.ride.ask = 'out';
	setTimeout(
		() => {
			ui.ride.ask = null;
			then();
		},
		reduce ? 0 : 500
	);
};
const decline = () =>
	closeAsk(() => askFrom && askFrom.focus && askFrom.focus({ preventScroll: true }));

// ---------- Shared ride frame ----------
let current = null; // { kind, back, view, ... }
const keys = { gas: false, back: false, left: false, right: false };
const KEYMAP = {
	ArrowUp: 'gas',
	KeyW: 'gas',
	ArrowDown: 'back',
	KeyS: 'back',
	ArrowLeft: 'left',
	KeyA: 'left',
	ArrowRight: 'right',
	KeyD: 'right'
};
const showHud = (title, sub, exit, views = false) => {
	ui.ride.hud = { title, sub, exit, views };
};
const setSub = (sub) => {
	if (ui.ride.hud) ui.ride.hud.sub = sub;
};
const showStop = (k, name, go, off) => {
	ui.ride.stop = { k: k || '', name: name || '', go, off: off || '' };
};
const hideStop = () => {
	ui.ride.stop = null;
};
// Hides the ride's screens and lets go of the keys.
const clearScreens = () => {
	ui.ride.hud = null;
	hideStop();
	ui.ride.pedals = false;
	Object.keys(keys).forEach((k) => {
		keys[k] = false;
	});
};
const setLens = (view) => {
	const tall = camera.aspect < 0.8;
	ride.fov = view === 'cab' ? (tall ? 74 : 60) : tall ? 66 : 50;
	lens();
};
const begin = (setup) => {
	veil(true);
	setTimeout(
		() => {
			const back = beginRide();
			current = setup(back);
			setLens(current.view);
			ride.step = (dt) => current && current.step(dt);
			ride.step(0);
			veil(false);
		},
		reduce ? 0 : 400
	);
};
// Fly out from wherever the ride camera is to a normal city view.
const finish = (far) => {
	const c = current;
	if (!c) return;
	current = null;
	clearScreens();
	c.teardown();
	endRide({ p: camera.position.clone(), t: c.look.clone() }, far || c.back);
};
// Only the train has a second view (its front window); the car is always seen whole, from behind.
const switchView = () => {
	if (!current || current.kind !== 'train') return;
	current.view = current.view === 'cab' ? 'out' : 'cab';
	setLens(current.view);
	current.snap = true;
};
const go = () => current && current.go();
addEventListener(
	'keydown',
	(e) => {
		if (ui.ride.ask && e.key === 'Escape') {
			e.stopPropagation();
			decline();
			return;
		}
		if (!current) return;
		if (e.key === 'Escape') {
			e.stopPropagation();
			finish();
			return;
		}
		if (e.target.closest && e.target.closest('button') && (e.key === 'Enter' || e.key === ' '))
			return;
		if (typing(e)) return;
		if (e.code === 'KeyC') {
			switchView();
			return;
		}
		if (e.key === 'Enter' && ui.ride.stop) {
			e.preventDefault();
			go();
			return;
		}
		const k = KEYMAP[e.code];
		if (!k) return;
		e.preventDefault();
		e.stopPropagation();
		keys[k] = true;
	},
	true
);
addEventListener(
	'keyup',
	(e) => {
		const k = KEYMAP[e.code];
		if (k) keys[k] = false;
	},
	true
);
addEventListener('blur', () =>
	Object.keys(keys).forEach((k) => {
		keys[k] = false;
	})
);

// ---------- Driving ----------
// Roads are whatever isn't a block, the river or the lake. Bridges count as road only while they're down.
const MAIN = bridges.filter((b) => b.sp.axis === 'z'),
	SIDE = bridges.filter((b) => b.sp.axis === 'x'),
	down = (b) => b.a < 0.01;
const onRoad = (x, z) => {
	if (x < -21.75 || x > 6.55 || z < -12.6 || z > 12.6) return false;
	if (pads.some((p) => x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1)) return false;
	if (z > -4.85 && z < -2.8 && x > -13.1)
		return MAIN.some((b) => Math.abs(x - b.sp.x) < b.sp.width / 2 - 0.04 && down(b));
	if (Math.abs(x - BRANCH_X) < 0.62)
		return SIDE.some((b) => Math.abs(z - b.sp.z) < b.sp.width / 2 - 0.04 && down(b));
	return true;
};
const HL = 0.3,
	HW = 0.15;
const fits = (x, z, h) => {
	const c = Math.cos(h),
		s = Math.sin(h);
	for (const a of [-HL, 0, HL])
		for (const b of [-HW, HW]) if (!onRoad(x + c * a + s * b, z - s * a + c * b)) return false;
	return !pillars.some((p) => {
		const dx = p.x - x,
			dz = p.z - z;
		if (dx * dx + dz * dz > 0.3) return false;
		return Math.abs(dx * c - dz * s) < HL + 0.06 && Math.abs(dx * s + dz * c) < HW + 0.06;
	});
};
// A place's door faces south onto the next street down, or east onto the next street across
// (City Hall); pulling up there offers the way in. along is the street's direction.
const ROADS_Z = [3.5, 11.85],
	ROADS_X = [-14.75, -4.0, 3.0, 5.8],
	LANE = 0.2;
const curbOf = (id) => {
	const k = contentGroups.get(id),
		d = k.door;
	if (Math.sin(k.ry) > 0.5)
		return { x: ROADS_X.find((x) => x > d.x + 0.3) ?? ROADS_X[3], z: d.z, along: 'z' };
	return { x: d.x, z: ROADS_Z.find((z) => z > d.z + 0.3) ?? ROADS_Z[1], along: 'x' };
};
const startDrive = (id) =>
	begin((back) => {
		const curb = curbOf(contentGroups.has(id) ? id : 'home'),
			east = curb.x < -6;
		unlock();
		const obj = car({ color: '#3f7d5c' });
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
		movers.push(me); // so the bridges wait for this car too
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
						const t = RIDE.drive.doors[near.id] || say(RIDE.drive.door, { name: near.where });
						showStop(null, null, t + ' →');
						live(t);
					} else hideStop();
				}
			},
			go() {
				if (!this.door) return;
				const id = this.door,
					back2 = this.back,
					close = { p: camera.position.clone(), t: this.look.clone() };
				const c = current;
				current = null;
				clearScreens();
				c.teardown();
				rideInto(id, close, back2);
			},
			teardown() {
				const i = movers.indexOf(me);
				if (i >= 0) movers.splice(i, 1);
				setTimeout(() => obj.parent && obj.parent.remove(obj), reduce ? 0 : 2300);
			}
		};
		const t = touchy();
		// No exit button up top: the pad's Back button (ui/HopPad.svelte) stops driving.
		showHud(RIDE.drive.title, t ? RIDE.drive.hintTouch : RIDE.drive.hint, null);
		ui.ride.pedals = true;
		live(RIDE.drive.title);
		return drive;
	});

// ---------- The L ----------
// Where along the loop each station is. The train stops with its front window partway along the platform, so the station is in view.
const along = (m, x, z) => {
	let acc = 0,
		best = Infinity,
		at = 0;
	m.segs.forEach((s) => {
		const abx = s.b.x - s.a.x,
			abz = s.b.z - s.a.z,
			k = clamp(((x - s.a.x) * abx + (z - s.a.z) * abz) / (s.l * s.l), 0, 1);
		const d = (s.a.x + abx * k - x) ** 2 + (s.a.z + abz * k - z) ** 2;
		if (d < best) {
			best = d;
			at = acc + k * s.l;
		}
		acc += s.l;
	});
	return at;
};
const startTrain = (id) =>
	begin((back) => {
		const [lead, tail] = train,
			c = CONTENT.find((q) => q.id === id) || CONTENT[0];
		const stopT = STATIONS.map((st) => along(lead, st.x, st.z) - 0.35);
		let at = STATIONS.reduce(
			(b, st, i) =>
				Math.hypot(st.x - c.x, st.z - c.z) < Math.hypot(STATIONS[b].x - c.x, STATIONS[b].z - c.z)
					? i
					: b,
			0
		);
		const nextOf = (i) => (i + 1) % STATIONS.length;
		lead.held = tail.held = true;
		lead.t = stopT[at];
		const T = {
			kind: 'train',
			back,
			view: 'cab',
			snap: true,
			look: V(0, 0, 0),
			eye: V(0, 0, 0),
			state: 'dwell',
			wait: 1.6,
			v: 0,
			target: 0,
			step(dt) {
				if (this.state === 'dwell' && (this.wait -= dt) <= 0) {
					const to = nextOf(at),
						L = lead.L;
					let d = (((stopT[to] - lead.t) % L) + L) % L;
					if (d < 0.01) d += L;
					this.target = lead.t + d;
					this.state = 'run';
					setSub(say(RIDE.l.next, { name: STATIONS[to].name }));
				} else if (this.state === 'run') {
					const rem = this.target - lead.t,
						ACC = 0.9;
					this.v = Math.min(2.4, this.v + ACC * dt, Math.sqrt(2 * ACC * Math.max(rem, 0)));
					lead.t += Math.min(this.v * dt, rem);
					if (this.target - lead.t < 1e-4) {
						lead.t = this.target;
						this.v = 0;
						this.arrive();
					}
				}
				tail.t = lead.t - CAR_GAP;
				place(lead, lead.t);
				place(tail, tail.t);
				// Camera: the front window, or riding along above and behind.
				// The eye sits on the track itself (just ahead of the lead car, or behind the train), so it never lags into a car; only the gaze is smoothed.
				const p = poseAt(lead, lead.t),
					kl = this.snap ? 1 : 1 - Math.exp(-dt * 4);
				let want;
				if (this.view === 'cab') {
					const e = poseAt(lead, lead.t + 0.95),
						a = poseAt(lead, lead.t + 3.2);
					this.eye.set(e.x, DECK_Y + 0.45, e.z);
					want = V(a.x, DECK_Y + 0.28, a.z);
				} else {
					const b = poseAt(tail, tail.t - 2.4);
					this.eye.set(b.x, DECK_Y + 1.45, b.z);
					want = V(p.x, DECK_Y + 0.35, p.z);
				}
				this.look.lerp(want, kl);
				this.snap = false;
				camera.position.copy(this.eye);
				camera.lookAt(this.look);
			},
			arrive() {
				at = nextOf(at);
				this.state = 'arrived';
				showStop(
					RIDE.l.arriving,
					STATIONS[at].name,
					say(RIDE.l.rideOn, { name: STATIONS[nextOf(at)].name }),
					RIDE.l.getOff
				);
				setSub(STATIONS[at].name);
				live(RIDE.l.arriving + ': ' + STATIONS[at].name);
				setTimeout(() => $('rs-go').focus({ preventScroll: true }), 50);
			},
			go() {
				if (this.state !== 'arrived') return;
				hideStop();
				this.state = 'dwell';
				this.wait = 0.5;
			},
			off() {
				const st = STATIONS[at],
					t = V(st.x, 0.5, Math.min(st.z, 10.5));
				finish({ t, p: t.clone().add(OV_DIR.clone().multiplyScalar(42)) });
			},
			teardown() {
				lead.held = tail.held = false;
			}
		};
		showHud(RIDE.l.title, STATIONS[at].name, RIDE.l.exit, true);
		live(RIDE.l.title);
		return T;
	});

// What ui/Ride.svelte's buttons do.
Object.assign(act, {
	rideNo: decline,
	rideCar: () => closeAsk(() => startDrive(lastPlace)),
	rideTrain: () => closeAsk(() => startTrain(lastPlace)),
	drive: () => {
		if (!ui.riding && !ui.veil && ui.mode === 'city' && !ui.focus)
			startDrive(ui.previewId || lastPlace);
	},
	rideExit: () => finish(),
	rideView: switchView,
	rideGo: go,
	rideOff: () => current && current.off && current.off(),
	pedal: (k, on) => {
		keys[k] = on;
	}
});

// rideState and keys are exported for the headless checks, which step the ride by hand, and
// for the dev panel.
const rideState = () => current;
export { startDrive, startTrain, openAsk, finish, rideState, keys };
