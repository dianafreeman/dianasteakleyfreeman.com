import { THREE } from '../core/three.js';
import { C, V, rnd } from '../core/env.js';
import { parts } from '../core/parts.js';
import { CONTENT } from '../content/places.js';
import { contentGroups } from '../buildings/build.js';
import { bulbGeo, bulbOff, bulbOn, neonTex, theatreSign } from '../buildings/places.js';

const PINC = { hall: '#ff4a3d' };
const RAILC = '#f1e4cc';
const WORD = {
	home: 'HOME',
	workshop: 'WORK',
	library: 'BOOKS',
	hall: 'TALKS',
	gallery: 'ART',
	coffee: 'POEMS'
};
const pins = [];
CONTENT.forEach((c) => {
	const k = contentGroups.get(c.id);
	k.ring.visible = false;
	// Places that aren't open yet are hidden, and get no light or sign of their own.
	if (c.stage !== 'launch') return;
	const spot = new THREE.SpotLight(
		C('#ffe2b8'),
		c.kind === 'twoflat' ? 16 : 29,
		14,
		0.42,
		0.65,
		1.4
	);
	const off = k.out(V(2.2, 0, 4.5)); // up and out in front of the place, wherever it faces
	spot.position.set(c.x + off.x, 6.5, c.z + off.z);
	spot.target.position.set(c.x, 0.8, c.z);
	spot.userData = { base: spot.intensity, color: spot.color.clone() }; // its resting light
	k.spot = spot; // brightened when the place is highlighted (app/highlight.js)
	parts.add(spot, spot.target);
	if (c.kind !== 'theater') {
		const sg = k.sign;
		if (!sg) return;
		k.signTop = k.top;
		pins.push({ c, pin: sg.sg, neon: sg.m, bulbs: [], glowL: null, base: sg.base });
		return;
	}
	const { g, neon, bulbs, glowL, H } = theatreSign(c, { color: PINC[c.id] || '#ff5a78' });
	parts.add(g);
	k.signTop = V(g.position.x, g.position.y + H / 2 + 0.3, g.position.z);
	g.userData.phase = rnd() * 6;
	pins.push({ c, pin: g, neon, bulbs, glowL, base: 2.0, isNeon: true });
});

export { PINC, RAILC, WORD, neonTex, bulbOn, bulbOff, bulbGeo, pins };
