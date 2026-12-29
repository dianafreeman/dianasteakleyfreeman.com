import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const P = {
	cream: '#E9DDC6',
	ink: '#22272c',
	walnut: '#4a3226',
	walnutLight: '#6b4a36',
	copper: '#6a8f92',
	brass: '#B98432',
	plum: '#86486a',
	plumDark: '#552c44',
	limestone: '#cbbda3',
	navy: '#30486f',
	terracotta: '#A34E34',
	terracottaDark: '#6f3323',
	brick: '#70362e',
	crimson: '#a8203a',
	brassDark: '#85591d',
	slate: ['#586075', '#636a7c', '#6a6a78', '#5c6579'],
	slateTrim: '#9297a6',
	skyline: '#3b4560',
	road: '#424859',
	walk: '#b5a999',
	lawn: '#6a7259',
	tree: '#4f6149',
	tree2: '#62704f',
	water: '#2f567e',
	paper: '#f7f3ec'
};
export const SANS = "'Instrument Sans'",
	SERIF = "'Fraunces Variable'";
export const BACK = -2.96,
	LEFT = -3.96;

let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const reseed = (n) => {
	seed = n;
};

const FINISH = {
	satin: { roughness: 0.58, clearcoat: 0.3, clearcoatRoughness: 0.5 },
	gloss: { roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25 },
	matte: { roughness: 0.95, clearcoat: 0 },
	water: { roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 },
	metal: { roughness: 0.34, metalness: 0.55, clearcoat: 0.4 }
};
const cache = new Map();
export const paint = (color, finish = 'satin') => {
	if (color.isMaterial) return color;
	const k = color + finish;
	if (!cache.has(k)) cache.set(k, new THREE.MeshPhysicalMaterial({ color, ...FINISH[finish] }));
	return cache.get(k);
};
export const glow = (color = '#ffb548', i = 1.35) =>
	new THREE.MeshStandardMaterial({
		color: '#5a3210',
		emissive: color,
		emissiveIntensity: i,
		roughness: 0.5
	});

export const put = (g, geo, m, x = 0, y = 0, z = 0) => {
	const o = new THREE.Mesh(geo, paint(m));
	o.position.set(x, y, z);
	o.castShadow = o.receiveShadow = true;
	g.add(o);
	return o;
};
export const grp = (g, x = 0, y = 0, z = 0, ry = 0, rx = 0) => {
	const o = new THREE.Group();
	o.position.set(x, y, z);
	o.rotation.set(rx, ry, 0);
	g.add(o);
	return o;
};
// Detail by size. The handoff drew every rounded box with 4 segments on each rounded edge (972
// triangles), every cylinder with 40 sides and every ball with 32 by 22, down to knobs and
// picture wire. A close-up brings an item to a few hundred pixels a unit, so a rounding stays
// rounded, with fewer segments the smaller it is, and small cylinders and balls get fewer sides
// (the city's, build/parts.js, are cut further: it is never seen this close).
const segments = (r) => (r < 0.03 ? 1 : r < 0.1 ? 2 : 3);
const sides = (r) => (r < 0.06 ? 16 : r < 0.2 ? 24 : 32);
// Same argument order as rbox() in the site: x and z are centered, y is the underside.
export const box = (g, w, h, d, m, x = 0, y = 0, z = 0, r = 0.05) => {
	const q = Math.min(r, w / 2.02, h / 2.02, d / 2.02);
	return put(
		g,
		q < 0.005 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, segments(q), q),
		m,
		x,
		y + h / 2,
		z
	);
};
// Cylinder with softened rims, y is the underside.
export const cyl = (g, rt, rb, h, m, x = 0, y = 0, z = 0, r = 0.03) => {
	const q = Math.min(r, h / 2.1, rt / 1.5, rb / 1.5),
		pts = [new THREE.Vector2(0.0001, 0)];
	for (let i = 0; i <= 5; i++) {
		const a = ((i / 5) * Math.PI) / 2;
		pts.push(new THREE.Vector2(rb - q + Math.sin(a) * q, q - Math.cos(a) * q));
	}
	for (let i = 0; i <= 5; i++) {
		const a = ((i / 5) * Math.PI) / 2;
		pts.push(new THREE.Vector2(rt - q + Math.cos(a) * q, h - q + Math.sin(a) * q));
	}
	pts.push(new THREE.Vector2(0.0001, h));
	return put(g, new THREE.LatheGeometry(pts, sides(Math.max(rt, rb))), m, x, y, z);
};
export const ball = (g, r, m, x, y, z) => {
	const s = sides(r);
	return put(g, new THREE.SphereGeometry(r, s, Math.round((s * 2) / 3)), m, x, y, z);
};
export const torus = (g, R, r, m, x, y, z, arc = Math.PI * 2) =>
	put(g, new THREE.TorusGeometry(R, r, 14, 48, arc), m, x, y, z);
