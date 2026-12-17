import {
	BoxGeometry,
	CylinderGeometry,
	DoubleSide,
	ExtrudeGeometry,
	Group,
	Mesh,
	MeshStandardMaterial,
	Shape,
	ShapeGeometry,
	Vector2
} from '../core/three.js';
import { C } from '../core/env.js';

// Toy vehicles. Each builder takes the build context and options and returns a group facing +x
// (the direction it travels) and sitting on y = 0; the caller places it. The defaults are the
// city's own.
const common = (ctx) =>
	ctx.once('vehicles', (c) => ({
		glass: c.mat('#28304a', { roughness: 0.3 }),
		tyre: c.mat('#1d1f26'),
		hub: c.mat('#c9ccd3'),
		trim: c.mat('#2a2d36'),
		headlight: c.glowMat('#fff2d6', 0.5),
		taillight: c.glowMat('#ff4a3d', 0.35)
	}));
const shaded = (mesh) => {
	mesh.castShadow = mesh.receiveShadow = true;
	return mesh;
};

// A side profile (x along the length, y up) extruded across the width.
const profile = (pts, width, m) => {
	const geo = new ExtrudeGeometry(new Shape(pts.map(([x, y]) => new Vector2(x, y))), {
		depth: width,
		bevelEnabled: true,
		bevelThickness: 0.01,
		bevelSize: 0.01,
		bevelSegments: 2
	});
	geo.translate(0, 0, -width / 2);
	return shaded(new Mesh(geo, m));
};
const wheels = (ctx, g, xs, r, halfW) => {
	const { tyre, hub } = common(ctx);
	xs.forEach((x) =>
		[-1, 1].forEach((sd) => {
			const t = shaded(new Mesh(new CylinderGeometry(r, r, 0.06, 18), tyre));
			const h = new Mesh(new CylinderGeometry(r * 0.48, r * 0.48, 0.062, 12), hub);
			[t, h].forEach((m) => {
				m.rotation.x = Math.PI / 2;
				m.position.set(x, r, sd * halfW);
				g.add(m);
			});
		})
	);
};
const lights = (ctx, g, L, y, spread) => {
	const { headlight, taillight } = common(ctx);
	[-1, 1].forEach((sd) => {
		ctx.box(0.012, 0.03, 0.05, headlight, L / 2 + 0.004, y, sd * spread, g, 0.005);
		ctx.box(0.012, 0.025, 0.045, taillight, -L / 2 - 0.004, y, sd * spread, g, 0.005);
	});
};

const car = (ctx, { color = '#e27d6a', taxi = false } = {}) => {
	const g = new Group(),
		{ glass } = common(ctx),
		body = ctx.mat(color),
		L = 0.62,
		W = 0.32;
	ctx.box(L, 0.1, W, body, 0, 0.045, 0, g, 0.03);
	[-1, 1].forEach((end) =>
		ctx.box(0.018, 0.028, W * 0.9, ctx.mat('#b9bcc4'), end * (L / 2 - 0.002), 0.055, 0, g, 0.008)
	);
	// Glass cabin with a sloped windshield and rear window, a body-colored roof and door pillar.
	const cab = profile(
		[
			[-0.17, 0],
			[0.13, 0],
			[0.05, 0.085],
			[-0.13, 0.085]
		],
		W * 0.8,
		glass
	);
	cab.position.y = 0.145;
	g.add(cab);
	ctx.box(0.2, 0.022, W * 0.86, body, -0.04, 0.228, 0, g, 0.01);
	ctx.box(0.028, 0.09, W * 0.86, body, -0.03, 0.142, 0, g, 0.008);
	wheels(ctx, g, [-L * 0.3, L * 0.3], 0.06, W / 2 - 0.02);
	lights(ctx, g, L, 0.1, W * 0.32);
	if (taxi) ctx.box(0.07, 0.03, 0.12, ctx.glowMat('#fff3c4', 0.35), -0.04, 0.25, 0, g, 0.008);
	return g;
};

