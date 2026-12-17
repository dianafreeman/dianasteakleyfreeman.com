import { BoxGeometry, ConeGeometry, Group, Mesh } from '../core/three.js';
import { PAL } from '../look.js';
import { V } from '../core/env.js';
import { texFor } from '../core/materials.js';
import { listWindows, windowGrid } from '../core/windows.js';

// The city's building types. Each takes the build context and an options object and returns a
// group at the origin, front to +z, standing on the board's surface (y = 0.14 in the group's own
// coordinates, which userData.base records for the Storybook stage), with its windows listed on
// it (ctx.window). Nothing here adds to the scene: world/blocks.js places the background blocks,
// build/places.js the buildings that can be clicked, and the stories show them on their own.
const onBoard = (g) => {
	g.userData.base = 0.14;
	return g;
};
const roofMat = (ctx, color = '#4c4852') => ctx.mat(color, { roughness: 0.95 });

// An architect's model's relief on a w × d × h block at the origin: a stepped cornice, a base
// course, string courses between the window rows and piers between the window columns, in the
// wall's material m and the trim's. o carries the building's window grid (as listWindows takes
// it) and which of these it gets. The windows' own sills, lintels and jambs are drawn with them
// (core/windows.js).
const relief = (ctx, g, w, d, h, m, trim, o = {}) => {
	const y0 = 0.14,
		{ gx, sy, gy, top } = windowGrid(o),
		base = o.base ? 0.34 : 0;
	// The cornice overhangs boldly, a little past life, and stays just under the top of the
	// trim band so their faces don't meet.
	if (o.cornice !== false) {
		ctx.box(w + 0.12, 0.06, d + 0.12, trim, 0, y0 + h - 0.22, 0, g, 0.02, true);
		ctx.box(w + 0.36, 0.075, d + 0.36, trim, 0, y0 + h, 0, g, 0.025, true);
	}
	if (o.base) ctx.box(w + 0.08, base, d + 0.08, o.base, 0, y0, 0, g, 0.03, true);
	// String courses are a quiet shadow line in the wall's own color; piers stand out a little
	// (more with o.bold, as on the Sears).
	if (o.courses)
		for (let y = y0 + 0.35; y + gy + sy < y0 + h - top; y += gy)
			ctx.box(w + 0.03, 0.02, d + 0.03, m, 0, y + sy + (gy - sy) / 2 - 0.01, 0, g, 0.005, true);
	if (o.piers) {
		// Between the columns listWindows lays out along a face, as offsets from the face's middle.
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
				ctx.box(pw, ph, pd, m, u, y0 + base, sd * (d / 2 + out), g, 0.01, true)
			);
			between(d).forEach((u) =>
				ctx.box(pd, ph, pw, m, sd * (w / 2 + out), y0 + base, u, g, 0.01, true)
			);
		});
	}
};

