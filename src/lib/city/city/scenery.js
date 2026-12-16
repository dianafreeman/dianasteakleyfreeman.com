import { THREE } from '../core/three.js';
import { C, V, pick, rnd } from '../core/env.js';
import { scene } from '../core/renderer.js';
import {
	PAL,
	addWindows,
	ctx,
	cyl,
	glowMat,
	mat,
	rbox,
	sceneryMats,
	texFor,
	winDark,
	winLit
} from '../core/materials.js';
import { pads } from '../city/terrain.js';
import { occupied } from '../city/lots.js';

const roofMat = () => mat('#4c4852', { roughness: 0.95 });
const twoflat = (g, x, z, w, d, h, color, scenery, front = true, o = {}) => {
	const m = scenery ? mat(color) : mat(color, { tex: texFor(color) });
	const trim = scenery ? mat(PAL.trim) : mat(PAL.trim, { tex: 'stone' }),
		lime = scenery ? mat('#d9d2c4') : mat('#d9d2c4', { tex: 'stone' });
	rbox(w, h, d, m, x, 0.14, z, g, 0.06, scenery);
	rbox(w + 0.05, 0.42, d + 0.05, lime, x, 0.14, z, g, 0.04, scenery);
	rbox(w + 0.16, 0.18, d + 0.16, trim, x, 0.14 + h - 0.08, z, g, 0.05, scenery);
	rbox(w - 0.06, 0.03, d - 0.06, roofMat(), x, 0.14 + h + 0.09, z, g, 0.01);
	if (front) {
		const bx = x + w * 0.2;
		rbox(0.52, h - 0.8, 0.22, m, bx, 0.56, z + d / 2 + 0.1, g, 0.03, scenery);
		rbox(0.58, 0.06, 0.28, trim, bx, 0.14 + h - 0.3, z + d / 2 + 0.1, g, 0.02, scenery);
		[0.95, 1.75].forEach((wy) =>
			(rnd() < (o.litP ?? 0.6) ? winLit : winDark).push({
				p: V(bx, wy, z + d / 2 + 0.225),
				ry: 0,
				sx: 0.3,
				sy: 0.42,
				detail: ctx.ownMats
			})
		);
		const sx0 = x - w * 0.25;
		[
			[0.66, 0.33],
			[0.46, 0.23],
			[0.26, 0.13]
		].forEach(([dd, off], i) =>
			rbox(0.46, 0.16 + i * 0.15, dd, lime, sx0, 0.14, z + d / 2 + off, g, 0.02, scenery)
		);
	}
	addWindows(x, z, w, d, 0.14, h, {
		skipFront: true,
		skipAt: -w * 0.25,
		skipH: 1.7,
		litP: o.litP,
		top: 0.35
	});
};
const waterTower = (g, x, y, z) => {
	[
		[-0.22, -0.22],
		[0.22, -0.22],
		[0.22, 0.22],
		[-0.22, 0.22]
	].forEach(([dx, dz]) => cyl(0.025, 0.025, 0.45, mat('#4b3d36'), x + dx, y, z + dz, g, 6));
	cyl(0.34, 0.34, 0.6, mat('#9a7556'), x, y + 0.45, z, g, 18);
	const cone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.34, 18), mat('#6f5444'));
	cone.position.set(x, y + 1.22, z);
	cone.castShadow = true;
	g.add(cone);
};
const gable = (g, x, y, z, w, d, rh, m) => {
	const s = new THREE.Shape();
	s.moveTo(-d / 2 - 0.08, 0);
	s.lineTo(d / 2 + 0.08, 0);
	s.lineTo(0, rh);
	s.closePath();
	const geo = new THREE.ExtrudeGeometry(s, {
		depth: w + 0.16,
		bevelEnabled: true,
		bevelSize: 0.03,
		bevelThickness: 0.03,
		bevelSegments: 2
	});
	geo.translate(0, 0, -(w + 0.16) / 2);
	const mesh = new THREE.Mesh(geo, m);
	mesh.rotation.y = Math.PI / 2;
	mesh.position.set(x, y, z);
	mesh.castShadow = mesh.receiveShadow = true;
	g.add(mesh);
	return mesh;
};

