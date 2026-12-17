import {
	BoxGeometry,
	CanvasTexture,
	Color,
	DoubleSide,
	Group,
	Mesh,
	MeshBasicMaterial,
	PlaneGeometry,
	PointLight,
	RingGeometry,
	SRGBColorSpace,
	SphereGeometry
} from '../core/three.js';
import { DOORS } from '../look.js';
import { C, V } from '../core/env.js';
import { texFor } from '../core/materials.js';
import { listWindows } from '../core/windows.js';
import { SANS, labelTex, plaque, spaced } from '../core/labels.js';
import { onBoard, roofMat, twoflat, waterTower } from './kit.js';
import { cityHall, library } from './landmarks.js';
import { chicagoFlag } from './street.js';
import { facing } from '../content/places.js';

// The places that can be clicked. building(ctx, c) builds one from its entry in
// content/places.json (kind, footprint, height, color, which way it faces), with its own copies
// of its materials (ctx.own), places it on the board, and returns its parts without adding them
// to the scene (world/places.js does). c.style, when the entry has one, overrides the colors a
// kind is otherwise built with (STYLE below lists them with the values the city uses); the
// Storybook variants in dev/variants.js try new ones there first. The parts the city moves or reads later: the group g, the
// door's hinge, the hover ring, the construction lot shown while a place isn't open, the sign,
// points for the door, the door light and the label, the turn it faces (ry), and out, which
// turns an offset from it the same way.
const UP = V(0, 1, 0);
const turn = (v, ry) => v.clone().applyAxisAngle(UP, ry);

// The colors a place's parts are built with unless its entry's style says otherwise. The door's
// own color is DOORS[id] in look.js. twoflat also takes trim, base and roof (build/kit.js).
const STYLE = {
	surround: '#e6ddcd', // the door's stone surround and step
	transom: '#ffd9a0', // the lit glass over the door
	sconce: '#ffd79a', // the lamps beside it
	knob: '#c9b07a',
	plate: '#c98a4a', // Home's name plate, light to dark
	plateDark: '#6e4426',
	doorLight: '#ffc977' // the glow behind the door and Home's porch light
};

