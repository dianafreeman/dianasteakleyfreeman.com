import {
	CircleGeometry,
	ConeGeometry,
	CylinderGeometry,
	Group,
	Mesh,
	PlaneGeometry,
	TorusGeometry
} from '../core/three.js';
import { listWindows } from '../core/windows.js';
import { SERIF, labelTex, pediment, plaque, spaced } from '../core/labels.js';

// Two Chicago landmarks, caricatured for the model: City Hall (the granite City Hall–County
// Building on LaSalle, with its giant columns) and the Library (after the Harold Washington
// Library: deep red brick on a granite base, tall arched windows, and a steep green roof with
// pediments and owls). Each builds into the group g at the origin, front to +z, standing on the
// board at y = 0.14 like the rest of the kit, and returns its sign, the height for its label and
// how far out its front is. With o.door, the middle of the front is left for a working door
// (build/places.js adds it there); without, an arched entrance shows where it goes.

const Y0 = 0.14;
const shadows = (m) => {
	m.castShadow = m.receiveShadow = true;
	return m;
};
// The four walls of a w × d footprint: each wall's length, the footprint's depth behind it, its
// turn (so a group's +z points out of it), and the point u along it and out from it, measured
// from its middle.
const walls = (w, d) => [
	{ len: w, deep: d, ry: 0, at: (u, out) => [u, d / 2 + out] },
	{ len: w, deep: d, ry: Math.PI, at: (u, out) => [-u, -d / 2 - out] },
	{ len: d, deep: w, ry: Math.PI / 2, at: (u, out) => [w / 2 + out, -u] },
	{ len: d, deep: w, ry: -Math.PI / 2, at: (u, out) => [-w / 2 - out, u] }
];

// A round-topped opening on a wall: lit glass, a frame up the sides and round the top, a keystone,
// and mullions if o.mullion is given. aw wide and ah tall overall, with its foot at y; the group
// stands at (x, y, z) turned ry, its +z out of the wall.
const arch = (ctx, g, x, y, z, ry, aw, ah, o) => {
	const a = new Group();
	a.position.set(x, y, z);
	a.rotation.y = ry;
	g.add(a);
	const r = aw / 2,
		rect = ah - r;
	const pane = shadows(new Mesh(new PlaneGeometry(aw, rect), o.glass));
	pane.position.y = rect / 2;
	a.add(pane);
	const top = shadows(new Mesh(new CircleGeometry(r, 16, 0, Math.PI), o.glass));
	top.position.y = rect;
	a.add(top);
	const t = o.frameW ?? 0.03;
	const ring = shadows(new Mesh(new TorusGeometry(r + t / 2, t, 6, 18, Math.PI), o.frame));
	ring.position.set(0, rect, 0.012);
	a.add(ring);
	[-1, 1].forEach((s) => ctx.box(t * 2, rect, 0.04, o.frame, s * (r + t / 2), 0, 0.012, a, 0.005));
	if (o.key) ctx.box(0.09, 0.13, 0.05, o.key, 0, rect + r - 0.04, 0.02, a, 0.01);
	if (o.mullion) {
		ctx.box(0.022, ah - 0.03, 0.03, o.mullion, 0, 0, 0.014, a, 0.004);
		[0.36, 0.72, 1].forEach((k) =>
			ctx.box(aw - 0.02, 0.022, 0.03, o.mullion, 0, rect * k - 0.011, 0.014, a, 0.004)
		);
	}
	return a;
};
const frieze = (word, bg, ink) =>
	labelTex(900, 120, (g2, W, H) => {
		g2.fillStyle = bg;
		g2.fillRect(0, 0, W, H);
		g2.fillStyle = ink;
		g2.font = `600 78px ${SERIF}`;
		g2.textBaseline = 'middle';
		spaced(g2, word, W / 2, H / 2 + 4, 20);
	});

