import { THREE } from '../core/three.js';
import { C, V, hashAt } from '../core/env.js';
import {
	addWindow,
	addWindows,
	ctx,
	cyl,
	glowMat,
	mat,
	rbox,
	sceneryMats
} from '../core/materials.js';
import { relief } from './kit.js';

// The two towers emblematic of the Sears and Hancock towers, at the back of downtown. Each builds
// into a group g around (x, z) on the board's surface (y = 0.14), lists its windows (lit ones
// chosen by position, see hashAt) and adds nothing to the scene: city/scenery.js places them and
// the stories show them on their own. With relief (ctx.relief), they get an architect's model's
// detailing like the rest of the kit, but keep their windows as they are (plain): on towers this
// tall, the kit's fewer, bigger windows looked wrong.

// A red light on top of a mast, as on the real towers (rt and rb: its radius at top and bottom).
const mast = (g, x, y, z, h, rt, rb) => {
	cyl(rt, rb, h, mat('#e9e6ef'), x, y, z, g, 8);
	const tip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), glowMat('#ff5a4a', 2));
	tip.position.set(x, y + h + 0.05, z);
	g.add(tip);
};

// Bundled tubes: a three-by-three grid of square tubes of different heights, s across, with two
// masts on the tallest. rows are the tubes' heights, back row first.
const SEARS_ROWS = [
	[5.0, 8.8, 6.4],
	[6.8, 10.6, 8.0],
	[3.8, 7.4, 5.2]
];
const sears = (g, x0, z0, { s = 0.82, rows = SEARS_ROWS } = {}) => {
	const m = mat('#3e414e'),
		trim = mat('#5a5e6c'),
		grid = { sx: 0.1, sy: 0.24, gx: 0.2, gy: 0.36, top: 0.1, plain: true };
	rows.forEach((row, i) =>
		row.forEach((h, j) => {
			const x = x0 + (j - 1) * s,
				z = z0 + (i - 1) * s;
			rbox(s + 0.02, h, s + 0.02, m, x, 0.14, z, g, 0.04, true);
			addWindows(x, z, s, s, 0.14, h, { ...grid, litP: 0.42 });
			// Each setback gets a dark cap, and the tube's faces piers between the window columns.
			if (ctx.relief) rbox(s + 0.08, 0.06, s + 0.08, trim, x, 0.14 + h - 0.06, z, g, 0.01, true);
			relief(g, x, z, s, s, h, m, trim, { ...grid, cornice: false, piers: true, bold: true });
		})
	);
	const top = Math.max(...rows.flat());
	mast(g, x0, 0.14 + top, z0 - 0.15, 2.2, 0.05, 0.06);
	mast(g, x0 + 0.5, 0.14 + top, z0, 1.7, 0.05, 0.06);
};

// A tapering square tower, base 3.1 across and top 1.9, crossed on every face by its X braces,
// with two masts on the roof.
const hancock = (g, hx, hz, { H = 9.6 } = {}) => {
	const B = 1.55,
		T = 0.95,
		geo = new THREE.CylinderGeometry(T * Math.SQRT2, B * Math.SQRT2, H, 4, 1);
	geo.rotateY(Math.PI / 4);
	const hm = new THREE.Mesh(geo, mat('#2f3240'));
	hm.position.set(hx, 0.14 + H / 2, hz);
	hm.castShadow = hm.receiveShadow = true;
	g.add(hm);
	sceneryMats.add(hm.material);
	// The braces: five X's up each face, between corner points at heights yf (0 to 1).
	const sections = 5,
		corner = (yf, sxn, szn) => {
			const half = B + (T - B) * yf;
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
	const out = 1.012,
		pairs = [];
	faces.forEach(([a, b]) => {
		for (let k = 0; k < sections; k++) {
			const A0 = corner(k / sections, a[0] * out, a[1] * out),
				B0 = corner(k / sections, b[0] * out, b[1] * out),
				A1 = corner((k + 1) / sections, a[0] * out, a[1] * out),
				B1 = corner((k + 1) / sections, b[0] * out, b[1] * out);
			// The two braces, the section's bottom edge, and (drawn only with relief) its corner.
			pairs.push([A0, B1], [B0, A1], [A0, B0], [A0, A1]);
		}
	});
	if (ctx.relief) {
		// As flat strips lying on the face: the bracing reads as structure, not drawn lines.
		const steel = mat('#8d93ab'),
			box = new THREE.BoxGeometry(1, 1, 1),
			center = V(hx, 0, hz),
			m4 = new THREE.Matrix4();
		pairs.forEach(([p, q]) => {
			const len = p.distanceTo(q),
				mid = p.clone().add(q).multiplyScalar(0.5),
				xa = q.clone().sub(p).normalize(),
				outward = mid.clone().sub(center).setY(0).normalize(),
				ya = outward.clone().cross(xa).normalize(),
				za = xa.clone().cross(ya).normalize();
			const strip = new THREE.Mesh(box, steel);
			m4.makeBasis(xa, ya, za).setPosition(mid);
			strip.applyMatrix4(m4);
			strip.scale.set(len, 0.07, 0.035);
			strip.castShadow = strip.receiveShadow = true;
			g.add(strip);
		});
	} else {
		const lines = new THREE.LineSegments(
			new THREE.BufferGeometry().setFromPoints(
				pairs.flatMap(([p, q], i) => (i % 4 < 3 ? [p, q] : []))
			),
			new THREE.LineBasicMaterial({ color: C('#8d93ab') })
		);
		g.add(lines);
	}
	// Windows on the four faces, row by row, standing just off the tapering wall.
	for (let y = 0.5; y < H - 0.4; y += 0.38) {
		const half = B + (T - B) * (y / H) + 0.02;
		[
			[0, half, 0],
			[0, -half, Math.PI],
			[half, 0, Math.PI / 2],
			[-half, 0, -Math.PI / 2]
		].forEach(([dx, dz, ry]) => {
			for (let a = -half + 0.25; a < half - 0.15; a += 0.28) {
				const p =
					ry === 0 || ry === Math.PI ? V(hx + a, 0.14 + y, hz + dz) : V(hx + dx, 0.14 + y, hz + a);
				addWindow(hashAt(p) < 0.4, { p, ry, sx: 0.1, sy: 0.2, plain: true });
			}
		});
	}
	[-0.35, 0.35].forEach((dx) => mast(g, hx + dx, 0.14 + H, hz, 2.6, 0.05, 0.07));
};

export { sears, hancock, SEARS_ROWS };