const facingSouth = (ctx, c) => {
	const g = onBoard(new Group());
	g.userData.content = c.id;
	const { w, d, h } = c,
		m = ctx.mat(c.color, { tex: texFor(c.color) });
	const st = { ...STYLE, ...c.style };
	let sign = null,
		top = null, // the label's height, when the builder says
		front = d / 2; // how far out the front the door stands on is
	if (c.kind === 'twoflat') {
		g.add(
			twoflat(ctx, {
				w,
				d,
				h,
				color: c.color,
				litP: 1,
				trim: st.trim,
				base: st.base,
				roof: st.roof
			})
		);
	} else if (c.kind === 'loft') {
		ctx.box(w, h, d, m, 0, 0.14, 0, g, 0.07);
		ctx.box(w + 0.12, 0.14, d + 0.12, ctx.mat('#8f4d42'), 0, 0.14 + h - 0.06, 0, g, 0.04);
		listWindows(ctx, g, {
			w,
			d,
			h,
			sx: 0.32,
			sy: 0.38,
			gx: 0.6,
			gy: 0.75,
			skipFront: true,
			litP: 0.7,
			top: 1.0
		});
		const tower = waterTower(ctx);
		tower.position.set(w * 0.22, 0.14 + h + 0.08, -d * 0.15);
		g.add(tower);
		const tex = labelTex(640, 170, (g2, W, H) => {
			g2.fillStyle = 'rgba(236,224,198,.9)';
			g2.fillRect(8, 8, W - 16, 10);
			g2.fillRect(8, H - 18, W - 16, 10);
			g2.fillStyle = 'rgba(240,228,204,.94)';
			g2.font = `800 104px ${SANS}`;
			g2.textBaseline = 'middle';
			spaced(g2, 'WORKSHOP', W / 2, H / 2 + 4, 10);
		});
		sign = plaque(
			g,
			tex,
			w - 0.5,
			((w - 0.5) * 170) / 640,
			0,
			0.14 + h - 0.62,
			d / 2 + 0.012,
			0.95
		);
	} else if (c.kind === 'library') {
		({ sign, top, front } = library(ctx, g, { w, d, h, door: true }));
	} else if (c.kind === 'theater') {
		ctx.box(w, h, d, m, 0, 0.14, 0, g, 0.07);
		const fz = d / 2,
			stone = ctx.mat('#e6ddcd', { tex: 'stone' });
		ctx.box(w + 0.1, 0.45, 0.3, stone, 0, 0.14 + h - 0.1, fz - 0.1, g, 0.04);
		ctx.box(w + 0.14, 0.14, d + 0.14, stone, 0, 0.14 + h - 0.06, 0, g, 0.04);
		[-1.2, -0.45, 0.45, 1.2].forEach((dx) =>
			ctx.box(0.16, h - 1.4, 0.08, stone, dx, 1.62, fz + 0.02, g, 0.02)
		);
		ctx.box(1.0, 1.25, 0.06, stone, 0, 1.72, fz + 0.03, g, 0.02);
		const win = new Mesh(new BoxGeometry(0.82, 1.08, 0.02), ctx.glowMat('#ffcf87', 0.2));
		win.position.set(0, 2.32, fz + 0.065);
		g.add(win);
		for (let i = 1; i < 4; i++)
			ctx.box(0.03, 1.08, 0.03, stone, -0.41 + i * 0.205, 1.78, fz + 0.08, g, 0.005);
		ctx.box(0.82, 0.03, 0.03, stone, 0, 2.5, fz + 0.08, g, 0.005);
		ctx.box(w - 0.1, 0.42, 0.62, ctx.mat('#2a1d2c'), 0, 1.18, fz + 0.31, g, 0.04);
		const bulbs = ctx.glowMat('#fff0c4', 2.2);
		[1.2, 1.6].forEach((by) => {
			for (let i = 0; i < 13; i++) {
				const b = new Mesh(new SphereGeometry(0.03, 6, 5), bulbs);
				b.position.set(-(w - 0.3) / 2 + (i * (w - 0.3)) / 12, by, fz + 0.63);
				g.add(b);
			}
		});
		const board = labelTex(800, 110, (g2, W, H) => {
			g2.fillStyle = '#f6efe0';
			g2.fillRect(0, 0, W, H);
			g2.fillStyle = '#b8323a';
			g2.fillRect(0, 0, W, 10);
			g2.fillRect(0, H - 10, W, 10);
			g2.fillStyle = '#16181d';
			g2.font = `800 54px ${SANS}`;
			g2.textBaseline = 'middle';
			spaced(g2, 'TALKS & PRESENTATIONS', W / 2, H / 2 + 2, 6);
		});
		plaque(g, board, w - 0.5, ((w - 0.5) * 110) / 800, 0, 1.4, fz + 0.625, 1.25);
		[-0.62, 0.62].forEach((dx) => {
			const gd = new Mesh(new BoxGeometry(0.36, 0.7, 0.02), ctx.glowMat('#ffd9a0', 0.25));
			gd.position.set(dx, 0.5, fz + 0.012);
			g.add(gd);
		});
		listWindows(ctx, g, { w, d, h, skipFront: true, skipAt: 0, skipH: 4 });
	} else if (c.kind === 'community') {
		ctx.box(w, h, d, m, 0, 0.14, 0, g, 0.06);
		ctx.box(w + 0.12, 0.22, d + 0.12, ctx.mat('#b08a66'), 0, 0.14 + h - 0.1, 0, g, 0.03);
		ctx.box(w - 0.04, 0.03, d - 0.04, roofMat(ctx), 0, 0.14 + h + 0.12, 0, g, 0.01);
		listWindows(ctx, g, {
			w,
			d,
			h,
			sx: 0.36,
			sy: 0.4,
			gx: 0.48,
			gy: 0.75,
			skipFront: true,
			skipAt: 0,
			skipH: 1.7,
			litP: 0.9,
			top: 0.4
		});
		const fz = d / 2;
		ctx.box(1.4, 0.24, 0.6, ctx.mat('#22304a'), 0, 1.2, fz + 0.3, g, 0.03);
		[-0.62, 0.62].forEach((dx) =>
			ctx.cyl(0.025, 0.025, 1.06, ctx.mat('#2f3346'), dx, 0.14, fz + 0.55, g, 6)
		);
		const tex = labelTex(760, 120, (g2, W, H) => {
			g2.fillStyle = '#22304a';
			g2.fillRect(0, 0, W, H);
			g2.fillStyle = '#ffffff';
			g2.font = `700 64px ${SANS}`;
			g2.textBaseline = 'middle';
			spaced(g2, 'COMMUNITY CENTER', W / 2, H / 2 + 3, 4);
		});
		sign = plaque(g, tex, 1.34, (1.34 * 120) / 760, 0, 1.32, fz + 0.605, 1.05);
		const pole = chicagoFlag(ctx);
		pole.position.set(w / 2 - 0.15, 0.14 + h, d / 2 - 0.2);
		g.add(pole);
		g.userData.flag = pole.userData.flag;
	} else if (c.kind === 'services') {
		({ sign, top, front } = cityHall(ctx, g, { w, d, h, door: true }));
	}
	// The working door: a stone surround, a lit transom (or Home's name plate), sconces, steps, and
	// the door itself on a hinge the city swings open.
	const doorX =
		c.kind === 'gallery' || c.kind === 'coffee'
			? -w / 2 + 0.3
			: -(c.kind === 'twoflat' ? w * 0.25 : 0);
	const doorZ = front + 0.02;
	const doorY = c.kind === 'twoflat' ? 0.6 : c.kind === 'services' ? 0.24 : 0.14;
	const doorHex = st.door || DOORS[c.id] || DOORS.default;
	const stoneM = ctx.mat(st.surround, { tex: 'stone' }),
		dcol = ctx.mat(doorHex, { roughness: 0.5 }),
		panelM = ctx.mat(doorHex, { roughness: 0.4 });
	const glow = new Mesh(new BoxGeometry(0.42, 0.72, 0.02), ctx.glowMat(st.doorLight, 0.25));
	glow.position.set(doorX, doorY + 0.36, doorZ - 0.005);
	g.add(glow);
	ctx.box(0.1, 0.96, 0.09, stoneM, doorX - 0.27, doorY, doorZ + 0.03, g, 0.02);
	ctx.box(0.1, 0.96, 0.09, stoneM, doorX + 0.27, doorY, doorZ + 0.03, g, 0.02);
	ctx.box(0.68, 0.1, 0.11, stoneM, doorX, doorY + 0.94, doorZ + 0.04, g, 0.02);
	if (c.kind === 'twoflat') {
		const tt = labelTex(420, 140, (g2, W, H) => {
			const gr = g2.createRadialGradient(W / 2, H * 0.7, 10, W / 2, H * 0.7, W * 0.6);
			gr.addColorStop(0, st.plate);
			gr.addColorStop(1, st.plateDark);
			g2.fillStyle = gr;
			g2.fillRect(0, 0, W, H);
			g2.fillStyle = 'rgba(255,236,200,.95)';
			g2.font = `500 50px ${SANS}`;
			g2.textBaseline = 'middle';
			spaced(g2, 'DIANA', W / 2, H / 2 + 2, 22);
			g2.fillStyle = 'rgba(30,18,10,.55)';
			g2.fillRect(0, 0, W, 6);
			g2.fillRect(0, H - 6, W, 6);
		});
		sign = plaque(g, tt, 0.42, 0.14, doorX, doorY + 0.82, doorZ + 0.032, 1.0);
	} else {
		const transom = new Mesh(new BoxGeometry(0.42, 0.14, 0.02), ctx.glowMat(st.transom, 0.35));
		transom.position.set(doorX, doorY + 0.82, doorZ + 0.02);
		g.add(transom);
	}
	ctx.box(0.44, 0.03, 0.05, stoneM, doorX, doorY + 0.735, doorZ + 0.03, g, 0.01);
	if (c.kind !== 'twoflat' && c.kind !== 'services') {
		ctx.box(0.8, 0.07, 0.32, stoneM, doorX, 0.14, doorZ + 0.17, g, 0.02);
		ctx.box(0.66, 0.06, 0.2, stoneM, doorX, 0.21, doorZ + 0.1, g, 0.02);
	}
	if (c.kind === 'loft')
		ctx.box(0.86, 0.06, 0.42, ctx.mat('#2f3346'), doorX, doorY + 1.08, doorZ + 0.2, g, 0.02);
	[-0.42, 0.42].forEach((dx) => {
		ctx.box(0.04, 0.04, 0.1, ctx.mat('#2f3346'), doorX + dx, doorY + 0.62, doorZ + 0.05, g, 0.01);
		const sc = new Mesh(new SphereGeometry(0.045, 10, 8), ctx.glowMat(st.sconce, 1.4));
		sc.position.set(doorX + dx, doorY + 0.62, doorZ + 0.12);
		g.add(sc);
	});
	const hinge = new Group();
	hinge.position.set(doorX - 0.21, doorY, doorZ + 0.02);
	g.add(hinge);
	const door = new Mesh(ctx.rgeo(0.42, 0.72, 0.04, 0.012), dcol);
	door.position.set(0.21, 0.36, 0);
	door.castShadow = true;
	hinge.add(door);
	[0.52, 0.2].forEach((py) => {
		const pn = new Mesh(ctx.rgeo(0.3, 0.22, 0.02, 0.01), panelM);
		pn.position.set(0.21, py, 0.025);
		hinge.add(pn);
	});
	const knob = new Mesh(
		new SphereGeometry(0.022, 10, 8),
		ctx.mat(st.knob, { metalness: 0.8, roughness: 0.3 })
	);
	knob.position.set(0.36, 0.36, 0.04);
	hinge.add(knob);
	if (c.kind === 'twoflat') {
		const pl = new PointLight(C(st.doorLight), 0.25, 2.6, 2);
		pl.position.set(doorX, doorY + 1.15, doorZ + 0.35);
		g.add(pl);
	}
	const ring = new Mesh(
		new RingGeometry(Math.max(w, d) * 0.72, Math.max(w, d) * 0.72 + 0.1, 48),
		new MeshBasicMaterial({
			color: C('#ffd79a'),
			transparent: true,
			opacity: 0,
			side: DoubleSide
		})
	);
	ring.rotation.x = -Math.PI / 2;
	ring.position.set(0, 0.17, 0);
	g.add(ring);
	// The fenced lot that stands in for a place that isn't open yet.
	const lot = new Group();
	ctx.box(w + 0.2, 0.04, d + 0.2, ctx.mat('#9a8f86'), 0, 0.14, 0, lot, 0.03);
	for (let i = 0; i <= 6; i++) {
		const t = i / 6;
		ctx.box(
			0.04,
			0.35,
			0.04,
			ctx.mat('#d9844e'),
			-(w + 0.2) / 2 + t * (w + 0.2),
			0.14,
			(d + 0.2) / 2,
			lot,
			0.01
		);
	}
	ctx.box(w + 0.2, 0.04, 0.03, ctx.mat('#d9844e'), 0, 0.42, (d + 0.2) / 2, lot, 0.01);
	const labelY = top ?? 0.14 + h + (c.kind === 'loft' ? 1.6 : c.kind === 'community' ? 1.5 : 0.45);
	return {
		c,
		g,
		hinge,
		ring,
		lot,
		sign,
		local: {
			door: V(doorX, doorY + 0.4, doorZ),
			doorLightAt: V(doorX, doorY + 0.5, doorZ + 0.4),
			top: V(0, labelY, 0)
		}
	};
};
// Builds the place facing south at the origin, then places it where it stands and turned the way
// it faces (content/places.js). The door, door light and label points come back in world space.
const building = (ctx, c) => {
	const own = ctx.own(),
		k = facingSouth(own, c),
		ry = facing(c),
		at = { x: c.x, z: c.z, ry };
	own.place(k.g, at);
	own.place(k.lot, at);
	Object.entries(k.local).forEach(([name, p]) => {
		k[name] = k.g.localToWorld(p.clone());
	});
	delete k.local;
	k.ry = ry;
	// An offset from the place given as if it faced south (+z out of its front), turned with it.
	// Facing east or west, the side it leans to is chosen so it stays south, where the camera looks
	// from.
	k.out = (v) => {
		const o = turn(v, ry);
		return o.z < 0 && v.x ? turn(V(-v.x, v.y, v.z), ry) : o;
	};
	return k;
};