export const tube = (g, pts, r, m) =>
	put(
		g,
		new THREE.TubeGeometry(
			new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))),
			48,
			r,
			10
		),
		m
	);

export const tex = (w, h, draw) => {
	const c = document.createElement('canvas');
	c.width = w * 2;
	c.height = h * 2;
	const g = c.getContext('2d');
	g.scale(2, 2);
	draw(g, w, h);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 16;
	return t;
};
export const wrap = (g, s, x, y, max, lh) => {
	let line = '';
	s.split(' ').forEach((w) => {
		const t = line ? `${line} ${w}` : w;
		if (g.measureText(t).width > max && line) {
			g.fillText(line, x, y);
			line = w;
			y += lh;
		} else line = t;
	});
	g.fillText(line, x, y);
	return y;
};
// Printed surface: lit like paper with a little self-light so it stays readable.
export const print = (g, w, h, t, x, y, z, { ry = 0, lit = 0.1 } = {}) => {
	const m = new THREE.MeshStandardMaterial({
		map: t,
		color: '#bdb6aa',
		emissive: '#ffffff',
		emissiveMap: t,
		emissiveIntensity: lit,
		roughness: 0.8,
		polygonOffset: true,
		polygonOffsetFactor: -2
	});
	const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
	o.position.set(x, y, z);
	o.rotation.y = ry;
	o.receiveShadow = true;
	g.add(o);
	return o;
};
export const sign = (
	text,
	{
		w = 520,
		h = 110,
		bg = P.ink,
		fg = '#f3f1ea',
		size = 54,
		font = SANS,
		weight = 700,
		sp = 4
	} = {}
) =>
	tex(w, h, (g, W, H) => {
		g.fillStyle = bg;
		g.fillRect(0, 0, W, H);
		g.fillStyle = fg;
		g.font = `${weight} ${size}px ${font}`;
		g.letterSpacing = `${sp}px`;
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.fillText(text, W / 2 + sp / 2, H / 2 + 2);
	});

const haloTex = (() => {
	let t;
	return () =>
		(t ||= tex(64, 64, (g) => {
			const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
			[
				[0, 1],
				[0.25, 0.62],
				[0.5, 0.27],
				[0.75, 0.07],
				[1, 0]
			].forEach(([a, o]) => r.addColorStop(a, `rgba(255,255,255,${o})`));
			g.fillStyle = r;
			g.fillRect(0, 0, 64, 64);
		}));
})();
export const halo = (g, s, x, y, z, o = 0.42) => {
	const p = new THREE.Sprite(
		new THREE.SpriteMaterial({
			map: haloTex(),
			color: '#ff8f2e',
			opacity: o,
			transparent: true,
			blending: THREE.AdditiveBlending,
			depthWrite: false
		})
	);
	p.scale.setScalar(s);
	p.userData.halo = true;
	p.position.set(x, y, z);
	g.add(p);
	return p;
};
export const pool = (g, x, y, z, i = 4, d = 5) => {
	const l = new THREE.PointLight('#ffa53c', i, d, 2);
	l.position.set(x, y, z);
	g.add(l);
	return l;
};
export const bulb = (g, r, x, y, z, { light = 0, dist = 5, h = 5 } = {}) => {
	const b = ball(g, r, glow('#ffcf80', 1.5), x, y, z);
	b.castShadow = false;
	halo(g, r * h, x, y, z);
	if (light) pool(g, x, y - r * 1.6, z, light, dist);
	return b;
};

