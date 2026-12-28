import { reduce, typing } from '../../core/env.js';
import { camera } from '../../core/renderer.js';
import { CAMERA } from '../../look.js';
import { city, lens, ride } from '../../camera/cameras.js';
import { ui } from '../state.svelte.js';
import { drift, resetPreview } from '../preview.js';
import { goto } from '$app/navigation';
import { place } from '$lib/content';
import { enter, veil, visit } from '../enter.js';

// What the rides share: taking the city camera over and giving it back, the screens (the HUD and
// the stop offer), the keys, and the ride under way. A ride (run/rides/drive.js, train.js) is an
// object with step(dt), go(), teardown() and its own state; `current` is the one under way.
// The offer that starts them is run/rides/offer.js.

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
	const [wide, tall] = CAMERA.ride[view === 'cab' ? 'cab' : 'out'];
	ride.fov = camera.aspect < CAMERA.tallBelow ? tall : wide;
	lens();
};

// Takes the city camera over for a ride; returns the view to come back to.
const beginRide = () => {
	const home = resetPreview();
	const back = home ? { p: home.p.clone(), t: home.t.clone() } : city.pose();
	city.stop();
	drift.intro = false;
	city.enabled = false;
	ui.riding = true;
	camera.near = 0.02;
	camera.updateProjectionMatrix();
	return back;
};
const stopRide = () => {
	ride.step = null;
	ride.fov = 0;
	ui.riding = false;
	lens();
};
// Leave a ride: start from a close pose and fly out to a normal city view.
const endRide = (close, far) => {
	stopRide();
	city.set(close.p, close.t);
	city.fly(far.p, far.t, reduce ? 0 : 2200, () => {
		camera.near = 1;
		camera.updateProjectionMatrix();
		city.enabled = true;
	});
};
// Pull up to a building and go in: coming back out returns to the view from before the ride.
const rideInto = (id, close, back) => {
	stopRide();
	city.set(close.p, close.t);
	enter(id);
	visit.saved = { p: back.p.clone(), t: back.t.clone() };
	goto(place(id).url); // the address follows; run/route.js sees the place is already being entered
};

// Starts a ride behind the veil: setup(back) makes the ride object from the view to come back to.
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
// Ends the ride under way without moving the camera, and returns it.
const detach = () => {
	const c = current;
	current = null;
	clearScreens();
	c.teardown();
	return c;
};
// Fly out from wherever the ride camera is to a normal city view.
const finish = (far) => {
	if (!current) return;
	const c = detach();
	endRide({ p: camera.position.clone(), t: c.look.clone() }, far || c.back);
};
// Only the train has a second view (its front window); the car is always seen whole, from
// behind.
const switchView = () => {
	if (!current || current.kind !== 'train') return;
	current.view = current.view === 'cab' ? 'out' : 'cab';
	setLens(current.view);
	current.snap = true;
};
const go = () => current && current.go();
const off = () => current && current.off && current.off();
// The ride's keys: Escape leaves, C switches the view, Enter takes the stop offer, the arrows or
// WASD drive. Before everything else (capture), so nothing behind the ride sees them. While the
// offer is up, its dialog (ui/Ride.svelte) handles Escape itself.
addEventListener(
	'keydown',
	(e) => {
		if (ui.ride.ask) {
			if (e.key === 'Escape') e.stopPropagation();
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

// rideState and keys are exported for the headless checks, which step the ride by hand, and for
// the dev panel.
const rideState = () => current;

export {
	clamp,
	towards,
	touchy,
	live,
	keys,
	showHud,
	setSub,
	showStop,
	hideStop,
	begin,
	detach,
	finish,
	rideInto,
	switchView,
	go,
	off,
	rideState
};
