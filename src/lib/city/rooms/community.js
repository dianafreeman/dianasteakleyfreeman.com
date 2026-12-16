import { THREE } from '../core/three.js';
import { $, pick } from '../core/env.js';
import { cyl, mat, rbox } from '../core/materials.js';
import { SANS, labelTex } from '../core/labels.js';
import { FONT, basicPlane, textTex, wrapText } from '../rooms/textures.js';
import { itemGroup, lampLight, plant, shell, windowOnLeft } from '../rooms/kit.js';

const communityRoom = (g, entries) => {
	shell(g, '#c9a77c', 'planks', '#e8dccb', 'plaster');
	windowOnLeft(g, 0.6, 2.4, 1.4, 1.0);
	const paint = mat('#b8323a');
	rbox(6.6, 0.012, 0.05, paint, 0.3, 0, 2.4, g, 0.005);
	rbox(0.05, 0.012, 3.2, paint, 3.6, 0, 0.8, g, 0.005);
	const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 0.9, 40), paint);
	ring.rotation.x = -Math.PI / 2;
	ring.position.set(0.3, 0.015, 0.8);
	g.add(ring);
	rbox(4.9, 1.95, 0.06, mat('#5c4030'), 0.6, 0.62, -2.96, g, 0.02);
	rbox(4.7, 1.75, 0.08, mat('#c49a66'), 0.6, 0.72, -2.93, g, 0.03);
	const banner = labelTex(900, 120, (g2, W, H) => {
		g2.fillStyle = '#22304a';
		g2.fillRect(0, 0, W, H);
		g2.fillStyle = '#fff';
		g2.font = `700 58px ${SANS}`;
		g2.textAlign = 'center';
		g2.textBaseline = 'middle';
		g2.fillText('Everyone is welcome here', W / 2, H / 2 + 3);
	});
	basicPlane(3.6, 0.48, banner, g, 0.6, 2.95, -2.9);
	const list = entries.slice(0, 8),
		hues = [
			['#3d7f95', '#9fd0da'],
			['#a05a4c', '#e3a98f'],
			['#4f6b5c', '#b5d0b8'],
			['#6f5d8c', '#c9bde4']
		];
	list.forEach((e, i) => {
		const ig = itemGroup(g, e),
			col = i % 4,
			row = Math.floor(i / 4),
			x = 0.6 - 1.65 + col * 1.1,
			y = 2.02 - row * 0.85;
		basicPlane(
			0.78,
			0.6,
			textTex(320, 256, (g2, w, h) => {
				const gr = g2.createLinearGradient(0, 0, w, h);
				gr.addColorStop(0, hues[i % 4][0]);
				gr.addColorStop(1, hues[i % 4][1]);
				g2.fillStyle = gr;
				g2.fillRect(0, 0, w, h);
				g2.fillStyle = 'rgba(255,255,255,.95)';
				g2.font = `700 38px ${FONT}`;
				wrapText(g2, e.title, 22, 62, w - 44, 42);
				g2.font = `600 22px ${FONT}`;
				wrapText(g2, e.kind.split(' · ')[1] || e.kind, 22, 196, w - 44, 26);
			}),
			ig,
			x,
			y,
			-2.88
		).rotation.z = i % 2 ? 0.04 : -0.05;
		const pin = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mat('#b8323a'));
		pin.position.set(x, y + 0.26, -2.86);
		ig.add(pin);
	});
	rbox(1.8, 0.06, 0.7, mat('#e9e2d6'), -2.6, 0.72, -2.4, g, 0.02);
	[
		[-0.8, -0.28],
		[0.8, -0.28],
		[-0.8, 0.28],
		[0.8, 0.28]
	].forEach(([dx, dz]) => rbox(0.04, 0.72, 0.04, mat('#8a8f9f'), -2.6 + dx, 0, -2.4 + dz, g, 0.01));
	cyl(
		0.14,
		0.14,
		0.42,
		mat('#c9ccd2', { metalness: 0.5, roughness: 0.3 }),
		-3.0,
		0.78,
		-2.45,
		g,
		14
	);
	[-2.5, -2.3, -2.1].forEach((x) => cyl(0.045, 0.04, 0.1, mat('#f4ede2'), x, 0.78, -2.3, g, 10));
	for (let r = 0; r < 2; r++)
		for (let k2 = 0; k2 < 5; k2++) {
			const x = -0.9 + k2 * 0.75,
				z = 0.9 + r * 0.9,
				ch = mat(pick(['#3c6fb4', '#b8323a', '#e8b04d', '#4f6b5c']));
			rbox(0.42, 0.05, 0.4, ch, x, 0.42, z, g, 0.02);
			rbox(0.42, 0.45, 0.05, ch, x, 0.45, z + 0.19, g, 0.02);
			[
				[-0.18, -0.16],
				[0.18, -0.16],
				[-0.18, 0.16],
				[0.18, 0.16]
			].forEach(([dx, dz]) =>
				rbox(0.025, 0.42, 0.025, mat('#2f3346'), x + dx, 0, z + dz, g, 0.005)
			);
		}
	plant(g, 3.4, -2.4, 1.2);
	lampLight(g, 0.6, 2.6, -1.2, 1.0, 7);
	lampLight(g, -2.4, 2.4, 1.0, 0.7, 6);
};

export { communityRoom };
