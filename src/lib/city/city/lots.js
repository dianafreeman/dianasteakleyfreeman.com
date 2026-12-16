import { THREE } from '../core/three.js';
import { CONTENT } from '../content/places.js';

const RESERVED = [[-8.1, -4.6, 4.0, 7.4]];
const occupied = (x0, x1, z0, z1) =>
	CONTENT.some(
		(c) =>
			c.stage !== 'later' &&
			x1 > c.x - c.w / 2 - 0.35 &&
			x0 < c.x + c.w / 2 + 0.35 &&
			z1 > c.z - c.d / 2 - 0.35 &&
			z0 < c.z + c.d / 2 + 0.35
	) || RESERVED.some(([a, b, c0, c1]) => x1 > a && x0 < b && z1 > c0 && z0 < c1);

export { RESERVED, occupied };
