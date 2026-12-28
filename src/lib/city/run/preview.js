import { MathUtils, Plane, Raycaster, Vector2 } from '../core/three.js';
import { V, reduce } from '../core/env.js';
import { camera } from '../core/renderer.js';
import { CONTENT, active } from '../content/places.js';
import { H } from '../threlte/handles.js';
import { centerCard, placeCard } from '../ui/cards.js';
import { isMobile } from '../ui/breakpoints.js';
import { POSES, TURN } from '../look.js';
import { OVERVIEW, city, cursor, touch } from '../camera/cameras.js';
import { S } from '../core/copy.js';
import { input, ui } from './state.svelte.js';
import { enter, visit } from './enter.js';

// Looking at a place from the city: previews (from the rail, a click or a hop), the sticky
// focus, the arrow pad, clicks on the ground, and the slow turn of the view when the city is
// left alone.

const st = {
	home: null, // the city view to return to when a preview ends
	leaveT: null, // the short pause before a preview ends
	sway: 1 // which way the drift is turning (see SWAY)
};
// The view turns slowly behind the welcome (run/welcome.js sets intro).
const drift = { intro: false };

// Each place's preview view is POSES.preview in look.js.
const previewPose = (c) => {
	const [dx, dy, dz, dist] = POSES.preview[c.id] || POSES.previewDefault,
		t = V(c.x, 1.4, c.z).add(H.places.get(c.id).out(V(0.3, 0, 0.6))),
		dir = V(dx, dy, dz).normalize();
	return { p: t.clone().add(dir.multiplyScalar(isMobile() ? dist * 1.2 : dist)), t };
};
// A preview from pointing at the rail is a peek: leaving the rail ends it. Clicking a building or
// hopping with the arrows pins it (sticky), so it stays until the visitor clicks away, presses
// Escape or goes back to the whole city.
const startPreview = (id, pin = false) => {
	if (ui.mode !== 'city' || ui.focus || ui.introOn || ui.riding) return;
	clearTimeout(st.leaveT);
	if (pin) ui.sticky = true;
	else if (ui.previewId !== id) ui.sticky = false;
	if (ui.previewId === id) return;
	if (!st.home) st.home = city.pose();
	const from = ui.previewId;
	ui.previewId = id;
	ui.hoverPin = id;
	// A deliberate move from one place to another (arrows, clicking another building, swiping
	// cards on a phone) is announced as 'city:hop'; run/rides/offer.js counts them. Pointing along
	// the rail is a peek and doesn't count.
	if (from && (pin || isMobile()))
		document.dispatchEvent(new CustomEvent('city:hop', { detail: { from, to: id } }));
	if (reduce) return;
	city.enabled = false;
	const c = CONTENT.find((q) => q.id === id),
		pose = previewPose(c);
	city.fly(pose.p, pose.t, 1100);
};
const endPreview = (force = false) => {
	clearTimeout(input.intentT);
	if (ui.sticky && !force) return;
	clearTimeout(st.leaveT);
	st.leaveT = setTimeout(() => {
		if (!ui.previewId || ui.mode !== 'city' || ui.focus) return;
		ui.previewId = null;
		ui.hoverPin = null;
		ui.sticky = false;
		const home = st.home;
		st.home = null;
		if (home && !reduce)
			city.fly(home.p, home.t, 1100, () => {
				city.enabled = true;
			});
		else city.enabled = true;
	}, 260);
};
// Goes into the place in view; coming back out returns to the view from before the preview.
const commit = (id) => {
	clearTimeout(input.intentT);
	clearTimeout(st.leaveT);
	const home = st.home;
	st.home = null;
	ui.previewId = null;
	ui.sticky = false;
	enter(id);
	if (home && visit.saved) visit.saved = { p: home.p.clone(), t: home.t.clone() };
};
// Lets go of any preview, without moving the camera, and returns the view it would have gone
// back to (for whoever moves the camera next).
const resetPreview = () => {
	clearTimeout(input.intentT);
	clearTimeout(st.leaveT);
	const home = st.home;
	st.home = null;
	ui.previewId = null;
	ui.sticky = false;
	ui.hoverPin = null;
	return home;
};
const toOverview = () => {
	if (ui.mode !== 'city' || ui.focus) return;
	resetPreview();
	city.enabled = false;
	ui.live = S.announce.overview;
	city.fly(OVERVIEW.p, OVERVIEW.t, 1400, () => {
		city.enabled = true;
	});
};

// Pointing and clicking in the scene. threlte/Picking.svelte gives the places pointer events
// and calls these; only the nearest thing under the pointer counts.
// A first click on a building looks at it (the same view as pointing at it in the rail); a
// second click on it goes inside.
const pickPlace = (id) => {
	if (ui.mode !== 'city' || ui.focus) return;
	if (ui.previewId === id) {
		commit(id);
		return;
	}
	startPreview(id, true);
	centerCard(placeCard(id));
};
// Pointing does nothing during the intro, so the view pulling back from the Apartment isn't interrupted.
const pointPlace = (id) => {
	if (ui.focus || ui.riding || ui.introOn) return;
	ui.hoverPin = id;
	cursor(true);
};
const leavePlace = (id) => {
	if (ui.focus || ui.riding || ui.hoverPin !== id) return;
	ui.hoverPin = null;
	cursor(false);
};
// A click on empty ground lets go of the place in view; with none in view, the view glides to
// center the spot clicked (kept inside the board).
const ground = new Plane(V(0, 1, 0), -0.5),
	ray = new Raycaster(),
	ndc = new Vector2(),
	spot = V(0, 0, 0);
