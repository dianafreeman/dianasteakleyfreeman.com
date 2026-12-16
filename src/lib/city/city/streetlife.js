import { THREE } from '../core/three.js';
import { $, V, pick } from '../core/env.js';
import { scene } from '../core/renderer.js';
import { cyl, glowMat, mat, rbox } from '../core/materials.js';
import { lake } from '../city/terrain.js';
import { SANS, labelTex, plaque } from '../core/labels.js';
import { addMover } from '../city/traffic.js';

{
	const streetTex = (name, num) =>
		labelTex(512, 110, (g2, W, H) => {
			g2.fillStyle = '#1b6b47';
			g2.fillRect(0, 0, W, H);
			g2.strokeStyle = '#ffffff';
			g2.lineWidth = 6;
			g2.strokeRect(9, 9, W - 18, H - 18);
			g2.fillStyle = '#fff';
			g2.textBaseline = 'middle';
			g2.font = `600 26px ${SANS}`;
			g2.textAlign = 'left';
			g2.fillText(num, 28, H / 2 + 2);
			g2.font = `700 58px ${SANS}`;
			g2.textAlign = 'center';
			g2.fillText(name, W / 2 + 40, H / 2 + 3);
		});
	const ST = {
		state: streetTex('State St', '0 E'),
		mich: streetTex('Michigan Av', '100 E'),
		lake: streetTex('Lake St', '200 N'),
		rand: streetTex('Randolph St', '150 N'),
		cermak: streetTex('Cermak Rd', '2200 S'),
		lsd: streetTex('Lake Shore Dr', '500 E')
	};
	const pole = mat('#4a4f5c');
	const streetSign = (x, z, ns, ew) => {
		cyl(0.02, 0.025, 1.25, pole, x, 0.14, z, scene, 6);
		[
			[ns, 1.32, Math.PI / 2],
			[ew, 1.18, 0]
		].forEach(([tex, y, ry]) => {
			if (!tex) return;
			[1, -1].forEach((sd) =>
				plaque(
					scene,
					tex,
					0.62,
					0.133,
					x + (ry ? sd * 0.012 : 0),
					y,
					z + (ry ? 0 : sd * 0.012),
					0.95,
					ry ? (sd > 0 ? Math.PI / 2 : -Math.PI / 2) : sd > 0 ? 0 : Math.PI
				)
			);
			const b = rbox(
				ry ? 0.02 : 0.64,
				0.14,
				ry ? 0.64 : 0.02,
				mat('#1b6b47'),
				x,
				y - 0.07,
				z,
				scene,
				0.005
			);
		});
	};
	streetSign(-3.3, 2.95, ST.state, ST.rand);
	streetSign(2.45, 2.95, ST.mich, ST.rand);
	streetSign(-3.3, 11.3, ST.state, ST.cermak);
	streetSign(2.45, 11.3, ST.mich, ST.cermak);
	streetSign(-3.3, -1.6, ST.state, ST.lake);
	streetSign(5.15, 2.95, ST.lsd, null);
}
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
		cyl(0.025, 0.035, 0.9, mat('#2f3346'), x, 0.17, z, scene, 6);
		const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glowMat('#ffd79a', 1.6));
		b.position.set(x, 1.13, z);
		scene.add(b);
	});
}
const people = [];
{
	const coats = [
		'#3c4a6b',
		'#7a3b32',
		'#c98a3c',
		'#4f6b5c',
		'#2f3346',
		'#8c5d8a',
		'#b0463c',
		'#d6cbb6',
		'#3d7f95'
	];
	const person = (x, z, y = 0.14) => {
		const g = new THREE.Group();
		g.position.set(x, y, z);
		const m = mat(pick(coats));
		cyl(0.04, 0.055, 0.19, m, 0, 0, 0, g, 8);
		const hd = new THREE.Mesh(
			new THREE.SphereGeometry(0.045, 10, 8),
			mat(pick(['#e8c4a0', '#c69072', '#8d5a3c', '#5c3a26', '#f0d2b4']))
		);
		hd.position.y = 0.24;
		hd.castShadow = true;
		g.add(hd);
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
	].forEach(([x, z, y]) => person(x, z, y === undefined ? 0.14 : 1.76));
	const walk = (path, speed, phase) => {
		const g = person(0, 0);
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