// City Hall: a granite block on a rusticated base, giant columns across the front carrying an
// entablature with the name, an attic storey and a cornice. The columns stand between the
// window columns, so each bay of windows shows between them, and stand on the base, which comes
// forward under them; three arched entrances in its front (front, returned, is how far out it is).
const cityHall = (ctx, g, o = {}) => {
	const { w = 2.4, d = 1.7, h = 3 } = o,
		granite = ctx.mat(o.granite ?? '#a7a097', { tex: 'stone' }),
		stone = ctx.mat(o.stone ?? '#c9c1b6', { tex: 'stone' }),
		col = ctx.mat(o.columns ?? '#d9d2c4', { tex: 'stone' }),
		groove = ctx.mat('#8f887f'),
		base = 1.06,
		gx = 0.3,
		colTop = Y0 + h - 0.54,
		fz = d / 2,
		pz = fz + 0.24; // the base's front, brought forward so the columns stand on it
	ctx.box(w, h, d, stone, 0, Y0, 0, g, 0.03);
	ctx.box(w + 0.06, base, d + 0.06, granite, 0, Y0, 0, g, 0.03);
	ctx.box(w + 0.06, base, 0.3, granite, 0, Y0, pz - 0.15, g, 0.03);
	[0.35, 0.7].forEach((y) => {
		ctx.box(w + 0.08, 0.025, d + 0.08, groove, 0, Y0 + y, 0, g, 0.005);
		ctx.box(w + 0.08, 0.025, 0.32, groove, 0, Y0 + y, pz - 0.15, g, 0.005);
	});
	ctx.box(w + 0.1, 0.06, d + 0.1, granite, 0, Y0 + base - 0.03, 0, g, 0.01);
	ctx.box(w + 0.1, 0.06, 0.34, granite, 0, Y0 + base - 0.03, pz - 0.15, g, 0.01);
	// Windows: two rows in the base (not on the front), three between the columns, one in the attic.
	const win = { w, d, gx, plain: true, noLedges: true };
	listWindows(ctx, g, {
		...win,
		y0: Y0,
		h: base,
		sx: 0.13,
		sy: 0.2,
		gy: 0.36,
		top: 0.1,
		skipFront: true,
		skipW: w,
		skipH: 5,
		litP: 0.5
	});
	listWindows(ctx, g, {
		...win,
		y0: Y0 + base,
		h: colTop - Y0 - base,
		sx: 0.14,
		sy: 0.24,
		gy: 0.4,
		top: 0.08,
		litP: 0.6
	});
	listWindows(ctx, g, {
		...win,
		y0: colTop - 0.07,
		h: Y0 + h - colTop + 0.07,
		sx: 0.12,
		sy: 0.14,
		gy: 0.4,
		top: 0.08,
		litP: 0.4
	});
	// The giant order: between the window columns that listWindows lays along the front.
	const n = Math.max(1, Math.floor((w - 0.2) / gx)),
		off = (w - (n - 1) * gx) / 2;
	for (let i = 0; i <= n; i++) {
		const u = off + (i - 0.5) * gx - w / 2;
		if (Math.abs(u) > w / 2 - 0.05) continue;
		ctx.box(0.15, 0.05, 0.15, col, u, Y0 + base, fz + 0.1, g, 0.01);
		ctx.cyl(0.05, 0.06, colTop - Y0 - base - 0.13, col, u, Y0 + base + 0.05, fz + 0.1, g, 12);
		ctx.box(0.17, 0.08, 0.17, col, u, colTop - 0.08, fz + 0.1, g, 0.01);
	}
	ctx.box(w + 0.05, 0.18, d + 0.05, stone, 0, colTop, 0, g, 0.02);
	ctx.box(w + 0.08, 0.18, 0.26, stone, 0, colTop, fz + 0.06, g, 0.02);
	ctx.box(w + 0.14, 0.06, d + 0.14, stone, 0, Y0 + h - 0.1, 0, g, 0.01);
	ctx.box(w + 0.26, 0.07, d + 0.26, stone, 0, Y0 + h - 0.04, 0, g, 0.02);
	// Three arched entrances and the steps up to them.
	const door = { glass: ctx.glowMat('#ffd9a0', 0.22), frame: granite, frameW: 0.035, key: col };
	(o.door ? [-0.6, 0.6] : [-0.6, 0, 0.6]).forEach((u) =>
		arch(ctx, g, u, Y0 + 0.1, pz + 0.005, 0, 0.36, 0.72, door)
	);
	ctx.box(1.8, 0.05, 0.38, granite, 0, Y0, pz + 0.19, g, 0.01);
	ctx.box(1.6, 0.05, 0.22, granite, 0, Y0 + 0.05, pz + 0.11, g, 0.01);
	const sign = plaque(
		g,
		frieze('CITY HALL', '#cfc7bb', '#4a443d'),
		1.3,
		(1.3 * 120) / 900,
		0,
		colTop + 0.09,
		fz + 0.195,
		1.0
	);
	return { sign, top: Y0 + h + 0.45, front: pz };
};

// An owl, the Library's mascot on its roof: a rounded body, ear tufts and round eyes, at (x, y, z)
// facing ry, s times its size.
const owl = (ctx, g, x, y, z, ry, m, eye, s = 1) => {
	const a = new Group();
	a.position.set(x, y, z);
	a.rotation.y = ry;
	a.scale.setScalar(s);
	g.add(a);
	ctx.box(0.16, 0.22, 0.13, m, 0, 0, 0, a, 0.05);
	[-1, 1].forEach((sd) => {
		const tuft = shadows(new Mesh(new ConeGeometry(0.035, 0.09, 6), m));
		tuft.position.set(sd * 0.05, 0.25, 0);
		tuft.rotation.z = -sd * 0.3;
		a.add(tuft);
		const e = shadows(new Mesh(new CylinderGeometry(0.032, 0.032, 0.02, 12), eye));
		e.rotation.x = Math.PI / 2;
		e.position.set(sd * 0.04, 0.15, 0.066);
		a.add(e);
	});
	return a;
};