const missPlace = (e) => {
	if (ui.mode !== 'city' || ui.focus || ui.riding) return;
	if (ui.previewId) return endPreview(true);
	if (!e || !city.enabled) return;
	ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
	ray.setFromCamera(ndc, camera);
	if (!ray.ray.intersectPlane(ground, spot)) return;
	touch.at = performance.now();
	city.cc.moveTo(spot.x, 0.5, spot.z, true);
};

// While a building is focused, the arrow keys (or the arrow pad) hop to the nearest place in
// that direction on screen. Each hop is announced as a 'city:hop' event (startPreview).
const DIRS = {
	ArrowLeft: [-1, 0, 'left'],
	ArrowRight: [1, 0, 'right'],
	ArrowUp: [0, 1, 'ahead'],
	ArrowDown: [0, -1, 'back']
};
const neighbor = (from, [dx, dy]) => {
	const c0 = CONTENT.find((q) => q.id === from),
		f = V(0, 0, 0);
	// Snap the view direction to the nearest compass axis: focused views look slightly
	// north-west, and that tilt hid the Workshop.
	camera.getWorldDirection(f);
	f.y = 0;
	if (Math.abs(f.x) > Math.abs(f.z)) f.set(Math.sign(f.x), 0, 0);
	else f.set(0, 0, Math.sign(f.z));
	const r = V(-f.z, 0, f.x);
	let best = null,
		bestS = Infinity;
	CONTENT.filter(active).forEach((c) => {
		if (c.id === from) return;
		const d = V(c.x - c0.x, 0, c.z - c0.z),
			vx = d.dot(r),
			vy = d.dot(f);
		const along = vx * dx + vy * dy,
			across = Math.abs(vx * dy - vy * dx);
		if (along <= 0 || across > along * 1.5) return;
		const score = along + across * 2;
		if (score < bestS) {
			bestS = score;
			best = c.id;
		}
	});
	return best;
};
const canHop = () =>
	!!ui.previewId &&
	ui.mode === 'city' &&
	!ui.focus &&
	!ui.riding &&
	ui.ride.ask !== 'play' &&
	!ui.introOn;
const hop = (key) => {
	if (!canHop()) return false;
	const to = neighbor(ui.previewId, DIRS[key]);
	if (!to) return false;
	const card = placeCard(to);
	startPreview(to, true);
	if (card && document.activeElement?.closest('.rail')) card.focus({ preventScroll: true });
	centerCard(card);
	ui.live = CONTENT.find((q) => q.id === to).name;
	return true;
};
let padTick = 0;
const updatePad = () => {
	const on = canHop() && (ui.sticky || isMobile());
	if (ui.pad.on !== on) ui.pad.on = on;
	if (!on || padTick++ % 15) return;
	const dirs = {};
	Object.keys(DIRS).forEach((key) => {
		const to = neighbor(ui.previewId, DIRS[key]);
		dirs[key] = to ? CONTENT.find((q) => q.id === to).name : '';
	});
	if (Object.keys(dirs).some((k) => dirs[k] !== ui.pad.dirs[k])) ui.pad.dirs = dirs;
};

// The city turns by itself: behind the welcome, and once the visitor has left it alone for IDLE
// ms, unless a place is highlighted (it would slide out from under the pointer), something is
// being ridden or entered, or motion is reduced. Any drag, pinch or wheel stops it at once
// (camera/cameras.js keeps touch.at).
const { idle: IDLE, drift: DRIFT, sway: SWAY } = TURN;
const drifting = (now) =>
	!reduce &&
	!city.flying &&
	(drift.intro ||
		(ui.mode === 'city' &&
			!ui.intro &&
			!ui.riding &&
			!ui.focus &&
			!ui.previewId &&
			!ui.hoverPin &&
			city.enabled &&
			now - touch.at > IDLE));
// One frame of the turn, on the world's clock: the view turns slowly around its center.
const driftStep = (now, wdt) => {
	if (!drifting(now)) return;
	const t = city.target(),
		off = city.position().sub(t),
		az = Math.atan2(off.x, off.z); // 0 looking north over the city, as the overview does
	// It sways within SWAY either side of that, easing toward each end, so it never comes round
	// to look back past the skyscrapers. A view left outside (after a preview) heads back in.
	if (Math.abs(az) > SWAY) st.sway = -Math.sign(az);
	else if (SWAY - az * st.sway < 0.02) st.sway = -st.sway;
	const slow = MathUtils.clamp((SWAY - Math.abs(az)) / 0.3, 0.2, 1),
		a = -st.sway * DRIFT * slow * wdt,
		c0 = Math.cos(a),
		s0 = Math.sin(a);
	city.set(V(t.x + off.x * c0 - off.z * s0, t.y + off.y, t.z + off.x * s0 + off.z * c0), t);
};

export {
	drift,
	startPreview,
	endPreview,
	commit,
	resetPreview,
	toOverview,
	pickPlace,
	pointPlace,
	leavePlace,
	missPlace,
	DIRS,
	canHop,
	hop,
	updatePad,
	driftStep
};
