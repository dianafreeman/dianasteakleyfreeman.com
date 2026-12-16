import { THREE } from '../core/three.js';
import { C } from '../core/env.js';
import { scene } from '../core/renderer.js';
import { cyl, mat, rbox } from '../core/materials.js';
import { lampMat } from '../city/scenery.js';
import { DISTRICTS } from '../content/places.js';

// Lamp posts carry a banner in their district's color, the way Chicago marks its neighborhoods.
const BANNERS = {
	systems: [
		[-15.5, -2.95],
		[-15.5, -1.45],
		[-15.5, 3.05],
		[-20.35, -1.45],
		[-20.35, 3.05]
	],
	society: [
		[-11.15, -1.45],
		[-4.75, 3.05],
		[-3.25, 3.05],
		[2.25, 3.05],
		[-3.25, -1.45],
		[5.05, -1.45]
	],
	science: [
		[-3.25, 11.15],
		[2.25, 11.15]
	],
	neighborhood: [
		[-4.75, 11.15],
		[-11.15, 11.15],
		[-11.15, 4.25],
		[-15.5, 11.15]
	]
};

const pole = mat('#2f3346');
const banner = (x, z, color) => {
	const g = new THREE.Group();
	g.position.set(x, 0.14, z);
	scene.add(g);
	cyl(0.025, 0.035, 1.1, pole, 0, 0, 0, g, 6);
	const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), lampMat);
	bulb.position.y = 1.2;
	g.add(bulb);
	rbox(0.2, 0.02, 0.02, pole, 0.09, 0.98, 0, g, 0.005);
	const cloth = new THREE.MeshStandardMaterial({
		color: C(color),
		roughness: 0.85,
		side: THREE.DoubleSide
	});
	const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.34), cloth);
	flag.position.set(0.11, 0.8, 0);
	g.add(flag);
	const band = new THREE.Mesh(
		new THREE.PlaneGeometry(0.15, 0.04),
		new THREE.MeshStandardMaterial({ color: C('#f4ede2'), roughness: 0.85, side: THREE.DoubleSide })
	);
	band.position.set(0.11, 0.9, 0.002);
	g.add(band);
	return g;
};

const banners = DISTRICTS.flatMap((d) =>
	(BANNERS[d.id] || []).map(([x, z]) => banner(x, z, d.color))
);

export { BANNERS, banners };
