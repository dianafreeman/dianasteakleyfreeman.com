import { THREE } from '../core/three.js';
import { cyl, glowMat, mat, rbox } from '../core/materials.js';
import { basicPlane, cardTex, photoTex } from '../rooms/textures.js';
import { FIXED } from '../content/entries.js';
import { itemGroup, lampLight, plant, shell, windowOnLeft } from '../rooms/kit.js';

const homeRoom = (g, entries) => {
	shell(g, '#b48a64', 'planks', '#e9ddd0', 'plaster');
	windowOnLeft(g, 1.2);
	rbox(3.4, 0.03, 2.4, mat('#a05a4c'), -0.6, 0, 1.0, g, 0.02);
	rbox(3.0, 0.03, 2.0, mat('#c98a6c'), -0.6, 0.01, 1.0, g, 0.02);
	const sofa = mat('#5d7a8c');
	rbox(0.95, 0.42, 2.3, sofa, -3.35, 0, -0.6, g, 0.12);
	rbox(0.3, 0.85, 2.3, sofa, -3.72, 0, -0.6, g, 0.1);
	[-1.85, 0.65].forEach((z) => rbox(0.95, 0.6, 0.25, sofa, -3.35, 0, z, g, 0.1));
	rbox(1.1, 0.06, 0.7, mat('#8a6448'), -1.9, 0.42, -0.6, g, 0.03);
	[
		[-0.45, -0.25],
		[0.45, -0.25],
		[-0.45, 0.25],
		[0.45, 0.25]
	].forEach(([dx, dz]) => rbox(0.05, 0.42, 0.05, mat('#5c4030'), -1.9 + dx, 0, -0.6 + dz, g, 0.01));
	cyl(0.02, 0.02, 1.5, mat('#2f3346'), -3.5, 0, -2.5, g, 6);
	const shade = new THREE.Mesh(
		new THREE.CylinderGeometry(0.18, 0.28, 0.3, 18, 1, true),
		glowMat('#ffe2b0', 0.9)
	);
	shade.material.side = THREE.DoubleSide;
	shade.position.set(-3.5, 1.6, -2.5);
	g.add(shade);
	lampLight(g, -3.4, 1.4, -2.3, 1.1, 6);
	plant(g, 3.5, -2.5, 1.3);
	const desk = mat('#8a6448', { tex: 'planks' });
	rbox(2.2, 0.07, 0.9, desk, 2.2, 0.82, -2.45, g, 0.03);
	[
		[-1, -0.35],
		[1, -0.35],
		[-1, 0.35],
		[1, 0.35]
	].forEach(([dx, dz]) => rbox(0.06, 0.82, 0.06, mat('#5c4030'), 2.2 + dx, 0, -2.45 + dz, g, 0.01));
	rbox(0.5, 0.45, 0.5, mat('#c9583e'), 2.0, 0, -1.65, g, 0.08);
	rbox(0.5, 0.5, 0.08, mat('#c9583e'), 2.0, 0.45, -1.42, g, 0.04);
	const [bio, resume, contact] = FIXED.home;
	{
		const ig = itemGroup(g, bio);
		rbox(1.2, 1.5, 0.08, mat('#3b2f2a'), -3.92, 1.0, -1.9, ig, 0.03).rotation.y = Math.PI / 2;
		basicPlane(
			1.0,
			1.3,
			photoTex('Hi.', 'About me', ['#c9583e', '#e3a98f']),
			ig,
			-3.87,
			1.75,
			-1.9,
			Math.PI / 2
		);
	}
	{
		const ig = itemGroup(g, resume);
		const pmesh = basicPlane(0.42, 0.56, cardTex('Résumé'), ig, 1.75, 0.865, -2.4, 0, -Math.PI / 2);
		pmesh.rotation.z = 0.12;
		rbox(0.6, 0.03, 0.42, mat('#2f3346'), 2.55, 0.86, -2.55, ig, 0.02);
	}
	{
		const ig = itemGroup(g, contact);
		rbox(0.36, 0.04, 0.26, mat('#f4ede2'), 2.85, 0.86, -2.2, ig, 0.01);
		const flap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.12, 3), mat('#e2d6c4'));
		flap.rotation.set(Math.PI / 2, 0, Math.PI);
		flap.position.set(2.85, 0.91, -2.15);
		ig.add(flap);
		rbox(0.08, 0.02, 0.08, mat('#c9583e'), 2.85, 0.9, -2.25, ig, 0.01);
	}
	const ch = entries.slice(-Math.min(entries.length, 5)),
		n = ch.length,
		span = 6.4,
		hues = [
			['#3d7f95', '#9fd0da'],
			['#5d7a8c', '#c9d6e4'],
			['#a05a4c', '#e3a98f'],
			['#6f5d8c', '#c9bde4'],
			['#4f6b5c', '#b5d0b8']
		];
	ch.forEach((e, i) => {
		const ig = itemGroup(g, e),
			x = n === 1 ? 0 : -span / 2 + 0.55 + (i * (span - 1.1)) / (n - 1),
			[year, org] = e.title.split(' · ');
		rbox(0.98, 0.78, 0.07, mat('#3b2f2a'), x, 1.6, -2.93, ig, 0.03);
		basicPlane(0.84, 0.64, photoTex(year.slice(0, 4), org, hues[i % 5]), ig, x, 1.99, -2.885);
		rbox(0.4, 0.08, 0.03, mat('#f4ede2'), x, 1.42, -2.94, ig, 0.01);
	});
};

export { homeRoom };
