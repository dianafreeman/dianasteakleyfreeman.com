import { PointLight } from '../core/three.js';
import { C } from '../core/env.js';
import { active } from '../content/places.js';
import { building } from '../build/places.js';

// The places that can be clicked, built from content/places.json (build/places.js) and placed on
// the board. Returns them by id, with everything the runtime moves or reads (the door's hinge,
// the door and label points, the glow materials), and the one door light.
const places = (ctx, content) => {
	const places = new Map();
	// One warm light for whichever door is open. Every light costs every lit pixel, so the doors
	// share it.
	const doorLight = new PointLight(C('#ffc977'), 0, 4, 2);
	ctx.add(doorLight);
	content.forEach((c) => {
		const k = building(ctx, c);
		ctx.add(k.g, k.lot);
		// Places not open yet stay dark (the lot was for a construction fence; it stays hidden).
		k.g.visible = active(c);
		k.lot.visible = false;
		k.ring.visible = false;
		places.set(c.id, k);
	});
	// Each place owns its materials (build/places.js builds it from ctx.own()), so an open one can
	// glow when highlighted (run/highlight.js) without its neighbours glowing too. Only materials
	// with no glow of their own take part. Each glows in its own color and texture, so the
	// building brightens without changing hue; the glow is off until the place is highlighted, so
	// nothing changes at rest.
	content.filter(active).forEach((c) => {
		const k = places.get(c.id),
			own = new Set();
		k.hl = 0;
		k.g.traverse((o) => {
			const m = o.isMesh && o.material;
			if (!m || Array.isArray(m) || !m.isMeshStandardMaterial || m.emissive.getHex() !== 0) return;
			if (own.has(m)) return;
			m.emissive.copy(m.color);
			m.emissiveMap = m.map;
			m.emissiveIntensity = 0;
			own.add(m);
		});
		k.glow = [...own];
	});
	return { places, doorLight };
};

export { places };
