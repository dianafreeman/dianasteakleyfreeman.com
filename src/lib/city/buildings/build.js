import { THREE } from '../core/three.js';
import { C } from '../core/env.js';
import { parts } from '../core/parts.js';
import { sceneryMats, tintScenery } from '../core/materials.js';
import { CONTENT } from '../content/places.js';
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

export { contentGroups, doorLight, buildContent };
