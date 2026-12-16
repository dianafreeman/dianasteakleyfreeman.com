import { renderer } from '../core/renderer.js';
import * as ride from '../app/ride.js';
import * as traffic from '../city/traffic.js';

// Development probe: open the site with ?perf. It exposes window.__city for tests/city and the
// console: the renderer's per-frame counts, a rolling frame time, and the ride and traffic modules.

renderer.info.autoReset = false;
const last = { calls: 0, triangles: 0 };
let prev = performance.now(),
	ms = 0;
const tick = (now) => {
	last.calls = renderer.info.render.calls;
	last.triangles = renderer.info.render.triangles;
	renderer.info.reset();
	const d = now - prev;
	prev = now;
	ms = ms ? ms * 0.9 + d * 0.1 : d;
	requestAnimationFrame(tick);
};
requestAnimationFrame(tick);

window.__city = {
	ride,
	traffic,
	perf: () => ({
		calls: last.calls,
		triangles: last.triangles,
		geometries: renderer.info.memory.geometries,
		textures: renderer.info.memory.textures,
		programs: renderer.info.programs?.length ?? 0,
		frameMs: Math.round(ms * 10) / 10
	})
};
