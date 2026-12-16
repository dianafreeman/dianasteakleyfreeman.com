import { renderer, scene, sun } from '../core/renderer.js';
import * as ride from '../app/ride.js';
import * as traffic from '../city/traffic.js';
import { merged } from '../core/merge.js';

// Development probe: open the site with ?perf. It exposes window.__city for tests/city and the
// console: the renderer's per-frame counts, a rolling frame time, and the ride and traffic modules.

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

// Switches for finding what costs the most on a device: ?perf=hud&off=shadows,lights,blur
const off = (params.get('off') || '').split(',');
if (off.includes('shadows')) sun.castShadow = false;
if (off.includes('lights'))
	scene.traverse((o) => {
		if (o.isSpotLight || o.isPointLight) o.visible = false;
	});
if (off.includes('blur')) {
	const st = document.createElement('style');
	st.textContent = '*{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}';
	document.head.appendChild(st);
}

// On-screen readout, for checking a real phone: ?perf=hud.
if (params.get('perf') === 'hud') {
	const hud = document.createElement('pre');
	hud.style.cssText =
		'position:fixed;top:4px;right:4px;z-index:99;margin:0;padding:4px 6px;font:11px/1.3 monospace;color:#fff;background:rgba(0,0,0,.6);pointer-events:none';
	document.body.appendChild(hud);
	setInterval(() => {
		hud.textContent = `${Math.round(1000 / ms)} fps\nrender ${renderMs.toFixed(1)} ms\n${last.calls} calls\ndpr ${renderer.getPixelRatio()}${off[0] ? '\noff ' + off : ''}`;
	}, 500);
}

window.__city = {
	merged,
	ride,
	traffic,
	perf: () => ({
		calls: last.calls,
		triangles: last.triangles,
		geometries: renderer.info.memory.geometries,
		textures: renderer.info.memory.textures,
		programs: renderer.info.programs?.length ?? 0,
		frameMs: Math.round(ms * 10) / 10
	}),
	// Frames the page has run and scenes it has drawn, since it opened.
	counts: () => ({ frames, draws })
};