// The theatre's blade sign: neon letters stacked down both faces, ringed with bulbs. Built at the
// origin, hanging from y = 0 at its middle; world/signs.js hangs it at the building's front right
// corner and flashes its bulbs.
const neonTex = (word, col) => {
	const n = word.length,
		c = document.createElement('canvas');
	c.width = 160;
	c.height = 128 * n + 64;
	const g = c.getContext('2d');
	g.lineJoin = 'round';
	g.lineCap = 'round';
	const border = () => {
		g.beginPath();
		if (g.roundRect) g.roundRect(14, 14, c.width - 28, c.height - 28, 22);
		else g.rect(14, 14, c.width - 28, c.height - 28);
		g.stroke();
	};
	g.font = `800 100px 'Instrument Sans', system-ui, sans-serif`;
	g.textAlign = 'center';
	g.textBaseline = 'middle';
	const pass = (w, colr, blur) => {
		g.shadowColor = col;
		g.shadowBlur = blur;
		g.lineWidth = w;
		g.strokeStyle = colr;
		border();
		[...word].forEach((ch, i) => g.strokeText(ch, c.width / 2, 32 + 64 + i * 128));
	};
	pass(12, col, 22);
	pass(5, '#ffffff', 0);
	const t = new CanvasTexture(c);
	t.colorSpace = SRGBColorSpace;
	t.anisotropy = 8;
	return t;
};
// The bulbs' lit and dark materials and their geometry, shared by the signs that flash them.
const bulbMats = (ctx) =>
	ctx.once('bulbs', () => ({
		on: new MeshBasicMaterial({ color: new Color(2.4, 1.9, 1.25) }),
		off: new MeshBasicMaterial({ color: C('#5a4a3a') }),
		geo: new SphereGeometry(0.026, 8, 6)
	}));