const scenery = new THREE.Group();
scene.add(scenery);
const fronts = [
	'#a9604f',
	'#b8705c',
	'#9c5a4a',
	'#c49a78',
	'#cdbfa8',
	'#b3a99a',
	'#a87a62',
	'#c4846c'
];
const office = (x, z, w, d, h, color) => {
	rbox(w, h, d, mat(color), x, 0.14, z, scenery, 0.08, true);
	rbox(w + 0.1, 0.14, d + 0.1, mat(PAL.trim), x, 0.14 + h - 0.06, z, scenery, 0.04, true);
	rbox(w - 0.04, 0.03, d - 0.04, roofMat(), x, 0.14 + h + 0.08, z, scenery, 0.01);
	rbox(w * 0.45, 0.32, d * 0.4, mat('#6c7080'), x, 0.14 + h, z, scenery, 0.04, true);
	addWindows(x, z, w, d, 0.14, h, { sx: 0.15, sy: 0.26, gx: 0.3, gy: 0.42, litP: 0.42 });
};
const officeCols = ['#c9c1b6', '#d9d2c4', '#b9b4ad', '#c4a88a', '#9aa3b0', '#e3d8c6'];
pads
	.filter((p) => p.kind.startsWith('walk') && p.z0 > -3)
	.forEach((p) => {
		if (p.z0 < 3) {
			for (let x = p.x0 + 0.25; x < p.x1 - 1.0; ) {
				const w = 1.3 + rnd() * 0.6,
					d = 2.9 + rnd() * 0.3,
					h = 3.3 + rnd() * 2.2;
				if (x + w > p.x1 - 0.2) break;
				if (!occupied(x, x + w, 0.9 - d / 2, 0.9 + d / 2))
					office(x + w / 2, 0.9, w, d, h, pick(officeCols));
				x += w + 0.12;
			}
			return;
		}
		[
			['front', p.z1 - 1.3],
			['back', p.z0 + 1.25]
		]
			.filter(([row]) => row === 'front' || p.kind === 'walk')
			.forEach(([row, cz]) => {
				for (let x = p.x0 + 0.3; x < p.x1 - 1.0; ) {
					const w = 1.2 + rnd() * 0.35,
						d = 1.9 + rnd() * 0.3,
						h = 2.3 + rnd() * 0.35;
					if (x + w > p.x1 - 0.25) break;
					if (!occupied(x, x + w, cz - d / 2, cz + d / 2))
						twoflat(scenery, x + w / 2, cz, w, d, h, pick(fronts), true, row === 'front');
					x += w + 0.1;
				}
			});
	});

