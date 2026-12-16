import { $, reduce } from '../core/env.js';
import { start } from './experience.js';

// The loading cover (#boot in the page) hides the city while it starts up. The first frames are
// slow and uneven: shaders compile and textures upload as each thing is first drawn. The cover
// lifts once frames come steadily, or after a few seconds on a device that never gets there.

const MIN_FRAMES = 4, // always draw this many first
	STEADY_MS = 60, // two frames in a row this quick count as steady
	MAX_FRAMES = 10,
	MAX_MS = 8000;

const began = performance.now();
let frames = 0,
	quick = 0,
	prev = began;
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
	start();
};
requestAnimationFrame(tick);