// The Library: deep red brick on a rusticated granite base, tall arched windows on every side, a
// heavy stone cornice, and a steep green roof with a glazed pediment on each side and owls
// perched on the corners and the pediments' peaks.
const library = (ctx, g, o = {}) => {
	const { w = 2.9, d = 2.3, h = 2.6 } = o,
		brick = ctx.mat(o.brick ?? '#8b3a2e', { tex: 'brick' }),
		granite = ctx.mat(o.granite ?? '#9a8f88', { tex: 'stone' }),
		stone = ctx.mat(o.stone ?? '#cdbda8', { tex: 'stone' }),
		green = ctx.mat(o.roof ?? '#4f7d66', { roughness: 0.55, metalness: 0.25 }),
		frame = ctx.mat('#2f4f40', { roughness: 0.5, metalness: 0.3 }),
		eye = ctx.mat('#a9c9b0', { roughness: 0.5, metalness: 0.3 }),
		glass = ctx.glowMat('#ffd9a8', 0.22),
		base = 0.95,
		eave = Y0 + h + 0.07,
		rh = o.roofH ?? 0.7,
		fz = d / 2;
	ctx.box(w, h, d, brick, 0, Y0, 0, g, 0.03);
	ctx.box(w + 0.06, base, d + 0.06, granite, 0, Y0, 0, g, 0.03);
	[0.32, 0.64].forEach((y) =>
		ctx.box(w + 0.08, 0.025, d + 0.08, ctx.mat('#7d736d'), 0, Y0 + y, 0, g, 0.005)
	);
	listWindows(ctx, g, {
		w,
		d,
		y0: Y0,
		h: base,
		sx: 0.16,
		sy: 0.2,
		gx: 0.5,
		top: 0.15,
		plain: true,
		noLedges: true,
		skipFront: true,
		skipW: 0.5,
		skipH: 2,
		litP: 0.7
	});
	// The tall arches: three on the long sides, two on the short ones, on the brick above the base.
	const tall = { glass, frame, key: stone, mullion: frame };
	walls(w, d).forEach((f) => {
		const n = f.len > 2.6 ? 3 : 2,
			s = f.len / n;
		for (let i = 0; i < n; i++) {
			const [ax, az] = f.at((i - (n - 1) / 2) * s, 0.006);
			arch(ctx, g, ax, Y0 + base + 0.12, az, f.ry, 0.5, 1.1, tall);
		}
	});
	// The way in, an arch in the granite base.
	if (!o.door)
		arch(ctx, g, 0, Y0 + 0.08, fz + 0.035, 0, 0.46, 0.8, {
			glass,
			frame: stone,
			frameW: 0.035,
			key: stone
		});
	// The cornice, with the name on its front.
	ctx.box(w + 0.16, 0.22, d + 0.16, stone, 0, Y0 + h - 0.22, 0, g, 0.03);
	ctx.box(w + 0.32, 0.07, d + 0.32, stone, 0, Y0 + h, 0, g, 0.02);
	const sign = plaque(
		g,
		frieze('LIBRARY', '#cdbda8', '#3e3530'),
		1.5,
		(1.5 * 120) / 900,
		0,
		Y0 + h - 0.11,
		fz + 0.085,
		1.0
	);
	// The roof: a steep pyramid over the whole block, and on each side a gable glazed with lit
	// glass, running back into the roof far enough to meet its slope; owls on the gables' peaks
	// and the corners.
	const roofGeo = new ConeGeometry(Math.SQRT1_2, rh, 4, 1);
	roofGeo.rotateY(Math.PI / 4);
	roofGeo.scale(w + 0.1, 1, d + 0.1);
	roofGeo.translate(0, rh / 2, 0);
	const roof = shadows(new Mesh(roofGeo, green));
	roof.position.set(0, eave, 0);
	g.add(roof);
	const ph = rh * 0.7;
	walls(w, d).forEach((f) => {
		const pw = f.len * 0.52,
			deep = (ph * (f.deep / 2 + 0.05)) / rh + 0.15,
			[px, pz] = f.at(0, 0.1 - deep / 2),
			[gxp, gzp] = f.at(0, 0.105);
		pediment(g, px, eave, pz, pw, deep, ph, green).rotation.y = f.ry;
		pediment(g, gxp, eave + 0.09, gzp, pw * 0.72, 0.02, ph * 0.72, glass).rotation.y = f.ry;
		const [ox, oz] = f.at(0, 0.04);
		owl(ctx, g, ox, eave + ph - 0.04, oz, f.ry, green, eye, 1.2);
	});
	[
		[1, 1],
		[1, -1],
		[-1, 1],
		[-1, -1]
	].forEach(([sx, sz]) =>
		owl(
			ctx,
			g,
			sx * (w / 2 + 0.04),
			eave - 0.01,
			sz * (d / 2 + 0.04),
			Math.atan2(sx, sz),
			green,
			eye,
			1.3
		)
	);
	return { sign, top: eave + rh + 0.3, front: fz + 0.03 };
};

export { cityHall, library, arch, owl };
