import { C, reduce } from '../core/env.js';
import { lights, scene } from '../core/renderer.js';
import { H } from '../threlte/handles.js';
import { ui } from './state.svelte.js';
import { HIGHLIGHT, NIGHT } from '../look.js';

// The whole city is seen at evening. A highlighted place (pointed at, in view, or being entered)
// is lit up and night falls on the rest of the city, so pointing at a building shows that it can
// be clicked: the city's lights dim to NIGHT, the ordinary buildings' windows dim, the other
// places' windows, signs and entrance pools go out, while the highlighted place keeps its glow,
// its spotlight (world/spotlights.js) comes on, its entrance pool brightens and reaches further,
// and, while pointed at from the city (not close up in a preview), it rises off the ground. All
// of it fades in and out, or switches at
// once with reduced motion. The values are HIGHLIGHT and NIGHT in look.js; the dev panel's Look
// section tunes them live through HL and NIGHT here.
const HL = { ...HIGHLIGHT, spotColor: C(HIGHLIGHT.spotColor ?? '#ffdcae') };
// The evening the city rests at: each light's brightness, the environment's, and the ordinary
// buildings' lit windows' (1 as built). The dev panel's Look section edits these, and night is
// figured from them, so the two never fight over the lights.
const EVENING = {
	key: lights.key.intensity,
	rim: lights.rim.intensity,
	fill: lights.fill.intensity,
	env: scene.environmentIntensity,
	ordinary: 1
};

const lit = (id) =>
	id === ui.focus || id === ui.previewId || (id === ui.hoverPin && !ui.focus) ? 1 : 0;
// Pointed at from the city only: close up (a preview) and entering, the building stays on the
// ground.
const lifted = (id) => (id === ui.hoverPin && !ui.previewId && !ui.focus ? 1 : 0);

let dusk = 0, // how far night has fallen: 0 evening, 1 night
	held = Infinity; // seconds since anything was highlighted

// A place's own glow: the highlighted one keeps all of it, the others lose theirs as night falls.
const paint = (k) => {
	const h = k.hl,
		others = 1 - dusk * HL.night,
		glow = others + (1 - others) * h;
	k.glow = glow;
	k.setGlow(glow);
	const { intensity, distance } = k.pool.userData.base;
	k.pool.intensity = intensity * (others * (1 - h) + HL.pool * h);
	k.pool.distance = distance * (1 + (HL.poolReach - 1) * h);
	k.g.position.y = k.y0 + HL.raise * k.lift;
};
// The one spotlight (world/spotlights.js) stands over the most lit place and shines as much as
// that place is lit.
const paintSpot = () => {
	let best = null;
	H.places.forEach((k) => {
		if ((k.hl ?? 0) > (best?.hl ?? 0)) best = k;
	});
	const spot = H.spot;
	if (best) {
		spot.position.copy(best.spotAt.p);
		spot.target.position.copy(best.spotAt.t);
	}
	spot.intensity = best ? HL.spot * best.hl : 0;
	spot.color.copy(HL.spotColor);
};

const toNight = (n) => 1 + (NIGHT[n] - 1) * dusk * HL.night;
const paintDusk = () => {
	['key', 'rim', 'fill'].forEach((n) => (lights[n].intensity = EVENING[n] * toNight(n)));
	scene.environmentIntensity = EVENING.env * toNight('env');
	H.kit.setOrdinaryGlow(EVENING.ordinary * toNight('ordinary'));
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
		const h = toward(k.hl ?? 0, lit(id), dt),
			lift = toward(k.lift ?? 0, lifted(id), dt);
		if (h === k.hl && lift === k.lift && !falling) return;
		k.hl = h;
		k.lift = lift;
		paint(k);
	});
	paintSpot();
};

// After a change in the dev panel, so what is lit now shows it.
const repaint = () => {
	H.places.forEach(paint);
	paintSpot();
	paintDusk();
};

export { HL, NIGHT, EVENING, highlight, repaint };
