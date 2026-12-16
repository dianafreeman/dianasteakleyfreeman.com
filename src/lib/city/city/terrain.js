import { THREE } from '../core/three.js';
import { C, rnd } from '../core/env.js';
import { renderer, scene } from '../core/renderer.js';
import { cyl, glowMat, mat, rbox, rgeo } from '../core/materials.js';

const base = new THREE.Group();
scene.add(base);
// Land runs x -21.9..7.3 and z -12.7..12.7 (landscape); the lake fills x 7.3..12.7.
const LAND = { x0: -21.9, x1: 7.3, z0: -12.7, z1: 12.7 },
	LZ0 = LAND.z0 + 0.1,
	LZ1 = LAND.z1 - 0.1,
	LMID = (LZ0 + LZ1) / 2,
	LLEN = LZ1 - LZ0;
rbox(
	LAND.x1 - LAND.x0,
	1.2,
	LAND.z1 - LAND.z0,
	mat('#4e5266'),
	(LAND.x0 + LAND.x1) / 2,
	-1.2,
	(LAND.z0 + LAND.z1) / 2,
	base,
	0.35
);
rbox(
	12.7 - LAND.x0 + 0.6,
	0.5,
	LAND.z1 - LAND.z0 + 0.6,
	mat('#3f4255'),
	(12.7 + LAND.x0) / 2,
	-1.55,
	(LAND.z0 + LAND.z1) / 2,
	base,
	0.3
);
const envTex = (() => {
	const pm = new THREE.PMREMGenerator(renderer),
		es = new THREE.Scene();
	es.add(
		new THREE.Mesh(
			new THREE.SphereGeometry(50, 32, 16),
			new THREE.MeshBasicMaterial({ map: scene.background, side: THREE.BackSide })
		)
	);
	[
		[-25, 6, -30, '#ffcf87', 3],
		[12, 5, -36, '#ffd9b0', 2.5],
		[34, 3, -8, '#b9c6ff', 3],
		[-34, 4, 10, '#ffcf87', 2]
	].forEach(([x, y, z, c, r]) => {
		const b = new THREE.Mesh(
			new THREE.SphereGeometry(r, 12, 8),
			new THREE.MeshBasicMaterial({ color: C(c) })
		);
		b.position.set(x, y, z);
		es.add(b);
	});
	return pm.fromScene(es, 0.02).texture;
})();
const waterNormal = () => {
	const S = 256,
		c = document.createElement('canvas');
	c.width = c.height = S;
	const g = c.getContext('2d'),
		img = g.createImageData(S, S);
	const W = [
		[3, 1, 0.6, 0.3],
		[1, 4, 0.5, 1.1],
		[5, -2, 0.35, 2.0],
		[-2, 6, 0.25, 0.7],
		[7, 3, 0.18, 2.6],
		[9, -5, 0.12, 1.4],
		[13, 7, 0.07, 0.4]
	];
	for (let y = 0; y < S; y++)
		for (let x = 0; x < S; x++) {
			let dx = 0,
				dy = 0;
			for (const [kx, ky, a, ph] of W) {
				const t = (2 * Math.PI * (kx * x + ky * y)) / S + ph,
					cc = Math.cos(t) * a * 0.9;
				dx += cc * kx * 0.18;
				dy += cc * ky * 0.18;
			}
			const l = Math.hypot(dx, dy, 1),
				i = (y * S + x) * 4;
			img.data[i] = ((-dx / l) * 0.5 + 0.5) * 255;
			img.data[i + 1] = ((-dy / l) * 0.5 + 0.5) * 255;
			img.data[i + 2] = ((1 / l) * 0.5 + 0.5) * 255;
			img.data[i + 3] = 255;
		}
	g.putImageData(img, 0, 0);
	const t = new THREE.CanvasTexture(c);
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	return t;
};
const waterMat = (nt) =>
	new THREE.MeshStandardMaterial({
		color: C('#2e6c84'),
		roughness: 0.14,
		metalness: 0.25,
		normalMap: nt,
		normalScale: new THREE.Vector2(0.45, 0.45),
		envMap: envTex,
		envMapIntensity: 1.0,
		transparent: true,
		opacity: 0.93
	});
const lakeN = waterNormal();
lakeN.repeat.set(2.2, 10);
const riverN = waterNormal();
riverN.repeat.set(8, 0.5);
const resin = new THREE.Mesh(
	rgeo(5.4, 1.15, LLEN + 0.2, 0.3),
	new THREE.MeshStandardMaterial({
		color: C('#245d72'),
		roughness: 0.1,
		metalness: 0.1,
		transparent: true,
		opacity: 0.62,
		envMap: envTex,
		envMapIntensity: 0.6
	})
);
resin.position.set(10.0, -1.2 + 0.575, LMID);
base.add(resin);
rbox(5.2, 0.05, LLEN, mat('#6e7a6c'), 10.0, -1.15, LMID, base, 0.05);
for (let i = 0; i < 26; i++) {
	const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 + rnd() * 0.2, 0), mat('#8a8a86'));
	r.position.set(7.8 + rnd() * 4.5, -1.08, -12 + rnd() * 24);
	r.rotation.set(rnd() * 3, rnd() * 3, 0);
	base.add(r);
}
const lakeGeo = new THREE.PlaneGeometry(5.3, LLEN, 30, 180);
lakeGeo.rotateX(-Math.PI / 2);
const lakeBase = lakeGeo.attributes.position.array.slice();
const lake = new THREE.Mesh(lakeGeo, waterMat(lakeN));
lake.position.set(10.0, 0.0, LMID);
lake.receiveShadow = true;
base.add(lake);
const river = new THREE.Mesh(
	new THREE.PlaneGeometry(20.55, 1.1).rotateX(-Math.PI / 2),
	waterMat(riverN)
);
river.position.set(-2.775, 0.03, -4.0);
base.add(river);
[-4.6, -3.4].forEach((z) => rbox(20.05, 0.1, 0.08, mat('#cfc8d2'), -3.025, 0, z, base, 0.02));
// The South Branch runs the length of the board at x -13.6 and sets the West Loop apart.
const BRANCH_X = -13.6,
	BRANCH_STREETS = [-2.2, 3.5, 11.85];