const bus = (ctx, { color = '#f4f1ec', stripe = '#3c6fb4' } = {}) => {
	const g = new Group(),
		{ glass, trim } = common(ctx),
		body = ctx.mat(color),
		L = 1.3,
		W = 0.42;
	ctx.box(L, 0.34, W, body, 0, 0.05, 0, g, 0.05);
	ctx.box(L + 0.008, 0.04, W + 0.008, ctx.mat(stripe), 0, 0.12, 0, g, 0.01);
	// Side windows split by pillars, a tall windshield, a lit route sign and a curbside door.
	ctx.box(L - 0.2, 0.13, W + 0.008, glass, -0.04, 0.2, 0, g, 0.01);
	for (let x = -L / 2 + 0.24; x < L / 2 - 0.2; x += 0.21)
		ctx.box(0.025, 0.13, W + 0.014, body, x, 0.2, 0, g, 0.005);
	ctx.box(0.012, 0.19, W * 0.84, glass, L / 2 + 0.002, 0.16, 0, g, 0.005);
	ctx.box(0.012, 0.04, W * 0.6, ctx.glowMat('#ffb347', 0.45), L / 2 + 0.004, 0.36, 0, g, 0.005);
	ctx.box(0.13, 0.24, 0.01, glass, L * 0.34, 0.07, W / 2 + 0.004, g, 0.005);
	ctx.box(0.36, 0.05, W * 0.6, ctx.mat('#d9d6d0'), -0.22, 0.39, 0, g, 0.02);
	[-1, 1].forEach((end) => ctx.box(0.03, 0.05, W * 0.96, trim, (end * L) / 2, 0.04, 0, g, 0.015));
	wheels(ctx, g, [-L * 0.3, L * 0.32], 0.075, W / 2 - 0.02);
	lights(ctx, g, L, 0.1, W * 0.36);
	return g;
};

// An L car: stainless body with a red stripe, five windows a side, some lit (ctx.rnd), the doors
// and the end windows in dark glass, and the trucks underneath. The body reflects the city's
// environment. Two of these make the train (world/traffic.js).
const lCar = (ctx) => {
	const g = new Group(),
		body = ctx.mat('#c4c9cf', {
			metalness: 0.55,
			roughness: 0.32,
			envMap: ctx.env,
			envMapIntensity: 0.9
		}),
		glass = ctx.mat('#232a3d', { roughness: 0.15, metalness: 0.3 }),
		stripe = ctx.mat('#b8323a');
	ctx.box(1.72, 0.5, 0.6, body, 0, 0.12, 0, g, 0.1);
	ctx.box(
		1.66,
		0.06,
		0.56,
		ctx.mat('#aeb3ba', { metalness: 0.5, roughness: 0.35 }),
		0,
		0.62,
		0,
		g,
		0.03
	);
	ctx.box(1.73, 0.05, 0.61, stripe, 0, 0.27, 0, g, 0.01);
	for (let k = 0; k < 5; k++) {
		const wx = -0.62 + k * 0.31;
		[-1, 1].forEach((sd) => {
			const w = new Mesh(
				new BoxGeometry(0.2, 0.15, 0.02),
				ctx.rnd() < 0.6 ? ctx.glowMat('#ffe8c4', 0.5) : glass
			);
			w.position.set(wx, 0.47, sd * 0.305);
			g.add(w);
		});
	}
	[-0.45, 0.45].forEach((ddx) =>
		[-1, 1].forEach((sd) => {
			const d = new Mesh(new BoxGeometry(0.2, 0.4, 0.015), glass);
			d.position.set(ddx, 0.36, sd * 0.304);
			g.add(d);
		})
	);
	[-1, 1].forEach((end) => {
		const f = new Mesh(new BoxGeometry(0.02, 0.2, 0.4), glass);
		f.position.set(end * 0.865, 0.47, 0);
		g.add(f);
	});
	ctx.box(1.4, 0.1, 0.45, ctx.mat('#2b2f38'), 0, 0.02, 0, g, 0.02);
	return g;
};

// Hull seen from above: square stern, curved bow at +x. Extruded upward to height h.
const hullGeo = (L, W, h, bow = 0.35) => {
	const s = new Shape(),
		hl = L / 2,
		hw = W / 2,
		bx = hl - L * bow;
	s.moveTo(-hl, -hw);
	s.lineTo(bx, -hw);
	s.quadraticCurveTo(hl, -hw, hl, 0);
	s.quadraticCurveTo(hl, hw, bx, hw);
	s.lineTo(-hl, hw);
	s.closePath();
	const geo = new ExtrudeGeometry(s, {
		depth: h,
		bevelEnabled: true,
		bevelThickness: 0.012,
		bevelSize: 0.012,
		bevelSegments: 2
	});
	return geo.rotateX(-Math.PI / 2);
};
const hull = (ctx, g, L, W, h, color, band, deck = null) => {
	g.add(shaded(new Mesh(hullGeo(L, W, h), ctx.mat(color))));
	const b = new Mesh(hullGeo(L, W, 0.03), ctx.mat(band));
	b.scale.set(1.03, 1, 1.06);
	g.add(b);
	if (deck) {
		const d = new Mesh(hullGeo(L * 0.86, W * 0.76, 0.006), ctx.mat(deck));
		d.position.set(-L * 0.02, h + 0.008, 0);
		g.add(d);
	}
};
const sheet = (pts, color) => {
	const sh = new Shape(pts.map(([x, y]) => new Vector2(x, y)));
	return shaded(
		new Mesh(
			new ShapeGeometry(sh),
			new MeshStandardMaterial({ color: C(color), side: DoubleSide, roughness: 0.9 })
		)
	);
};