// ---------- room shell: an open toy box on the city's walnut base ----------
export const shell = (g, wall, base, { cap = P.cream } = {}) => {
	box(g, 9.5, 0.5, 7.5, P.walnut, -0.1, -1.0, -0.1, 0.24);
	box(g, 8.9, 0.5, 6.9, '#3a3034', -0.1, -0.56, -0.1, 0.1);
	box(g, 8.62, 3.45, 0.36, wall, -0.1, 0, -3.14, 0.08);
	box(g, 0.36, 3.45, 6.62, wall, -4.14, 0, -0.01, 0.08);
	box(g, 8.86, 0.3, 0.62, cap, -0.1, 3.4, -3.14, 0.12);
	box(g, 0.62, 0.3, 6.86, cap, -4.14, 3.4, -0.01, 0.12);
	box(g, 8.2, 0.14, 0.14, cap, 0.06, 3.2, BACK + 0.06, 0.06);
	box(g, 0.14, 0.14, 6.2, cap, LEFT + 0.06, 3.2, 0.1, 0.06);
	box(g, 8.2, 0.3, 0.12, base, 0.06, 0, BACK + 0.05, 0.05);
	box(g, 0.12, 0.3, 6.2, base, LEFT + 0.05, 0, 0.1, 0.05);
};
export const planks = (g, tones, across = 11) => {
	const d = 6.36 / across;
	for (let r = 0; r < across; r++) {
		const cut = [2.4, 4.6, 3.3, 5.6][r % 4],
			z = -3.08 + d * (r + 0.5);
		[
			[-4.1, -4.1 + cut],
			[-4.1 + cut, 4.24]
		].forEach(([a, b], i) =>
			box(
				g,
				b - a - 0.012,
				0.12,
				d - 0.012,
				paint(tones[(r * 2 + i * 3) % tones.length]),
				(a + b) / 2,
				-0.12,
				z,
				0.025
			)
		);
	}
};
export const tiles = (g, tones, nx = 8, nz = 6, pick = (i, j) => (i + j) % tones.length) => {
	const w = 8.34 / nx,
		d = 6.36 / nz;
	for (let i = 0; i < nx; i++)
		for (let j = 0; j < nz; j++)
			box(
				g,
				w - 0.018,
				0.12,
				d - 0.018,
				paint(tones[pick(i, j)]),
				-4.1 + w * (i + 0.5),
				-0.12,
				-3.08 + d * (j + 0.5),
				0.03
			);
};
export const wainscot = (g, color, h = 0.95, cap = P.cream) => {
	box(g, 8.2, h, 0.09, color, 0.06, 0, BACK + 0.03, 0.02);
	box(g, 0.09, h, 6.2, color, LEFT + 0.03, 0, 0.1, 0.02);
	box(g, 8.2, 0.1, 0.17, cap, 0.06, h, BACK + 0.06, 0.04);
	box(g, 0.17, 0.1, 6.2, cap, LEFT + 0.06, h, 0.1, 0.04);
};

// The city outside, in the same paint: slate blocks, Willis and Hancock, amber windows.
const cityTex = (w, h, s = 11) =>
	tex(w, h, (g, W, H) => {
		reseed(s);
		const k = g.createLinearGradient(0, 0, 0, H);
		k.addColorStop(0, '#272d42');
		k.addColorStop(1, '#58617f');
		g.fillStyle = k;
		g.fillRect(0, 0, W, H);
		const b = (x, bw, bh, c) => {
			g.fillStyle = c;
			g.beginPath();
			g.roundRect(x, H - bh, bw, bh + 9, 4);
			g.fill();
			for (let yy = H - bh + 14; yy < H - 8; yy += 21)
				for (let xx = x + 8; xx < x + bw - 10; xx += 17) {
					const on = rnd() < 0.36;
					g.fillStyle = on ? '#ffb040' : '#2c3448';
					g.fillRect(xx, yy, 8, 11);
				}
		};
		const S = H / 300;
		b(W * 0.3, 46, 250 * S, '#3b4560');
		b(W * 0.3 + 34, 34, 200 * S, '#37405a');
		g.fillStyle = '#3b4560';
		const hx = W * 0.72;
		g.beginPath();
		g.moveTo(hx, H);
		g.lineTo(hx + 12, H - 235 * S);
		g.lineTo(hx + 46, H - 235 * S);
		g.lineTo(hx + 58, H);
		g.fill();
		g.strokeStyle = '#8f95a8';
		g.lineWidth = 2.5;
		g.beginPath();
		g.moveTo(hx + 5, H - 110 * S);
		g.lineTo(hx + 47, H - 230 * S);
		g.moveTo(hx + 53, H - 110 * S);
		g.lineTo(hx + 11, H - 230 * S);
		g.stroke();
		g.fillStyle = '#9aa0b2';
		[
			[W * 0.3 + 12, 250],
			[W * 0.3 + 28, 250],
			[hx + 20, 235],
			[hx + 36, 235]
		].forEach(([x, t]) => g.fillRect(x, H - (t + 36) * S, 3, 38 * S));
		for (let x = -14; x < W; x += 62)
			b(x, 56, (70 + rnd() * 75) * S, P.slate[Math.floor(rnd() * 4)]);
	});
const view = (w, h, s) =>
	new THREE.MeshBasicMaterial({ map: cityTex(Math.round(w * 220), Math.round(h * 220), s) });
