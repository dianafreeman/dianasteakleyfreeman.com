import { C, reduce } from '../core/env.js';
import { fill, scene, sky, sun } from '../core/renderer.js';
import { H } from '../threlte/handles.js';
import { ui } from './state.svelte.js';
import { HIGHLIGHT, NIGHT } from '../look.js';

// The whole city is seen at evening. A highlighted place (pointed at, in view, or being entered)
// is lit up: its spotlight (world/signs.js) brightens, and the building brightens in its own
// colors through its own copies of its materials (world/places.js), not with a tint. While a
// place is highlighted, night falls on the rest of the city, so pointing at a building shows that
// it can be clicked: the sky light goes out, the sun sinks and the lit windows brighten, while
// lamps and neon keep their light, so the highlighted building is what is lit. All of it fades in
// and out, or switches at once with reduced motion. The values are HIGHLIGHT and NIGHT in look.js;
// the dev panel's Look section tunes them live through HL and NIGHT here.
const HL = { ...HIGHLIGHT, spotColor: C(HIGHLIGHT.spotColor) };
const lights = { sky, sun, fill },
	windows = [H.windows.litDetail, H.windows.litPlain],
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
	H.places.forEach((k, id) => {
		if (!k.spot) return;
		const h = toward(k.hl, lit(id), dt);
		if (h === k.hl && !(falling && h)) return;
		k.hl = h;
		paint(k);
	});
};

// After a change in the dev panel, so what is lit now shows it.
const repaint = () => {
	H.places.forEach((k) => k.spot && paint(k));
	paintDusk();
};

export { HL, NIGHT, EVENING, highlight, repaint };
