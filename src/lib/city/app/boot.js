import { $, reduce } from '../core/env.js';
import { renderer, scene, camera } from '../core/renderer.js';
import { start } from './experience.js';
import { moment } from './state.svelte.js';

// The loading cover (#boot in the page) hides the city while it starts up. Each thing is slow the
// first time it is drawn: its shader compiles and its geometry and textures upload. So behind the
// cover the whole city is prepared, not just what the opening view shows; otherwise the first
// pull-back stutters as the rest comes into view. The cover lifts once frames come steadily, or
// after a few seconds on a device that never gets there.

const MIN_FRAMES = 4, // always draw this many first
	STEADY_MS = 60, // two frames in a row this quick count as steady
	MAX_FRAMES = 10,
	MAX_MS = 8000;

// Draws everything once, wherever the camera is looking, shadows included.
const drawAll = () => {
	const culled = [];
	scene.traverse((o) => {
		if (!o.frustumCulled) return;
		culled.push(o);
		o.frustumCulled = false;
	});
	renderer.shadowMap.needsUpdate = true;
	renderer.render(scene, camera);
	culled.forEach((o) => {
		o.frustumCulled = true;
	});
};

let began,
	prev,
	frames = 0,
	quick = 0;
const tick = (now) => {
	const d = now - prev;
	prev = now;
	frames++;
	quick = d < STEADY_MS ? quick + 1 : 0;
	const ready =
		(frames >= MIN_FRAMES && quick >= 2) || frames >= MAX_FRAMES || now - began > MAX_MS;
	if (!ready) return requestAnimationFrame(tick);
	const boot = $('boot');
	boot.classList.add('out');
	document.body.classList.remove('booting');
	setTimeout(() => boot.remove(), reduce ? 0 : 700);
	// ?moment=name (or a Storybook story) opens on one scene instead of the welcome.
	const q = new URLSearchParams(location.search);
	moment.id ??= q.get('moment');
	if (q.has('live')) moment.live = true;
	if (moment.id) import('../dev/moments.js').then((m) => m.play(moment.id));
	else start();
};
// Called once the city is mounted in the scene (app/World.svelte). Shaders compile off the main
// thread where the browser allows it, so the bar keeps moving.
const boot = () =>
	renderer
		.compileAsync(scene, camera)
		.catch(() => {})
		.then(() => {
			drawAll();
			began = prev = performance.now();
			requestAnimationFrame(tick);
		});

export { boot };
