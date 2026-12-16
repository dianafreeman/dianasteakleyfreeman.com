import { THREE } from '../core/three.js';
import { cyl, glowMat, mat, rbox } from '../core/materials.js';
import { basicPlane, cardTex } from '../rooms/textures.js';
import { itemGroup, lampLight, plant, shell } from '../rooms/kit.js';

const coffeeRoom = (g, entries) => {
	shell(g, '#d9d1c4', 'paving', '#b7695a', 'brick');
	rbox(4.2, 0.95, 0.75, mat('#6b4a34', { tex: 'planks' }), 1.4, 0, -2.45, g, 0.05);
	rbox(4.3, 0.07, 0.85, mat('#e3d8c6', { tex: 'stone' }), 1.4, 0.95, -2.45, g, 0.03);
	rbox(
		0.7,
		0.55,
		0.45,
		mat('#c9ccd2', { metalness: 0.5, roughness: 0.3 }),
		2.4,
		1.02,
		-2.6,
		g,
		0.06
	);
	[0.6, 1.0].forEach((x, i) =>
		cyl(0.06, 0.05, 0.14, mat(i ? '#f4ede2' : '#c9583e'), x, 1.02, -2.35, g, 12)
	);
	[
		[-1.2, 0.6],
		[1.6, 1.4]
	].forEach(([x, z]) => {
		cyl(0.42, 0.42, 0.05, mat('#e3d8c6', { tex: 'stone' }), x, 0.75, z, g, 24);
		cyl(0.04, 0.06, 0.75, mat('#2f3346'), x, 0, z, g, 8);
		[
			[-0.6, 0],
			[0.6, 0]
		].forEach(([dx]) => {
			rbox(0.38, 0.42, 0.38, mat('#3c6fb4'), x + dx, 0, z, g, 0.06);
		});
	});
	[-0.2, 1.4, 3.0].forEach((x) => {
		cyl(0.008, 0.008, 0.8, mat('#2f3346'), x, 2.5, -1.9, g, 4);
		const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), glowMat('#ffe2b0', 1.4));
		s2.position.set(x, 2.45, -1.9);
		g.add(s2);
	});
	lampLight(g, 1.4, 2.2, -1.6, 1.0, 7);
	rbox(0.08, 1.7, 3.0, mat('#2f3a36'), -3.92, 0.9, 0.4, g, 0.03);
	entries.slice(0, 6).forEach((e, i) => {
		const ig = itemGroup(g, e),
			z = -0.65 + (i % 3) * 1.0,
			y = 2.15 - Math.floor(i / 3) * 0.75;
		basicPlane(0.6, 0.44, cardTex(e.title), ig, -3.86, y, z, Math.PI / 2).rotation.z =
			i % 2 ? 0.05 : -0.05;
		const pin = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), mat('#c9583e'));
		pin.position.set(-3.84, y + 0.18, z);
		ig.add(pin);
	});
	plant(g, -3.4, -2.5, 1.2);
};

export { coffeeRoom };
