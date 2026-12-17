import { THREE } from '../core/three.js';
import { V, hashAt, rnd } from '../core/env.js';
import {
	PAL,
	addWindow,
	addWindows,
	ctx,
	cyl,
	glowMat,
	mat,
	rbox,
	texFor,
	windowGrid
} from '../core/materials.js';

// The city's building types. Each builds into a group g at a footprint (x, z, w, d) and height h,
// standing on the board's surface at y = 0.14, and lists its windows (see addWindows). Nothing
// here adds to the scene: city/scenery.js places the background blocks, buildings/places.js the
// buildings that can be clicked, and the stories show them on their own.
const roofMat = () => mat('#4c4852', { roughness: 0.95 });

// An architect's model's relief, while ctx.relief is on (see core/materials.js): a stepped
// cornice, a base course, string courses between the window rows and piers between the window
// columns, in the wall's material m and the trim's. o carries the building's window grid (as
// addWindows takes it) and which of these it gets. The windows' own sills, lintels and jambs are
// drawn with them (core/windowmesh.js). Nothing here calls rnd(), so it can't shift the layout.
const relief = (g, x, z, w, d, h, m, trim, o = {}) => {
	if (!ctx.relief) return;
	const y0 = 0.14,
		{ gx, sy, gy, top } = windowGrid(o),
		base = o.base ? 0.34 : 0;
	// The cornice overhangs boldly, a little past life, and stays just under the top of the
	// trim band so their faces don't meet.
	if (o.cornice !== false) {
		rbox(w + 0.12, 0.06, d + 0.12, trim, x, y0 + h - 0.22, z, g, 0.02, true);
		rbox(w + 0.36, 0.075, d + 0.36, trim, x, y0 + h, z, g, 0.025, true);
	}
	if (o.base) rbox(w + 0.08, base, d + 0.08, o.base, x, y0, z, g, 0.03, true);
	// String courses are a quiet shadow line in the wall's own color; piers stand out a little
	// (more with o.bold, as on the Sears).
	if (o.courses)
		for (let y = y0 + 0.35; y + gy + sy < y0 + h - top; y += gy)
			rbox(w + 0.03, 0.02, d + 0.03, m, x, y + sy + (gy - sy) / 2 - 0.01, z, g, 0.005, true);
	if (o.piers) {
		// Between the columns addWindows lays out along a face, as offsets from the face's middle.
		const between = (len) => {
			const n = Math.max(1, Math.floor((len - 0.2) / gx)),
				off = (len - (n - 1) * gx) / 2;
			return Array.from({ length: n + 1 }, (_, i) => off + (i - 0.5) * gx - len / 2).filter(
				(u) => Math.abs(u) < len / 2 - 0.08
			);
		};
		const ph = h - base - 0.2,
			pw = o.bold ? 0.05 : 0.035,
			pd = o.bold ? 0.05 : 0.03,
			out = o.bold ? 0.015 : 0.005; // the pier's middle past the wall: it stands pd / 2 + out proud
		[1, -1].forEach((sd) => {
			between(w).forEach((u) =>
				rbox(pw, ph, pd, m, x + u, y0 + base, z + sd * (d / 2 + out), g, 0.01, true)
			);
			between(d).forEach((u) =>
				rbox(pd, ph, pw, m, x + sd * (w / 2 + out), y0 + base, z + u, g, 0.01, true)
			);
		});
	}
};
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
		[0.95, 1.75].forEach((wy) => {
			const p = V(bx, wy, z + d / 2 + 0.225);
			addWindow(hashAt(p) < (o.litP ?? 0.6), {
				p,
				ry: 0,
				sx: 0.3,
				sy: 0.42,
				detail: ctx.ownMats
			});
		});
		const sx0 = x - w * 0.25;
		[
			[0.66, 0.33],
			[0.46, 0.23],
			[0.26, 0.13]
		].forEach(([dd, off], i) =>
			rbox(0.46, 0.16 + i * 0.15, dd, lime, sx0, 0.14, z + d / 2 + off, g, 0.02, scenery)
		);
		// o.door: a front door at the top of the stoop, in a stone surround under a lit transom (the
		// places that can be clicked get their own working door instead).
		if (o.door) {
			const fz = z + d / 2;
			rbox(0.5, 0.86, 0.05, trim, sx0, 0.6, fz + 0.02, g, 0.01, scenery);
			rbox(0.36, 0.64, 0.04, mat(o.door), sx0, 0.6, fz + 0.045, g, 0.01, scenery);
			const transom = new THREE.Mesh(
				new THREE.BoxGeometry(0.3, 0.1, 0.02),
				glowMat('#ffd9a0', 0.3)
			);
			transom.position.set(sx0, 1.35, fz + 0.05);
			g.add(transom);
		}
	}
	addWindows(x, z, w, d, 0.14, h, {
		skipFront: true,
		skipAt: -w * 0.25,
		skipH: 1.7,
		litP: o.litP,
		top: 0.35
	});
	relief(g, x, z, w, d, h, m, trim, { top: 0.35 });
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
const office = (g, x, z, w, d, h, color) => {
	rbox(w, h, d, mat(color), x, 0.14, z, g, 0.08, true);
	rbox(w + 0.1, 0.14, d + 0.1, mat(PAL.trim), x, 0.14 + h - 0.06, z, g, 0.04, true);
	rbox(w - 0.04, 0.03, d - 0.04, roofMat(), x, 0.14 + h + 0.08, z, g, 0.01);
	rbox(w * 0.45, 0.32, d * 0.4, mat('#6c7080'), x, 0.14 + h, z, g, 0.04, true);
	// With relief, offices' windows get a quiet frame and no sill.
	const grid = { sx: 0.15, sy: 0.26, gx: 0.3, gy: 0.42, noLedges: true };
	addWindows(x, z, w, d, 0.14, h, { ...grid, litP: 0.42 });
	relief(g, x, z, w, d, h, mat(color), mat(PAL.trim), {
		...grid,
		courses: true,
		piers: true,
		base: mat('#a39b90')
	});
};
const officeCols = ['#c9c1b6', '#d9d2c4', '#b9b4ad', '#c4a88a', '#9aa3b0', '#e3d8c6'];
// West Loop: brick lofts with big factory windows, some with water towers.
const loftCols = ['#a9604f', '#9c5a4a', '#b3675a', '#8f5a4c', '#a87a62', '#7f5a50'];
const loft = (g, x, z, w, d, h, color, o = {}) => {
	rbox(w, h, d, mat(color), x, 0.14, z, g, 0.06, true);
	rbox(w + 0.1, 0.16, d + 0.1, mat('#7a4a40'), x, 0.14 + h - 0.08, z, g, 0.03, true);
	rbox(w - 0.06, 0.03, d - 0.06, roofMat(), x, 0.14 + h + 0.08, z, g, 0.01);
	const grid = { sx: 0.26, sy: 0.32, gx: 0.5, gy: 0.62, top: 0.4 };
	addWindows(x, z, w, d, 0.14, h, { ...grid, litP: 0.5 });
	relief(g, x, z, w, d, h, mat(color), mat('#7a4a40'), {
		...grid,
		courses: true,
		piers: true,
		base: mat('#6f4a40')
	});
	if (o.waterTower ?? rnd() < 0.45)
		waterTower(g, x + (rnd() - 0.5) * w * 0.4, 0.14 + h + 0.08, z - d * 0.15);
};
const tower = (g, x, z, w, d, h, color, o = {}) => {
	rbox(w, h, d, mat(color), x, 0.14, z, g, 0.1, true);
	rbox(w * 0.7, 0.5, d * 0.7, mat(PAL.trim), x, 0.14 + h, z, g, 0.08, true);
	// With relief, towers' windows get a quiet frame and no sill.
	const grid = { sx: 0.14, sy: 0.22, gx: 0.3, gy: 0.42, noLedges: true };
	addWindows(x, z, w, d, 0.14, h, { ...grid, litP: o.litP ?? 0.5 });
	relief(g, x, z, w, d, h, mat(color), mat(PAL.trim), {
		...grid,
		cornice: false,
		piers: true,
		base: mat('#8a8f9f')
	});
};

export { roofMat, relief, twoflat, waterTower, fronts, office, officeCols, loftCols, loft, tower };