// A Chicago two-flat: a brick box on a limestone base with a bay and a stoop on the front
// (front), or a plain back when it faces away from the street. door gives it a front door at the
// top of the stoop in a stone surround under a lit transom (the places that can be clicked get
// their own working door instead). litP is the bay windows' chance of being lit. trim, base and
// roof are the colors of the cornice and bay cap, the limestone base course and the roof.
const twoflat = (
	ctx,
	{
		w = 1.4,
		d = 2.05,
		h = 2.45,
		color = fronts[0],
		scenery = false,
		front = true,
		litP,
		door,
		trim: trimHex = PAL.trim,
		base: baseHex = '#d9d2c4',
		roof = '#4c4852'
	} = {}
) => {
	const g = onBoard(new Group());
	const m = scenery ? ctx.mat(color) : ctx.mat(color, { tex: texFor(color) });
	const trim = scenery ? ctx.mat(trimHex) : ctx.mat(trimHex, { tex: 'stone' }),
		lime = scenery ? ctx.mat(baseHex) : ctx.mat(baseHex, { tex: 'stone' });
	ctx.box(w, h, d, m, 0, 0.14, 0, g, 0.06, scenery);
	ctx.box(w + 0.05, 0.42, d + 0.05, lime, 0, 0.14, 0, g, 0.04, scenery);
	ctx.box(w + 0.16, 0.18, d + 0.16, trim, 0, 0.14 + h - 0.08, 0, g, 0.05, scenery);
	ctx.box(w - 0.06, 0.03, d - 0.06, roofMat(ctx, roof), 0, 0.14 + h + 0.09, 0, g, 0.01);
	if (front) {
		const bx = w * 0.2;
		ctx.box(0.52, h - 0.8, 0.22, m, bx, 0.56, d / 2 + 0.1, g, 0.03, scenery);
		ctx.box(0.58, 0.06, 0.28, trim, bx, 0.14 + h - 0.3, d / 2 + 0.1, g, 0.02, scenery);
		[0.95, 1.75].forEach((wy) =>
			ctx.window(g, { p: V(bx, wy, d / 2 + 0.225), ry: 0, sx: 0.3, sy: 0.42, litP: litP ?? 0.6 })
		);
		const sx0 = -w * 0.25;
		[
			[0.66, 0.33],
			[0.46, 0.23],
			[0.26, 0.13]
		].forEach(([dd, off], i) =>
			ctx.box(0.46, 0.16 + i * 0.15, dd, lime, sx0, 0.14, d / 2 + off, g, 0.02, scenery)
		);
		if (door) {
			const fz = d / 2;
			ctx.box(0.5, 0.86, 0.05, trim, sx0, 0.6, fz + 0.02, g, 0.01, scenery);
			ctx.box(0.36, 0.64, 0.04, ctx.mat(door), sx0, 0.6, fz + 0.045, g, 0.01, scenery);
			const transom = new Mesh(new BoxGeometry(0.3, 0.1, 0.02), ctx.glowMat('#ffd9a0', 0.3));
			transom.position.set(sx0, 1.35, fz + 0.05);
			g.add(transom);
		}
	}
	listWindows(ctx, g, { w, d, h, skipFront: true, skipAt: -w * 0.25, skipH: 1.7, litP, top: 0.35 });
	relief(ctx, g, w, d, h, m, trim, { top: 0.35 });
	return g;
};
// A rooftop water tower on four legs, standing on y = 0.
const waterTower = (ctx) => {
	const g = new Group();
	[
		[-0.22, -0.22],
		[0.22, -0.22],
		[0.22, 0.22],
		[-0.22, 0.22]
	].forEach(([dx, dz]) => ctx.cyl(0.025, 0.025, 0.45, ctx.mat('#4b3d36'), dx, 0, dz, g, 6));
	ctx.cyl(0.34, 0.34, 0.6, ctx.mat('#9a7556'), 0, 0.45, 0, g, 18);
	const cone = new Mesh(new ConeGeometry(0.38, 0.34, 18), ctx.mat('#6f5444'));
	cone.position.set(0, 1.22, 0);
	cone.castShadow = true;
	g.add(cone);
	return g;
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
// A downtown office block, with a quiet frame round its windows and no sills.
const office = (ctx, { w = 1.6, d = 3.05, h = 4.4, color = officeCols[0] } = {}) => {
	const g = onBoard(new Group());
	ctx.box(w, h, d, ctx.mat(color), 0, 0.14, 0, g, 0.08, true);
	ctx.box(w + 0.1, 0.14, d + 0.1, ctx.mat(PAL.trim), 0, 0.14 + h - 0.06, 0, g, 0.04, true);
	ctx.box(w - 0.04, 0.03, d - 0.04, roofMat(ctx), 0, 0.14 + h + 0.08, 0, g, 0.01);
	ctx.box(w * 0.45, 0.32, d * 0.4, ctx.mat('#6c7080'), 0, 0.14 + h, 0, g, 0.04, true);
	const grid = { sx: 0.15, sy: 0.26, gx: 0.3, gy: 0.42, noLedges: true };
	listWindows(ctx, g, { w, d, h, ...grid, litP: 0.42 });
	relief(ctx, g, w, d, h, ctx.mat(color), ctx.mat(PAL.trim), {
		...grid,
		courses: true,
		piers: true,
		base: ctx.mat('#a39b90')
	});
	return g;
};
const officeCols = ['#c9c1b6', '#d9d2c4', '#b9b4ad', '#c4a88a', '#9aa3b0', '#e3d8c6'];
// West Loop: brick lofts with big factory windows, some with water towers (waterTower: true or
// false; left out, about half of them get one).
const loftCols = ['#a9604f', '#9c5a4a', '#b3675a', '#8f5a4c', '#a87a62', '#7f5a50'];
const loft = (ctx, { w = 1.9, d = 3.0, h = 3.1, color = loftCols[0], waterTower: wt } = {}) => {
	const g = onBoard(new Group());
	ctx.box(w, h, d, ctx.mat(color), 0, 0.14, 0, g, 0.06, true);
	ctx.box(w + 0.1, 0.16, d + 0.1, ctx.mat('#7a4a40'), 0, 0.14 + h - 0.08, 0, g, 0.03, true);
	ctx.box(w - 0.06, 0.03, d - 0.06, roofMat(ctx), 0, 0.14 + h + 0.08, 0, g, 0.01);
	const grid = { sx: 0.26, sy: 0.32, gx: 0.5, gy: 0.62, top: 0.4 };
	listWindows(ctx, g, { w, d, h, ...grid, litP: 0.5 });
	relief(ctx, g, w, d, h, ctx.mat(color), ctx.mat('#7a4a40'), {
		...grid,
		courses: true,
		piers: true,
		base: ctx.mat('#6f4a40')
	});
	if (wt ?? ctx.rnd() < 0.45) {
		const tower = waterTower(ctx);
		tower.position.set((ctx.rnd() - 0.5) * w * 0.4, 0.14 + h + 0.08, -d * 0.15);
		g.add(tower);
	}
	return g;
};
// A downtown tower, with a quiet frame round its windows and no cornice.
const tower = (ctx, { w = 1.3, d = 1.3, h = 5.2, color = PAL.blue, litP } = {}) => {
	const g = onBoard(new Group());
	ctx.box(w, h, d, ctx.mat(color), 0, 0.14, 0, g, 0.1, true);
	ctx.box(w * 0.7, 0.5, d * 0.7, ctx.mat(PAL.trim), 0, 0.14 + h, 0, g, 0.08, true);
	const grid = { sx: 0.14, sy: 0.22, gx: 0.3, gy: 0.42, noLedges: true };
	listWindows(ctx, g, { w, d, h, ...grid, litP: litP ?? 0.5 });
	relief(ctx, g, w, d, h, ctx.mat(color), ctx.mat(PAL.trim), {
		...grid,
		cornice: false,
		piers: true,
		base: ctx.mat('#8a8f9f')
	});
	return g;
};

export {
	onBoard,
	roofMat,
	relief,
	twoflat,
	waterTower,
	fronts,
	office,
	officeCols,
	loftCols,
	loft,
	tower
};
