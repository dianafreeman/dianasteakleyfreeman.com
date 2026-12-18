import { lights, renderer, scene } from '../core/renderer.js';
import { H } from '../threlte/handles.js';
import { ui } from '../run/state.svelte.js';
import { finish, keys, rideState } from '../run/rides/ride.js';
import { openAsk } from '../run/rides/offer.js';
import { startDrive } from '../run/rides/drive.js';
import { startTrain } from '../run/rides/train.js';

// Development probe: loaded with ?perf, and by the dev panel (?dev). It exposes window.__city for
// tests/city and the console: the renderer's per-frame counts, a rolling frame time, the shared
// state (ui), the rides and the traffic handles (the train and the movers).

const params = new URLSearchParams(location.search);
renderer.info.autoReset = false;
const last = { calls: 0, triangles: 0 };
let prev = performance.now(),
	ms = 0,
	frames = 0,
	draws = 0;
const tick = (now) => {
	frames++;
	last.calls = renderer.info.render.calls;
	last.triangles = renderer.info.render.triangles;
	renderer.info.reset();
	renderMs = renderMs * 0.9 + renderAcc * 0.1;
	renderAcc = 0;
	const d = now - prev;
	prev = now;
	ms = ms ? ms * 0.9 + d * 0.1 : d;
	requestAnimationFrame(tick);
};
requestAnimationFrame(tick);

// Time spent inside renderer.render each frame: the CPU cost of submitting the scene.
let renderMs = 0,
	renderAcc = 0;
const render = renderer.render.bind(renderer);
renderer.render = (...args) => {
	const t = performance.now();
	draws++;
	render(...args);
	renderAcc += performance.now() - t;
};

// Switches for finding what costs the most on a device, from the dev panel or the URL:
// ?perf&off=shadows,lights,blur
const hidden = new Set();
let blurStyle = null;
const offNow = { shadows: false, lights: false, blur: false };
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
	frameMs: Math.round(ms * 10) / 10
});
// Frames the page has run and scenes it has drawn, since it opened.
const counts = () => ({ frames, draws });
// Everything the dev panel's performance section shows.
const stats = () => ({
	...perf(),
	fps: ms ? Math.round(1000 / ms) : 0,
	renderMs: Math.round(renderMs * 10) / 10,
	dpr: renderer.getPixelRatio(),
	...counts()
});

const ride = { startDrive, startTrain, openAsk, finish, rideState, keys };
window.__city = {
	merged: H.merged,
	ride,
	traffic: { train: H.train, movers: H.movers },
	ui,
	perf,
	counts
};

export { stats, setOff, offNow };