const sailboat = (
	ctx,
	{
		hull: hullColor = '#f4f1ec',
		band = '#2f4f7a',
		deck = '#c9a27a',
		sail = '#fbf7ef',
		jib: jibColor = '#f2ece0'
	} = {}
) => {
	const g = new Group(),
		{ glass } = common(ctx),
		L = 0.62,
		W = 0.22,
		h = 0.08,
		mx = 0.06;
	hull(ctx, g, L, W, h, hullColor, band, deck);
	ctx.box(0.16, 0.05, W * 0.5, ctx.mat(hullColor), -0.06, h, 0, g, 0.02);
	[-1, 1].forEach((sd) =>
		ctx.box(0.08, 0.018, 0.006, glass, -0.06, h + 0.022, sd * W * 0.25, g, 0.003)
	);
	ctx.cyl(0.008, 0.01, 0.74, ctx.mat('#d6d2cc'), mx, h, 0, g, 6);
	const boom = ctx.cyl(0.006, 0.006, 0.28, ctx.mat('#d6d2cc'), 0, 0, 0, g, 5);
	boom.rotation.z = Math.PI / 2;
	boom.position.set(mx - 0.14, h + 0.1, 0);
	const main = sheet(
		[
			[0, 0],
			[0, 0.6],
			[-0.27, 0]
		],
		sail
	);
	main.position.set(mx - 0.005, h + 0.105, 0);
	g.add(main);
	const jib = sheet(
		[
			[0, 0.5],
			[L / 2 - mx - 0.03, 0],
			[0.02, 0]
		],
		jibColor
	);
	jib.position.set(mx + 0.01, h + 0.05, 0);
	g.add(jib);
	return g;
};

// Chicago architecture tour boat: enclosed lower deck, open upper deck with benches.
const tourBoat = (ctx, { color = '#f4f1ec', band = '#2a3f6e', trim = '#3c6fb4' } = {}) => {
	const g = new Group(),
		{ glass } = common(ctx),
		L = 0.95,
		W = 0.32,
		h = 0.09,
		white = ctx.mat(color),
		blue = ctx.mat(trim);
	hull(ctx, g, L, W, h, color, band);
	ctx.box(L * 0.66, 0.1, W * 0.84, white, -0.05, h, 0, g, 0.02);
	ctx.box(L * 0.62, 0.045, W * 0.85, glass, -0.05, h + 0.03, 0, g, 0.008);
	ctx.box(L * 0.68, 0.014, W * 0.88, blue, -0.05, h + 0.1, 0, g, 0.006);
	for (let x = -0.33; x < 0.18; x += 0.075)
		[-1, 1].forEach((sd) =>
			ctx.box(0.035, 0.03, W * 0.3, white, x, h + 0.114, sd * W * 0.2, g, 0.006)
		);
	[-1, 1].forEach((sd) =>
		ctx.box(L * 0.66, 0.03, 0.008, white, -0.05, h + 0.12, sd * W * 0.43, g, 0.003)
	);
	ctx.box(0.1, 0.075, W * 0.5, white, 0.24, h + 0.114, 0, g, 0.015);
	ctx.box(0.008, 0.035, W * 0.46, glass, 0.292, h + 0.15, 0, g, 0.003);
	return g;
};

// Chicago water taxi: yellow hull, cabin and roof, dark windows, a short open bow.
const waterTaxi = (ctx, { color = '#f2c94c', band = '#1d1f26', roof = '#f7dc7c' } = {}) => {
	const g = new Group(),
		{ glass } = common(ctx),
		L = 0.8,
		W = 0.28,
		h = 0.085,
		yellow = ctx.mat(color);
	hull(ctx, g, L, W, h, color, band);
	ctx.box(L * 0.6, 0.11, W * 0.82, yellow, -0.06, h, 0, g, 0.02);
	ctx.box(L * 0.58, 0.055, W * 0.83, glass, -0.06, h + 0.035, 0, g, 0.008);
	ctx.box(0.008, 0.06, W * 0.7, glass, L * 0.24 + 0.002, h + 0.035, 0, g, 0.003);
	ctx.box(L * 0.64, 0.02, W * 0.86, ctx.mat(roof), -0.06, h + 0.11, 0, g, 0.008);
	return g;
};

export { car, bus, lCar, sailboat, tourBoat, waterTaxi };
