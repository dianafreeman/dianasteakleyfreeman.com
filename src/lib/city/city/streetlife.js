import { THREE } from '../core/three.js';
import { V } from '../core/env.js';
import { scene } from '../core/renderer.js';
import { glowMat, mat, rbox } from '../core/materials.js';
import { addMover } from '../city/traffic.js';
import { person, streetLamp, streetSign } from '../city/street.js';

const signAt = (x, z, ns, ew) => {
	const g = streetSign({ ns, ew });
	g.position.set(x, 0.14, z);
	scene.add(g);
};
const STATE = ['State St', '0 E'],
	MICH = ['Michigan Av', '100 E'],
	RAND = ['Randolph St', '150 N'],
	CERMAK = ['Cermak Rd', '2200 S'];
signAt(-3.3, 2.95, STATE, RAND);
signAt(2.45, 2.95, MICH, RAND);
signAt(-3.3, 11.3, STATE, CERMAK);
signAt(2.45, 11.3, MICH, CERMAK);
signAt(-3.3, -1.6, STATE, ['Lake St', '200 N']);
signAt(5.15, 2.95, ['Lake Shore Dr', '500 E'], null);
{
	const pv = mat('#d8cfc4', { tex: 'paving' });
	rbox(3.3, 0.03, 3.2, pv, -6.35, 0.14, 5.7, scene, 0.02);
	rbox(1.1, 0.12, 1.1, mat('#cfc6ba', { tex: 'stone' }), -6.35, 0.17, 5.9, scene, 0.04);
	const fw = new THREE.Mesh(
		new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24),
		mat('#2e6c84', { roughness: 0.15, metalness: 0.2 })
	);
	fw.position.set(-6.35, 0.3, 5.9);
	scene.add(fw);
	[
		[-7.6, 4.6],
		[-5.1, 4.6],
		[-7.6, 7.0],
		[-5.1, 7.0]
	].forEach(([x, z]) => {
		rbox(0.5, 0.06, 0.16, mat('#6b4a34'), x, 0.3, z, scene, 0.02);
		[-0.2, 0.2].forEach((dx) =>
			rbox(0.04, 0.16, 0.14, mat('#2f3346'), x + dx, 0.17, z, scene, 0.01)
		);
	});
	[
		[-7.9, 5.7],
		[-4.8, 5.7]
	].forEach(([x, z]) => {
		const g = streetLamp({ bulb: glowMat('#ffd79a', 1.6) });
		g.position.set(x, 0.17, z);
		scene.add(g);
	});
}
const people = [];
{
	const stand = (x, z, y = 0.14) => {
		const g = person();
		g.position.set(x, y, z);
		scene.add(g);
		people.push(g);
		return g;
	};
	[
		[-6.6, 2.75],
		[-6.4, 2.95],
		[-5.9, 2.8],
		[-5.6, 3.0],
		[-7.1, 4.9],
		[-6.9, 5.1],
		[-5.5, 6.6],
		[-6.0, 4.45],
		[0.6, 2.4],
		[1.3, 2.55],
		[-2.6, -1.45, 1.7],
		[-1.8, -1.45, 1.7],
		[-2.2, -2.95, 1.7],
		[0.25, 11.5],
		[-9.6, 2.55],
		[4.3, -1.0],
		[4.6, 6.2]
	].forEach(([x, z, y]) => stand(x, z, y === undefined ? 0.14 : 1.76));
	const walk = (path, speed, phase) => {
		const g = stand(0, 0);
		addMover(g, path, speed, false, 0.14, phase);
	};
	walk([V(-3.2, 0, 11.2), V(2.2, 0, 11.2)], 0.22, 0.1);
	walk([V(2.2, 0, 11.18), V(-3.2, 0, 11.18)], 0.18, 0.6);
	walk([V(-11.1, 0, 2.78), V(-4.8, 0, 2.78)], 0.2, 0.3);
	walk([V(-3.2, 0, 2.8), V(2.2, 0, 2.8)], 0.24, 0.8);
	walk([V(-4.72, 0, -1.4), V(-4.72, 0, 2.7)], 0.2, 0.5);
	walk([V(-11.1, 0, 11.2), V(-4.8, 0, 11.2)], 0.2, 0.2);
}

export { people };
