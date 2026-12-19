import { lights, renderer, scene } from '../core/renderer.js';
import { H } from '../threlte/handles.js';
import { ui } from '../run/state.svelte.js';
import { finish, keys, rideState } from '../run/rides/ride.js';
import { openAsk } from '../run/rides/offer.js';
import { startDrive } from '../run/rides/drive.js';
import { startTrain } from '../run/rides/train.js';
import { fx } from '../run/post.js';
import { tilt } from '../run/tiltshift.js';
import { TILT } from '../look.js';

// Development probe: loaded with ?perf, and by the dev panel (?dev). It exposes window.__city for
// tests/city and the console: the renderer's per-frame counts, a rolling frame time, the shared
// state (ui), the rides and the traffic handles (the train and the movers).

const params = new URLSearchParams(location.search);
renderer.info.autoReset = false;
const last = { calls: 0, triangles: 0 };
let prev = performance.now(),
	ms = 0,
	frames = 0,
	draws = 0,
	drew = false;
// The longest frame in the last few seconds, for catching skips (a flight that hitches) that a
// rolling average hides.
const LONG_WINDOW = 5000;
let longMs = 0,
	longAt = 0;
const tick = (now) => {
	frames++;
	// A frame drawn through the composer (run/post.js) calls renderer.render once per pass, so a
	// draw is a frame in which anything was rendered, not a render call.
	if (drew) draws++;
	drew = false;
	last.calls = renderer.info.render.calls;
	last.triangles = renderer.info.render.triangles;
	renderer.info.reset();
	renderMs = renderMs * 0.9 + renderAcc * 0.1;
	renderAcc = 0;
	const d = now - prev;
	prev = now;
	ms = ms ? ms * 0.9 + d * 0.1 : d;
	if (d >= longMs || now - longAt > LONG_WINDOW) {
		longMs = d;
		longAt = now;
	}
	requestAnimationFrame(tick);
};
requestAnimationFrame(tick);

// Time spent inside renderer.render each frame: the CPU cost of submitting the scene.
let renderMs = 0,
	renderAcc = 0;
const render = renderer.render.bind(renderer);
renderer.render = (...args) => {
	const t = performance.now();
	drew = true;
	render(...args);
	renderAcc += performance.now() - t;
};

// Switches for finding what costs the most on a device, from the dev panel or the URL:
// ?perf&off=shadows,lights,blur,occlusion,tilt. occlusion skips the occlusion pass (the Look
// section's switch only stops its blend; the pass still runs) and tilt the tilt-shift.
const hidden = new Set();
let blurStyle = null;
const offNow = { shadows: false, lights: false, blur: false, occlusion: false, tilt: false };
const setOff = (what, on) => {
	offNow[what] = on;
	if (what === 'shadows') {
		lights.key.castShadow = !on;
		renderer.shadowMap.needsUpdate = true;
	}
	if (what === 'lights') {
		// Only the lights this switch hid come back; some are hidden by the city itself.
		if (on)
			scene.traverse((o) => {
				if ((o.isSpotLight || o.isPointLight) && o.visible) {
					o.visible = false;
					hidden.add(o);
				}
			});
		else {
			hidden.forEach((o) => {
				o.visible = true;
			});
			hidden.clear();
		}
	}
	if (what === 'occlusion') fx.occlusion.skip = on;
	if (what === 'tilt') tilt.pass.enabled = !on && TILT.on;
	if (what === 'blur') {
		if (on && !blurStyle) {
			blurStyle = document.createElement('style');
			blurStyle.textContent =
				'*{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}';
			document.head.appendChild(blurStyle);
		} else if (!on && blurStyle) {
			blurStyle.remove();
			blurStyle = null;
		}
	}
};
(params.get('off') || '')
	.split(',')
	.filter((w) => w in offNow)
	.forEach((w) => setOff(w, true));

const perf = () => ({
	calls: last.calls,
	triangles: last.triangles,
	geometries: renderer.info.memory.geometries,
	textures: renderer.info.memory.textures,
	programs: renderer.info.programs?.length ?? 0,
	frameMs: Math.round(ms * 10) / 10,
	longMs: Math.round(longMs)
});
// Frames the page has run, and how many of them drew anything, since it opened.
const counts = () => ({ frames, draws });
// Triangles in the city, whether on screen or not, by what they belong to (the group each mesh
// is under, by name): where the geometry is, for cutting it down.
const triangles = () => {
	const by = new Map();
	let total = 0;
	scene.traverse((o) => {
		if (!o.isMesh || !o.visible) return;
		const g = o.geometry,
			n = (g.index ? g.index.count : (g.attributes.position?.count ?? 0)) / 3;
		let p = o;
		while (p.parent && p.parent !== scene && !p.name) p = p.parent;
		const name = p.name || o.name || o.type;
		by.set(name, (by.get(name) ?? 0) + n);
		total += n;
	});
	return { total, by: Object.fromEntries([...by].sort((a, b) => b[1] - a[1])) };
};
// Everything the dev panel's performance section shows.
const stats = () => ({
	...perf(),
	fps: ms ? Math.round(1000 / ms) : 0,
	renderMs: Math.round(renderMs * 10) / 10,
	dpr: renderer.getPixelRatio(),
	cityTriangles: Math.round(triangles().total),
	...counts()
});

const ride = { startDrive, startTrain, openAsk, finish, rideState, keys };
window.__city = {
	merged: H.merged,
	ride,
	traffic: { train: H.train, movers: H.movers },
	ui,
	perf,
	counts,
	triangles,
	kits: { buildings: H.kit, scenery: H.scenery }
};

export { stats, setOff, offNow };
