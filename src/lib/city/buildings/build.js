import { THREE } from '../core/three.js';
import { C } from '../core/env.js';
import { scene } from '../core/renderer.js';
import { sceneryMats, tintScenery } from '../core/materials.js';
import { CONTENT } from '../content/places.js';
import { building } from '../buildings/places.js';

const contentGroups = new Map();
// One warm light for whichever door is open. Every light costs every lit pixel, so the doors share it.
const doorLight = new THREE.PointLight(C('#ffc977'), 0, 4, 2);
scene.add(doorLight);
const buildContent = (c) => {
	const k = building(c);
	scene.add(k.g, k.lot);
	contentGroups.set(c.id, k);
};
CONTENT.forEach(buildContent);
sceneryMats.forEach(tintScenery);

export { contentGroups, doorLight, buildContent };