// West Loop: brick lofts with big factory windows, some with water towers, plus a rail yard.
const loftCols = ['#a9604f', '#9c5a4a', '#b3675a', '#8f5a4c', '#a87a62', '#7f5a50'];
const loft = (x, z, w, d, h, color) => {
	rbox(w, h, d, mat(color), x, 0.14, z, scenery, 0.06, true);
	rbox(w + 0.1, 0.16, d + 0.1, mat('#7a4a40'), x, 0.14 + h - 0.08, z, scenery, 0.03, true);
	rbox(w - 0.06, 0.03, d - 0.06, roofMat(), x, 0.14 + h + 0.08, z, scenery, 0.01);
	addWindows(x, z, w, d, 0.14, h, { sx: 0.26, sy: 0.32, gx: 0.5, gy: 0.62, litP: 0.5, top: 0.4 });
	if (rnd() < 0.45) waterTower(scenery, x + (rnd() - 0.5) * w * 0.4, 0.14 + h + 0.08, z - d * 0.15);
};
const loftRow = (p, cz, dMin, dSpan) => {
	for (let x = p.x0 + 0.2; x < p.x1 - 1.2; ) {
		const w = 1.5 + rnd() * 0.8,
			d = dMin + rnd() * dSpan,
			h = 2.4 + rnd() * 1.4;
		if (x + w > p.x1 - 0.15) break;
		if (!occupied(x, x + w, cz - d / 2, cz + d / 2)) loft(x + w / 2, cz, w, d, h, pick(loftCols));
		x += w + 0.12;
	}
};
const railYard = (x0, x1, z0, z1) => {
	const len = x1 - x0,
		cx = (x0 + x1) / 2;
	rbox(len, 0.03, z1 - z0, mat('#8a817a'), cx, 0.14, (z0 + z1) / 2, scenery, 0.02, true);
	const tracks = [];
	for (let z = z0 + 0.6; z < z1 - 0.4; z += 1.0) tracks.push(z);
	tracks.forEach((z) =>
		[-0.16, 0.16].forEach((dz) =>
			rbox(len - 0.2, 0.04, 0.04, mat('#141518'), cx, 0.17, z + dz, scenery, 0.01)
		)
	);
	const cars = ['#7a3b32', '#4f6b5c', '#3c4a6b', '#8c6a3c'];
	tracks.forEach((z) => {
		for (let x = x0 + 0.4; x < x1 - 1.2; x += 1.25)
			if (rnd() < 0.55)
				rbox(1.05, 0.42, 0.42, mat(pick(cars)), x + 0.52, 0.2, z, scenery, 0.04, true);
	});
};
pads
	.filter((p) => p.kind === 'loft')
	.forEach((p) => {
		const depth = p.z1 - p.z0;
		if (p.z0 < -10) {
			railYard(p.x0, p.x1, p.z0 + 0.2, p.z1 - 3.6);
			loftRow(p, p.z1 - 1.6, 2.4, 0.5);
		} else if (depth < 5) loftRow(p, (p.z0 + p.z1) / 2, 3.2, 0.5);
		else {
			loftRow(p, p.z1 - 1.6, 2.6, 0.4);
			loftRow(p, p.z0 + 1.6, 2.6, 0.4);
		}
	});

const tower = (x, z, w, d, h, color, o = {}) => {
	rbox(w, h, d, mat(color), x, 0.14, z, scenery, 0.1, true);
	rbox(w * 0.7, 0.5, d * 0.7, mat(PAL.trim), x, 0.14 + h, z, scenery, 0.08, true);
	addWindows(x, z, w, d, 0.14, h, { sx: 0.14, sy: 0.22, gx: 0.3, gy: 0.42, litP: o.litP ?? 0.5 });
};
const sx = -8.0,
	sz = -8.6,
	s = 0.82;