// Square window in a group facing +z; cols x rows of panes.
export const windowAt = (
	parent,
	x,
	y,
	z,
	ry,
	w,
	h,
	{ cols = 2, rows = 2, frame = P.cream, s = 11, t = 0.15, bar = 0.07 } = {}
) => {
	const g = grp(parent, x, y, z, ry);
	const v = new THREE.Mesh(new THREE.PlaneGeometry(w, h), view(w, h, s));
	v.position.set(0, h / 2, 0.02);
	g.add(v);
	box(g, t, h + t * 2, 0.2, frame, -w / 2 - t / 2, -t, 0.04, 0.05);
	box(g, t, h + t * 2, 0.2, frame, w / 2 + t / 2, -t, 0.04, 0.05);
	box(g, w + t * 2.6, t, 0.24, frame, 0, h, 0.05, 0.05);
	box(g, w + t * 3.4, t, 0.36, frame, 0, -t, 0.1, 0.05);
	for (let i = 1; i < cols; i++)
		box(g, bar, h, 0.1, frame, -w / 2 + (w * i) / cols, 0, 0.05, 0.025);
	for (let i = 1; i < rows; i++)
		box(g, w, bar, 0.1, frame, 0, (h * i) / rows - bar / 2, 0.05, 0.025);
	return g;
};
export const archAt = (parent, x, y, z, ry, w, h, { s = 5, t = 0.17 } = {}) => {
	const g = grp(parent, x, y, z, ry),
		r = w / 2,
		sh = new THREE.Shape();
	sh.moveTo(-r, 0);
	sh.lineTo(r, 0);
	sh.lineTo(r, h);
	sh.absarc(0, h, r, 0, Math.PI);
	sh.lineTo(-r, 0);
	const geo = new THREE.ShapeGeometry(sh, 32),
		uv = geo.attributes.uv,
		pos = geo.attributes.position;
	for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + r) / w, pos.getY(i) / (h + r));
	const v = new THREE.Mesh(geo, view(w, h + r, s));
	v.position.z = 0.02;
	g.add(v);
	const o = new THREE.Shape();
	o.moveTo(-r - t, -t);
	o.lineTo(r + t, -t);
	o.lineTo(r + t, h);
	o.absarc(0, h, r + t, 0, Math.PI);
	o.lineTo(-r - t, -t);
	const hole = new THREE.Path();
	hole.moveTo(-r, 0);
	hole.lineTo(-r, h);
	hole.absarc(0, h, r, Math.PI, 0, true);
	hole.lineTo(r, 0);
	hole.lineTo(-r, 0);
	o.holes.push(hole);
	put(
		g,
		new THREE.ExtrudeGeometry(o, {
			depth: 0.1,
			bevelEnabled: true,
			bevelSize: 0.035,
			bevelThickness: 0.035,
			bevelSegments: 4,
			curveSegments: 32
		}),
		P.cream,
		0,
		0,
		0.01
	);
	box(g, 0.065, h + r, 0.08, P.cream, 0, 0, 0.05, 0.025);
	box(g, w, 0.065, 0.08, P.cream, 0, h * 0.62, 0.05, 0.025);
	box(g, w + 0.55, 0.14, 0.34, P.cream, 0, -t - 0.06, 0.12, 0.05);
	return g;
};

// ---------- shared toy furniture ----------
export const legs = (g, w, d, h, m, t = 0.1, x = 0, z = 0) =>
	[
		[-1, -1],
		[1, -1],
		[-1, 1],
		[1, 1]
	].forEach(([a, b]) =>
		box(g, t, h, t, m, x + a * (w / 2 - t * 0.8), 0, z + b * (d / 2 - t * 0.8), 0.03)
	);