const theatreSign = (ctx, { word = 'THEATRE', color = '#ff5a78' } = {}) => {
	const n = word.length;
	const H = n * 0.3 + 0.2,
		Wd = 0.46,
		T = 0.12;
	const g = new Group(),
		{ on, geo } = bulbMats(ctx);
	ctx.box(Wd, H, T, ctx.mat('#2a1d2c'), 0, -H / 2, 0, g, 0.04);
	ctx.box(Wd + 0.1, 0.08, T + 0.06, ctx.mat('#3a2c3c'), 0, H / 2, 0, g, 0.02);
	ctx.box(Wd + 0.06, 0.06, T + 0.04, ctx.mat('#3a2c3c'), 0, -H / 2 - 0.06, 0, g, 0.02);
	const tex = neonTex(word, color);
	const neon = new MeshBasicMaterial({
		map: tex,
		color: new Color(2, 2, 2),
		transparent: true,
		depthWrite: false,
		polygonOffset: true,
		polygonOffsetFactor: -3,
		polygonOffsetUnits: -3
	});
	[1, -1].forEach((side) => {
		const f = new Mesh(new PlaneGeometry(Wd - 0.04, H - 0.04), neon);
		f.position.z = side * (T / 2 + 0.004);
		if (side < 0) f.rotation.y = Math.PI;
		g.add(f);
	});
	const bulbs = [];
	for (let y = -H / 2 + 0.08; y <= H / 2 - 0.06; y += 0.14)
		[-1, 1].forEach((sx) => {
			const b = new Mesh(geo, on);
			b.position.set(sx * (Wd / 2 + 0.03), y, 0);
			g.add(b);
			bulbs.push(b);
		});
	[H / 2 - 0.25, -H / 2 + 0.25].forEach((y) =>
		ctx.box(0.05, 0.05, 0.3, ctx.mat('#2f3346'), 0, y, -T / 2 - 0.14, g, 0.01)
	);
	const glowL = new PointLight(C(color), 0.55, 3.2, 2);
	glowL.position.set(0, 0, 0.45);
	g.add(glowL);
	return { g, neon, bulbs, glowL, H };
};
// Where the theatre's sign hangs: off its front right corner, turned to be read from the street.
const signPose = (c, H) => ({
	x: c.x + c.w / 2 + 0.2,
	y: 1.75 + H / 2,
	z: c.z + c.d / 2 + 0.2,
	ry: Math.PI / 4
});

export { STYLE, building, neonTex, bulbMats, theatreSign, signPose };