[
	[5.0, 8.8, 6.4],
	[6.8, 10.6, 8.0],
	[3.8, 7.4, 5.2]
].forEach((row, i) =>
	row.forEach((h, j) => {
		const x = sx + (j - 1) * s,
			z = sz + (i - 1) * s;
		rbox(s + 0.02, h, s + 0.02, mat('#3e414e'), x, 0.14, z, scenery, 0.04, true);
		addWindows(x, z, s, s, 0.14, h, { sx: 0.1, sy: 0.24, gx: 0.2, gy: 0.36, litP: 0.42, top: 0.1 });
	})
);
[
	[sx, sz - 0.15],
	[sx + 0.5, sz]
].forEach(([x, z], i) => {
	cyl(0.05, 0.06, 2.2 - i * 0.5, mat('#e9e6ef'), x, 0.14 + 10.6, z, scenery, 8);
	const tip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), glowMat('#ff5a4a', 2));
	tip.position.set(x, 0.14 + 10.6 + 2.25 - i * 0.5, z);
	scenery.add(tip);
});
{
	const hx = 0.6,
		hz = -9.6,
		H = 9.6;
	const geo = new THREE.CylinderGeometry(0.95 * Math.SQRT2, 1.55 * Math.SQRT2, H, 4, 1);
	geo.rotateY(Math.PI / 4);
	const hm = new THREE.Mesh(geo, mat('#2f3240'));
	hm.position.set(hx, 0.14 + H / 2, hz);
	hm.castShadow = hm.receiveShadow = true;
	scenery.add(hm);
	sceneryMats.add(hm.material);
	const pts = [],
		sections = 5;
	const corner = (yf, sxn, szn) => {
		const half = 1.55 + (0.95 - 1.55) * yf;
		return V(hx + sxn * half, 0.14 + yf * H, hz + szn * half);
	};
	const faces = [
		[
			[-1, 1],
			[1, 1]
		],
		[
			[1, 1],
			[1, -1]
		],
		[
			[1, -1],
			[-1, -1]
		],
		[
			[-1, -1],
			[-1, 1]
		]
	];
	faces.forEach(([a, b]) => {
		for (let k = 0; k < sections; k++) {
			const y0 = k / sections,
				y1 = (k + 1) / sections,
				out = 1.012;
			const A0 = corner(y0, a[0] * out, a[1] * out),
				B0 = corner(y0, b[0] * out, b[1] * out),
				A1 = corner(y1, a[0] * out, a[1] * out),
				B1 = corner(y1, b[0] * out, b[1] * out);
			pts.push(A0, B1, B0, A1, A0, B0);
		}
	});
	const lines = new THREE.LineSegments(
		new THREE.BufferGeometry().setFromPoints(pts),
		new THREE.LineBasicMaterial({ color: C('#8d93ab') })
	);
	scenery.add(lines);
	for (let y = 0.5; y < H - 0.4; y += 0.38) {
		const half = 1.55 + (0.95 - 1.55) * (y / H) + 0.02;
		[
			[0, half, 0],
			[0, -half, Math.PI],
			[half, 0, Math.PI / 2],
			[-half, 0, -Math.PI / 2]
		].forEach(([dx, dz, ry]) => {
			for (let a = -half + 0.25; a < half - 0.15; a += 0.28) {
				const p =
					ry === 0 || ry === Math.PI ? V(hx + a, 0.14 + y, hz + dz) : V(hx + dx, 0.14 + y, hz + a);
				(rnd() < 0.4 ? winLit : winDark).push({ p, ry, sx: 0.1, sy: 0.2 });
			}
		});
	}
	[[-0.35], [0.35]].forEach(([dx]) => {
		cyl(0.05, 0.07, 2.6, mat('#e9e6ef'), hx + dx, 0.14 + H, hz, scenery, 8);
		const tip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), glowMat('#ff5a4a', 2));
		tip.position.set(hx + dx, 0.14 + H + 2.65, hz);
		scenery.add(tip);
	});
}
[
	[-10.4, -11.2, 1.4, 1.4, 5.2, PAL.blue],
	[-10.6, -6.2, 1.3, 1.6, 3.6, PAL.lav],
	[-5.8, -11.2, 1.3, 1.3, 6.6, '#d9d2c4'],
	[-5.6, -6.0, 1.2, 1.2, 4.4, PAL.rose],
	[-2.4, -6.2, 1.4, 1.2, 5.8, PAL.sage],
	[-2.5, -11.3, 1.2, 1.2, 4.2, PAL.butter]
].forEach(([x, z, w, d, h, c]) => tower(x, z, w, d, h, c));
[
	[1.9, -6.0, 1.0, 1.1, 3.4, PAL.cream],
	[-1.0, -6.0, 1.0, 1.0, 7.4, '#cfd6e4']
].forEach(([x, z, w, d, h, c]) => tower(x, z, w, d, h, c));

