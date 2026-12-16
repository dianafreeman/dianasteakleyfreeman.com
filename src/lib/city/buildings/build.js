import { THREE } from '../core/three.js';
import { C } from '../core/env.js';
import { parts } from '../core/parts.js';
import { sceneryMats, tintScenery } from '../core/materials.js';
import { CONTENT, active } from '../content/places.js';
import { building } from '../buildings/places.js';

const contentGroups = new Map();
// One warm light for whichever door is open. Every light costs every lit pixel, so the doors share it.
const doorLight = new THREE.PointLight(C('#ffc977'), 0, 4, 2);
parts.add(doorLight);
const buildContent = (c) => {
	const k = building(c);
	parts.add(k.g, k.lot);
	contentGroups.set(c.id, k);
};
CONTENT.forEach(buildContent);
sceneryMats.forEach(tintScenery);

// Each open place gets its own copies of the materials it shares with the rest of the city, so
// it can glow when highlighted (app/highlight.js) without its neighbours glowing too. Only
// materials with no glow of their own are copied, once per place, so its pieces still merge as
// before. A copy glows in its own color and texture, so the building brightens without changing
// hue; the glow is off until the place is highlighted, so nothing changes at rest.
CONTENT.filter(active).forEach((c) => {
	const k = contentGroups.get(c.id),
		own = new Map();
	k.hl = 0;
	k.g.traverse((o) => {
		const m = o.isMesh && o.material;
		if (!m || Array.isArray(m) || !m.isMeshStandardMaterial || m.emissive.getHex() !== 0) return;
		if (!own.has(m)) {
			const copy = m.clone();
			copy.emissive.copy(copy.color);
			copy.emissiveMap = copy.map;
			copy.emissiveIntensity = 0;
			own.set(m, copy);
		}
		o.material = own.get(m);
	});
	k.glow = [...own.values()];
});

export { contentGroups, doorLight, buildContent };