const branch = new THREE.Mesh(
	new THREE.PlaneGeometry(1.1, LLEN).rotateX(-Math.PI / 2),
	waterMat(riverN)
);
branch.position.set(BRANCH_X, 0.03, LMID);
base.add(branch);
rbox(0.08, 0.1, LLEN, mat('#cfc8d2'), BRANCH_X - 0.55, 0, LMID, base, 0.02);
[
	[LZ0, -4.6],
	[-3.4, LZ1]
].forEach(([a, b]) =>
	rbox(0.08, 0.1, b - a, mat('#cfc8d2'), BRANCH_X + 0.55, 0, (a + b) / 2, base, 0.02)
);
// Bridges over both branches are built in city/bridges.js.
{
	const stone = mat('#ddd5c6');
	for (let z = -12.4; z < -2.6; z += 0.62) {
		if (z + 0.3 > -4.85 && z + 0.3 < -3.15) continue;
		rbox(0.45, 0.14, 0.58, stone, 6.95, -0.02, z + 0.3, base, 0.03);
		rbox(0.4, 0.07, 0.58, stone, 7.38, -0.06, z + 0.3, base, 0.03);
	}
	rbox(0.85, 0.1, LZ1 + 2.5, mat('#e3d2b2'), 7.05, -0.03, (LZ1 - 2.5) / 2, base, 0.05);
}
const foam = new THREE.Mesh(
	new THREE.BoxGeometry(0.12, 0.01, LLEN),
	new THREE.MeshBasicMaterial({ color: C('#e9f4f6'), transparent: true, opacity: 0.55 })
);
foam.position.set(7.62, 0.035, LMID);
base.add(foam);
{
	const pier = mat('#d6cfc2');
	rbox(4.4, 0.16, 0.7, pier, 9.7, 0.02, 6.2, base, 0.05);
	for (let x = 7.8; x < 11.9; x += 0.7)
		[-0.3, 0.3].forEach((dz) =>
			rbox(0.08, 0.5, 0.08, mat('#4b4f5e'), x, -0.48, 6.2 + dz, base, 0.02)
		);
	rbox(0.9, 0.5, 0.5, mat('#e9e2d6'), 11.3, 0.18, 6.2, base, 0.05);
	for (let x = 8.1; x < 11; x += 0.9) {
		cyl(0.015, 0.015, 0.35, mat('#2f3346'), x, 0.18, 6.5, base, 5);
		const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), glowMat('#ffd79a', 1.6));
		b.position.set(x, 0.55, 6.5);
		base.add(b);
	}
}

const pads = [];
const pad = (x0, x1, z0, z1, kind = 'walk') => {
	const m = ['park', 'campus', 'yard'].includes(kind) ? mat('#8fae8a') : mat('#cfc8d2');
	rbox(x1 - x0, 0.14, z1 - z0, m, (x0 + x1) / 2, 0, (z0 + z1) / 2, base, 0.08);
	if (kind.startsWith('walk'))
		rbox(
			x1 - x0 - 0.5,
			0.02,
			z1 - z0 - 0.5,
			mat('#9fb594'),
			(x0 + x1) / 2,
			0.14,
			(z0 + z1) / 2,
			base,
			0.05
		);
	pads.push({ x0, x1, z0, z1, kind });
};
const XS = [
	[-11.3, -4.6],
	[-3.4, 2.4],
	[3.6, 5.2]
];
XS.forEach(([a, b], i) => {
	pad(a, b, -1.6, 2.9, i === 2 ? 'park' : 'walk');
	pad(a, b, 4.1, 11.3, i === 2 ? 'park' : i === 1 ? 'campus' : 'walk');
	pad(a, b, -12.4, -4.7, i === 2 ? 'park' : 'walk');
});
// Across the South Branch: the West Loop (Systems) to the north, three two-flats on a lawn to the south.
const WX = [-20.5, -15.35];
pad(...WX, -12.4, -2.8, 'loft');
pad(...WX, -1.6, 2.9, 'loft');
pad(...WX, 4.1, 11.3, 'yard');
rbox(17.4, 0.12, 0.6, mat('#cfc8d2'), -3.4, 0, -3.1, base, 0.05);
{
	const stripe = mat('#e8e4ee');
	const dashes = new THREE.Group();
	base.add(dashes);
	for (let z = -11.5; z < 12; z += 0.9) {
		[-4.0, 3.0, 5.8, -14.75].forEach((x) => {
			if (x === -4 || x === -14.75 || Math.abs(z + 4) > 0.9)
				rbox(0.06, 0.01, 0.4, stripe, x, 0, z, dashes, 0.005);
		});
	}
	for (let x = -21.2; x < 5.2; x += 0.9) {
		if (Math.abs(x - BRANCH_X) < 0.9) continue;
		[-2.2, 3.5, 11.85].forEach((z) => rbox(0.4, 0.01, 0.06, stripe, x, 0, z, dashes, 0.005));
	}
}

export {
	LAND,
	BRANCH_X,
	BRANCH_STREETS,
	base,
	envTex,
	waterNormal,
	waterMat,
	lakeN,
	riverN,
	resin,
	lakeGeo,
	lakeBase,
	lake,
	river,
	foam,
	pads,
	pad,
	XS
};
