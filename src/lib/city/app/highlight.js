import { C, reduce } from '../core/env.js';
import { contentGroups } from '../buildings/build.js';
import { ui } from './state.svelte.js';

// A highlighted place (pointed at, in view, or being entered) is lit like a stage: its spotlight
// (buildings/signs.js) brightens and warms, and the building takes on a warm glow through its own
// copies of its materials (buildings/build.js). Both fade in and out, or switch at once with
// reduced motion. The dev panel's Look section tunes these values.
const HL = {
	spot: 2.4, // the spotlight's brightness when highlighted, as a multiple of its resting brightness
	spotColor: C('#ffc27a'),
	glow: 0.16, // the building's glow (emissive intensity)
	glowColor: C('#ffcf87'),
	rate: 7 // how quickly it fades: higher is quicker
};

const lit = (id) =>
	id === ui.focus || id === ui.previewId || (id === ui.hoverPin && !ui.focus) ? 1 : 0;

const paint = (k) => {
	const h = k.hl;
	k.spot.intensity = k.spot.userData.base * (1 + (HL.spot - 1) * h);
	k.spot.color.lerpColors(k.spot.userData.color, HL.spotColor, h);
	k.glow.forEach((m) => {
		m.emissive.copy(HL.glowColor);
		m.emissiveIntensity = HL.glow * h;
	});
};

const highlight = (dt) =>
	contentGroups.forEach((k, id) => {
		if (!k.spot) return;
		const on = lit(id);
		let h = reduce ? on : k.hl + (on - k.hl) * (1 - Math.exp(-dt * HL.rate));
		if (Math.abs(on - h) < 0.002) h = on;
		if (h === k.hl) return;
		k.hl = h;
		paint(k);
	});

// After a change in the dev panel, so a place that is lit now shows it.
const repaint = () => contentGroups.forEach((k) => k.spot && paint(k));

export { HL, highlight, repaint };
