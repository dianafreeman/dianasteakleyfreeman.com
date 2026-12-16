import { THREE } from '../core/three.js';
import { V, pick, rnd } from '../core/env.js';
import { cyl, glowMat, mat, rbox } from '../core/materials.js';
import { s } from '../city/scenery.js';
import { basicPlane, coverTex } from '../rooms/textures.js';
import { itemGroup, lampLight, shell, windowOnLeft } from '../rooms/kit.js';

const libraryRoom = (g, entries) => {
	shell(g, '#8a6448', 'planks', '#5f7a6a', 'plaster');
	windowOnLeft(g, 1.6, 1.4, 1.6, 1.1);
	const case_ = mat('#6b4a34', { tex: 'planks' }),
		slots = [];
	[-2.7, 0, 2.7].forEach((cx) => {
		rbox(2.5, 2.9, 0.5, case_, cx, 0, -2.7, g, 0.05);
		[0.15, 0.85, 1.55, 2.25].forEach((sy) => {
			rbox(2.3, 0.05, 0.42, mat('#4a3324'), cx, sy, -2.62, g, 0.01);
			for (let x = cx - 1.08; x < cx + 1.05; ) {
				const w = 0.05 + rnd() * 0.06,
					h = 0.4 + rnd() * 0.18;
				if (rnd() < 0.1) {
					slots.push(V(x + 0.17, sy + 0.05, -2.45));
					x += 0.38;
					continue;
				}
				rbox(
					w,
					h,
					0.3,
					mat(pick(['#7a3b32', '#2f4f6a', '#4f6b5c', '#8a6f4a', '#5a3e5c', '#b08d57', '#2f3346'])),
					x + w / 2,
					sy + 0.05,
					-2.62,
					g,
					0.01
				);
				x += w + 0.008;
			}
		});
	});
	entries.slice(0, 6).forEach((e, i) => {
		const ig = itemGroup(g, e),
			s = slots.length ? slots[(i * 3 + 1) % slots.length] : V(-2.7 + i * 0.5, 0.9, -2.45);
		const hue = e.kind === 'Essay' ? '#c9583e' : e.kind === 'Poem' ? '#8c5d8a' : '#3c6fb4';
		rbox(0.3, 0.42, 0.04, mat(hue), s.x, s.y, s.z, ig, 0.015);
		basicPlane(0.28, 0.4, coverTex(e.title, hue), ig, s.x, s.y + 0.21, s.z + 0.035);
		const rib = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.01), glowMat('#ffcf87', 1.5));
		rib.position.set(s.x + 0.08, s.y - 0.02, s.z + 0.045);
		ig.add(rib);
	});
	rbox(2.0, 0.07, 1.1, mat('#6b4a34', { tex: 'planks' }), 0.8, 0.78, 1.0, g, 0.03);
	[
		[-0.9, -0.45],
		[0.9, -0.45],
		[-0.9, 0.45],
		[0.9, 0.45]
	].forEach(([dx, dz]) => rbox(0.07, 0.78, 0.07, mat('#4a3324'), 0.8 + dx, 0, 1.0 + dz, g, 0.02));
	cyl(0.02, 0.06, 0.4, mat('#b08d57'), 1.4, 0.85, 0.8, g, 8);
	const bl = new THREE.Mesh(
		new THREE.CylinderGeometry(0.06, 0.2, 0.12, 16, 1, true),
		glowMat('#3f8a5c', 0.6)
	);
	bl.material.side = THREE.DoubleSide;
	bl.position.set(1.4, 1.28, 0.8);
	g.add(bl);
	lampLight(g, 1.4, 1.2, 0.9, 1.0, 5);
	[-1, 1].forEach((sgn) => {
		const pg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.015, 0.48), mat('#f6f1e8'));
		pg.position.set(0.6 + sgn * 0.18, 0.86, 1.05);
		pg.rotation.z = sgn * -0.08;
		g.add(pg);
	});
	[-0.25, 0.25].forEach((dx) => {
		const rail = rbox(0.05, 2.9, 0.05, mat('#4a3324'), 1.3 + dx, 0, -2.2, g, 0.01);
		rail.rotation.x = -0.18;
	});
	rbox(1.0, 0.45, 0.95, mat('#7a3b32'), -3.2, 0, -0.4, g, 0.12);
	rbox(0.25, 0.9, 0.95, mat('#7a3b32'), -3.6, 0, -0.4, g, 0.08);
	rbox(2.4, 0.03, 1.8, mat('#7a3b32'), 0.6, 0, 1.0, g, 0.02);
};

export { libraryRoom };
