import { SpotLight } from '../core/three.js';
import { NEON, SPOT } from '../look.js';
import { C, V } from '../core/env.js';
import { bulbMats, signPose, theatreSign } from '../build/places.js';

// Each open place's spotlight, and its sign for the runtime to light up: the theatre's neon blade
// sign (built here, flashed in run/frame.js) or the name plaque its builder made. Places
// that aren't open yet get neither.
const signs = (ctx, { places, content }) => {
	const pins = [];
	content.forEach((c) => {
		const k = places.get(c.id);
		if (c.stage !== 'launch') return;
		const spot = new SpotLight(
			C(SPOT.color),
			SPOT.intensity[c.kind] ?? SPOT.intensity.other,
			SPOT.distance,
			SPOT.angle,
			SPOT.penumbra,
			SPOT.decay
		);
		const off = k.out(V(...SPOT.offset)); // up and out in front of the place, wherever it faces
		spot.position.set(c.x + off.x, SPOT.height, c.z + off.z);
		spot.target.position.set(c.x, SPOT.aim, c.z);
		spot.userData = { base: spot.intensity, color: spot.color.clone() }; // its resting light
		k.spot = spot; // brightened when the place is highlighted (run/highlight.js)
		ctx.add(spot, spot.target);
		if (c.kind !== 'theater') {
			const sg = k.sign;
			if (!sg) return;
			k.signTop = k.top;
			pins.push({ c, pin: sg.sg, neon: sg.m, bulbs: [], glowL: null, base: sg.base });
			return;
		}
		const { g, neon, bulbs, glowL, H } = theatreSign(ctx, { color: NEON[c.id] || NEON.default });
		g.userData.content = c.id;
		ctx.place(g, signPose(c, H));
		ctx.add(g);
		k.signTop = V(g.position.x, g.position.y + H / 2 + 0.3, g.position.z);
		g.userData.phase = ctx.rnd() * 6;
		pins.push({ c, pin: g, neon, bulbs, glowL, base: 2.0, isNeon: true });
	});
	return { pins, bulbs: bulbMats(ctx) };
};

export { signs };