const trees = [];
const tree = (x, z, sc = 1) => {
	const g = new THREE.Group();
	g.position.set(x, 0.14, z);
	cyl(0.05 * sc, 0.07 * sc, 0.4 * sc, mat('#6b5240'), 0, 0, 0, g, 6);
	const crown = new THREE.Mesh(
		new THREE.IcosahedronGeometry(0.42 * sc, 2),
		mat(pick(['#6f9a78', '#7fa985', '#5f8b6c']))
	);
	crown.position.y = 0.72 * sc;
	crown.castShadow = true;
	g.add(crown);
	sceneryMats.add(crown.material);
	scenery.add(g);
	trees.push(g);
};
pads
	.filter((p) => p.kind === 'park')
	.forEach((p) => {
		for (let i = 0; i < 7; i++)
			tree(p.x0 + 0.4 + rnd() * (p.x1 - p.x0 - 0.8), p.z0 + 0.5 + rnd() * (p.z1 - p.z0 - 1));
	});
[-10.6, -9.0, -7.3, -5.6, -2.2, -0.9, 0.7, 2.1].forEach((x) => tree(x, 4.22, 0.7));
// Green blocks: lawn with trees around the edges, skipping any spot a building stands on.
const grounds = (p, keepOut = []) => {
	const cx = (p.x0 + p.x1) / 2,
		clear = (x, z) =>
			!occupied(x - 0.35, x + 0.35, z - 0.35, z + 0.35) &&
			!keepOut.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
	[p.x0 + 0.45, p.x1 - 0.45].forEach((x) =>
		[p.z0 + 0.6, p.z0 + 2.2, p.z1 - 2.6, p.z1 - 0.9].forEach((z) => clear(x, z) && tree(x, z, 0.85))
	);
	[cx - 1.6, cx, cx + 1.6].forEach((x) => clear(x, p.z0 + 0.55) && tree(x, p.z0 + 0.55, 0.75));
};
// Library grounds: the whole block is lawn, with a path from the steps to the street.
pads
	.filter((p) => p.kind === 'campus')
	.forEach((p) => {
		rbox(
			1.0,
			0.02,
			1.6,
			mat('#d8cfc4', { tex: 'paving' }),
			(p.x0 + p.x1) / 2,
			0.14,
			p.z1 - 0.8,
			scenery,
			0.02
		);
		grounds(p);
	});
// A yard block: a short row of two-flats centered on a lawn, landscaped like the Library grounds.
pads
	.filter((p) => p.kind === 'yard')
	.forEach((p) => {
		const n = 3,
			w = 1.25,
			gap = 0.1,
			d = 2.0,
			total = n * w + (n - 1) * gap,
			x0 = (p.x0 + p.x1 - total) / 2,
			cz = (p.z0 + p.z1) / 2 - 0.33;
		for (let i = 0; i < n; i++)
			twoflat(
				scenery,
				x0 + w / 2 + i * (w + gap),
				cz,
				w,
				d,
				2.3 + rnd() * 0.3,
				pick(fronts),
				true,
				true
			);
		grounds(p, [[x0 - 0.4, x0 + total + 0.4, cz - d / 2 - 0.4, cz + d / 2 + 1.06]]);
	});

const lampMat = glowMat('#ffd79a', 1.6);
[
	[-4.75, -1.2],
	[-4.75, 1.8],
	[-4.75, 5.0],
	[-4.75, 8.0],
	[2.25, -1.2],
	[2.25, 1.8],
	[2.25, 5.0],
	[2.25, 8.0],
	[-8.0, 3.05],
	[-1.9, 3.05],
	[-8.0, 11.2],
	[0.1, 11.25],
	[5.15, -8],
	[5.15, 0],
	[5.15, 8]
].forEach(([x, z]) => {
	cyl(0.025, 0.035, 0.9, mat('#2f3346'), x, 0.14, z, scenery, 6);
	const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), lampMat);
	b.position.set(x, 1.1, z);
	scenery.add(b);
});

export {
	roofMat,
	twoflat,
	waterTower,
	gable,
	scenery,
	fronts,
	office,
	officeCols,
	tower,
	sx,
	sz,
	s,
	trees,
	tree,
	lampMat
};