export const chair = (parent, x, z, ry, m = P.walnutLight, seat = m) => {
	const g = grp(parent, x, 0, z, ry);
	legs(g, 0.52, 0.5, 0.42, m, 0.08);
	box(g, 0.54, 0.11, 0.52, seat, 0, 0.4, 0, 0.05);
	box(g, 0.54, 0.5, 0.1, seat, 0, 0.5, -0.22, 0.05);
	return g;
};
export const stool = (g, x, z, seat = P.brass) => {
	[0, 1, 2].forEach((k) => {
		const a = k * 2.094 + 0.4,
			l = cyl(g, 0.032, 0.032, 0.62, P.ink, x + Math.cos(a) * 0.15, 0, z + Math.sin(a) * 0.15);
		l.rotation.set(-Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12);
	});
	cyl(g, 0.23, 0.23, 0.11, seat, x, 0.58, z, 0.05);
};
export const plant = (g, x, z, s = 1, pot = P.terracotta) => {
	cyl(g, 0.25 * s, 0.18 * s, 0.38 * s, pot, x, 0, z, 0.04);
	cyl(g, 0.28 * s, 0.28 * s, 0.1 * s, pot, x, 0.32 * s, z, 0.04);
	[
		[0, 0.85, 0, 0.32, 0],
		[0.2, 0.66, 0.1, 0.25, 1],
		[-0.2, 0.68, 0.04, 0.24, 1],
		[0.02, 0.62, 0.2, 0.22, 0]
	].forEach(([dx, y, dz, r, k]) =>
		ball(g, r * s, paint(k ? P.tree2 : P.tree), x + dx * s, y * s, z + dz * s)
	);
};
export const mug = (g, x, y, z, m) => {
	cyl(g, 0.068, 0.06, 0.13, m, x, y, z, 0.02);
	torus(g, 0.04, 0.014, m, x + 0.075, y + 0.065, z);
};
export const frame = (parent, w, h, t, x, y, z, { m = P.cream, b = 0.07, ry = 0 } = {}) => {
	const g = grp(parent, x, y, z, ry);
	box(g, w + b * 2, h + b * 2, 0.1, m, 0, -h / 2 - b, 0.03, 0.04);
	box(g, w + 0.03, h + 0.03, 0.02, P.ink, 0, -h / 2 - 0.015, 0.076, 0.005);
	print(g, w, h, t, 0, 0, 0.09);
	return g;
};
export const plate = (g, text, w, x, y, z, ry = 0) => {
	const q = grp(g, x, y, z, ry);
	box(q, w, w * 0.2, 0.05, P.brass, 0, -w * 0.1, 0, 0.02);
	print(
		q,
		w * 0.92,
		w * 0.15,
		sign(text, { w: 420, h: 68, bg: P.brass, fg: '#2a1a10', size: 40, sp: 7 }),
		0,
		0,
		0.027
	);
};

// ---------- text that fits its box ----------
// Draws `text` wrapped inside a box whose top-left (or top-centre, with textAlign 'center') is x, y,
// shrinking from `size` until it fits, down to `min`. Returns the y just below the last line.
export const fit = (
	g,
	text,
	{ x, y, w, h, size, min = 14, weight = 600, family = SERIF, lh = 1.1 }
) => {
	const words = String(text ?? '')
		.split(/\s+/)
		.filter(Boolean);
	let s = size,
		lines = [];
	for (; ; s -= 2) {
		g.font = `${weight} ${s}px ${family}`;
		lines = [];
		let line = '';
		words.forEach((word) => {
			const t = line ? `${line} ${word}` : word;
			if (g.measureText(t).width > w && line) {
				lines.push(line);
				line = word;
			} else line = t;
		});
		lines.push(line);
		const fits = lines.length * s * lh <= h && lines.every((l) => g.measureText(l).width <= w);
		if (fits || s <= min) break;
	}
	lines.forEach((l, i) => g.fillText(l, x, y + s * 0.82 + i * s * lh));
	return y + lines.length * s * lh;
};
// One line, shrunk to fit `w`.
export const fitLine = (g, text, x, y, w, { size, min = 14, weight = 700, family = SANS }) => {
	let s = size;
	do {
		g.font = `${weight} ${s}px ${family}`;
		s -= 2;
	} while (g.measureText(text).width > w && s > min);
	g.fillText(text, x, y);
};

// ---------- content items ----------
// Every object you can open is a Group named `item:<id>` holding its content entry in userData.item.
// `face` is the direction the object faces in room space; the desktop close-up camera looks along it.
export const FACE = {
	back: [0, 0, 1],
	left: [1, 0, 0],
	desk: [0, 0.8, 1],
	leftDesk: [1, 0.8, 0.2]
};
export const itemRegistry = () => {
	const items = new Map();
	const item = (entry, parent, x = 0, y = 0, z = 0, { ry = 0, rx = 0, face = FACE.back } = {}) => {
		const g = grp(parent, x, y, z, ry, rx);
		if (!entry) return g;
		g.name = `item:${entry.id}`;
		g.userData.item = entry;
		g.userData.face = face;
		items.set(entry.id, [...(items.get(entry.id) ?? []), g]);
		return g;
	};
	return { items, item };
};
export const ofType = (content, ...types) => content.filter((e) => types.includes(e.type));
export const byId = (content, id) => content.find((e) => e.id === id);
