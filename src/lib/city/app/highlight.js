import { C, reduce } from '../core/env.js';
import { fill, scene, sky, sun } from '../core/renderer.js';
import { contentGroups } from '../buildings/build.js';
import { litDetailMat, litPlainMat } from '../city/windows.js';
import { ui } from './state.svelte.js';

// The whole city is seen at evening. A highlighted place (pointed at, in view, or being entered)
// is lit up: its spotlight (buildings/signs.js) brightens, and the building brightens in its own
// colors through its own copies of its materials (buildings/build.js), not with a tint. While a
// place is highlighted, night falls on the rest of the city, so pointing at a building shows that
// it can be clicked: the sky light goes out, the sun sinks and the lit windows brighten, while
// lamps and neon keep their light, so the highlighted building is what is lit. All of it fades in
// and out, or switches at once with reduced motion. The dev panel's Look section tunes these
// values.
const HL = {
	spot: 2.4, // the spotlight's brightness when pointed at, as a multiple of its resting brightness
	nightSpot: 4.08, // the same, once night has fallen around it
	spotColor: C('#d3bb9c'), // a soft, warm white that barely tints the building
	glow: 0.16, // how much the building brightens in its own colors (emissive intensity)
	night: 1, // how far the city falls toward NIGHT while a place is highlighted: 0 none, 1 all the way
	rate: 7, // how quickly it fades: higher is quicker
	hold: 0.25 // seconds night stays after the pointer leaves, so crossing a gap doesn't flicker
};

// Night, as multiples of each resting (evening) value: sky light 0, sun 0.7, fill 2.82 and lit
// windows 1.23 times as bright, against the evening's 1.73, 5.34, 3.33 and 1, as chosen in the dev
// panel. background is the sky behind the city, as a multiple of its evening brightness.
const NIGHT = { sky: 0, sun: 0.13, fill: 0.85, windows: 1.23, background: 0.72 };
const lights = { sky, sun, fill },
	windows = [litDetailMat, litPlainMat],
	winBase = windows.map((m) => m.color.clone());
// The evening the city rests at: each light's brightness, and the lit windows' (1 as built). The
// dev panel's Look section edits these, and night is figured from them, so the two never fight
// over the lights.
const EVENING = { sky: sky.intensity, sun: sun.intensity, fill: fill.intensity, windows: 1 };

const lit = (id) =>
	id === ui.focus || id === ui.previewId || (id === ui.hoverPin && !ui.focus) ? 1 : 0;

let dusk = 0, // how far night has fallen: 0 evening, 1 night
	held = Infinity; // seconds since anything was highlighted

const paint = (k) => {
	const h = k.hl,
		boost = HL.spot + (HL.nightSpot - HL.spot) * dusk;
	k.spot.intensity = k.spot.userData.base * (1 + (boost - 1) * h);
	k.spot.color.lerpColors(k.spot.userData.color, HL.spotColor, h);
	k.glow.forEach((m) => {
		m.emissiveIntensity = HL.glow * h;
	});
};

const toNight = (n) => 1 + (NIGHT[n] - 1) * dusk * HL.night;
const paintDusk = () => {
	for (const n in lights) lights[n].intensity = EVENING[n] * toNight(n);
	windows.forEach((m, i) =>
		m.color.copy(winBase[i]).multiplyScalar(EVENING.windows * toNight('windows'))
	);
	scene.backgroundIntensity = toNight('background');
};

const toward = (from, to, dt) => {
	if (reduce) return to;
	const v = from + (to - from) * (1 - Math.exp(-dt * HL.rate));
	return Math.abs(to - v) < 0.002 ? to : v;
};

const highlight = (dt) => {
	held = ui.previewId || ui.focus || ui.hoverPin ? 0 : held + dt;
	const d = toward(dusk, held <= HL.hold ? 1 : 0, dt),
		falling = d !== dusk;
	if (falling) {
		dusk = d;
		paintDusk();
	}
	contentGroups.forEach((k, id) => {
		if (!k.spot) return;
		const h = toward(k.hl, lit(id), dt);
		if (h === k.hl && !(falling && h)) return;
		k.hl = h;
		paint(k);
	});
};

// After a change in the dev panel, so what is lit now shows it.
const repaint = () => {
	contentGroups.forEach((k) => k.spot && paint(k));
	paintDusk();
};

export { HL, NIGHT, EVENING, highlight, repaint };
