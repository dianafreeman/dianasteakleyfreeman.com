import { CONTENT, footprint } from '../content/places.js';

const RESERVED = [[-8.1, -4.6, 4.0, 7.4]];
const occupied = (x0, x1, z0, z1) =>
	CONTENT.some((c) => {
		const { hx, hz } = footprint(c);
		return (
			c.stage !== 'later' &&
			x1 > c.x - hx - 0.35 &&
			x0 < c.x + hx + 0.35 &&
			z1 > c.z - hz - 0.35 &&
			z0 < c.z + hz + 0.35
		);
	}) || RESERVED.some(([a, b, c0, c1]) => x1 > a && x0 < b && z1 > c0 && z0 < c1);

export { RESERVED, occupied };
