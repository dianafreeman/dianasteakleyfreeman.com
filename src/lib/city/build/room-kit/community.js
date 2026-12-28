import * as THREE from 'three';
import {
	P,
	BACK,
	LEFT,
	ball,
	box,
	bulb,
	byId,
	cyl,
	fit,
	fitLine,
	grp,
	ofType,
	paint,
	planks,
	plant,
	pool,
	print,
	put,
	shell,
	sign,
	tex,
	wainscot,
	windowAt
} from './kit.js';

export const MAX_ORGANIZATIONS = 12;
const LARGE_CARDS = 4; // up to this many cards stay large, in one row

// ---------- organizations and causes ----------
const KINDS = {
	cause: {
		hue: P.crimson,
		icon: (g) => {
			g.moveTo(0, 34);
			g.bezierCurveTo(-58, -4, -34, -46, 0, -18);
			g.bezierCurveTo(34, -46, 58, -4, 0, 34);
		}
	},
	community: {
		hue: P.navy,
		icon: (g) =>
			[-34, 0, 34].forEach((x) => {
				g.moveTo(x + 13, -18);
				g.arc(x, -18, 13, 0, 7);
				g.roundRect(x - 15, 0, 30, 34, 13);
			})
	},
	resource: {
		hue: P.copper,
		icon: (g) => {
			g.roundRect(-42, -32, 38, 64, 5);
			g.roundRect(4, -32, 38, 64, 5);
		}
	}
};
const kindOf = ({ kind }) => KINDS[kind] ?? KINDS.community;
// The banner over the board: sign()'s look, with the line shrunk to fit.
const banner = (text) =>
	tex(1150, 105, (g, W, H) => {
		g.fillStyle = P.navy;
		g.fillRect(0, 0, W, H);
		g.fillStyle = P.cream;
		g.letterSpacing = '1px';
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		fitLine(g, text, W / 2 + 0.5, H / 2 + 2, W - 70, { size: 76, min: 40 });
	});

const card = (entry, small) =>
	tex(420, 330, (g, w, h) => {
		const { hue, icon } = kindOf(entry);
		g.fillStyle = P.paper;
		g.fillRect(0, 0, w, h);
		g.fillStyle = hue;
		g.fillRect(0, 0, w, 120);
		g.save();
		g.translate(74, 62);
		g.scale(0.92, 0.92);
		g.fillStyle = P.cream;
		g.beginPath();
		icon(g);
		g.fill();
		g.restore();
		g.fillStyle = '#2a1a10';
		fit(g, entry.title, {
			x: 24,
			y: 142,
			w: w - 44,
			h: small ? 170 : 124,
			size: small ? 66 : 54,
			min: 22
		});
		if (!small && entry.meta) {
			g.fillStyle = '#6b5a4c';
			fitLine(g, entry.meta, 24, h - 24, w - 48, { size: 29 });
		}
	});

const TILTS = [0.03, -0.035, 0.022, -0.02, 0.035];
// Where each card goes: one row of large cards, or two rows of small ones, always centered.
const cardLayout = (count) => {
	const small = count > LARGE_CARDS,
		perRow = small ? Math.ceil(count / 2) : count;
	const pitch = small ? Math.min(1.08, 4.71 / perRow) : 1.18;
	return Array.from({ length: count }, (_, i) => {
		const row = Math.floor(i / perRow),
			inRow = Math.min(perRow, count - row * perRow);
		return {
			small,
			scale: small ? 0.655 : 0.98,
			x: ((i % perRow) - (inRow - 1) / 2) * pitch,
			y: small ? 2.03 - row * 0.64 : 1.71
		};
	});
};

const buildBoard = (g, { organizations, item }) => {
	const cx = 1.12,
		shown = organizations.slice(0, MAX_ORGANIZATIONS),
		places = cardLayout(shown.length);
	box(g, 5.0, 0.56, 0.1, P.navy, cx, 2.55, BACK + 0.06, 0.05);
	print(g, 4.8, 0.44, banner('Bring what you can. Take what you need'), cx, 2.83, BACK + 0.115, {
		lit: 0.14
	});
	box(g, 5.0, 1.56, 0.12, P.cream, cx, 0.93, BACK + 0.08, 0.06);
	box(g, 4.78, 1.34, 0.04, '#b5834f', cx, 1.04, BACK + 0.135, 0.02);
	shown.forEach((entry, i) => {
		const { small, scale, x, y } = places[i],
			p = item(entry, g, cx + x, y, BACK + 0.17);
		p.rotation.z = TILTS[i % TILTS.length];
		p.scale.setScalar(scale);
		box(p, 1.1, 0.87, 0.035, P.paper, 0, -0.435, 0, 0.012);
		print(p, 1.07, 0.84, card(entry, small), 0, 0, 0.02, { lit: 0.14 });
		ball(p, 0.052, paint(P.brass, 'gloss'), 0.12, 0.37, 0.05);
	});
};

// ---------- feedback: a voting booth and its ballot box ----------
// Lines to write on
const ballot = () =>
	tex(280, 360, (g, w, h) => {
		g.fillStyle = P.paper;
		g.fillRect(0, 0, w, h);
		g.fillStyle = P.navy;
		g.fillRect(0, 0, w, 44);
		g.fillStyle = 'rgba(42,26,16,.3)';
		for (let y = 78; y < h - 20; y += 40) g.fillRect(24, y, w - 48 - ((y / 2) % 3) * 24, 8);
	});
const form = (parent, x, y, z, ry) => {
	const p = grp(parent, x, y, z, ry);
	box(p, 0.36, 0.014, 0.46, P.paper, 0, 0, 0, 0.005);
	print(p, 0.35, 0.45, ballot(), 0, 0.017, 0).rotation.x = -Math.PI / 2;
};

const buildBooth = (g, { feedback, item }) => {
	const W = 1.36,
		label = feedback?.short ?? feedback?.title ?? '';
	const b = item(feedback, g, -2.36, 0, -2.36);
	// splayed folding legs
	[-1, 1].forEach((k) =>
		[-1, 1].forEach((d) => {
			cyl(
				b,
				0.034,
				0.034,
				1.04,
				paint(P.slateTrim, 'metal'),
				k * (W / 2 - 0.04),
				0,
				d * 0.42,
				0.01
			).rotation.x = -d * 0.24;
			ball(b, 0.05, P.ink, k * (W / 2 - 0.04), 0.045, d * 0.42);
		})
	);
	// desk, back panel, and side panels that slope down so the desk stays visible from the room's camera
	const t = grp(b, 0, 0.98, 0);
	box(t, W, 0.1, 0.84, P.cream, 0, 0, 0, 0.04);
	box(t, W, 0.86, 0.07, P.navy, 0, 0.08, -0.4, 0.03);
	const side = new THREE.Shape(
		[
			[-0.4, 0],
			[0.4, 0],
			[0.4, 0.3],
			[0.34, 0.38],
			[-0.32, 0.84],
			[-0.4, 0.84]
		].map(([x, y]) => new THREE.Vector2(x, y))
	);
	[-1, 1].forEach((k) => {
		const wing = new THREE.ExtrudeGeometry(side, {
			depth: 0.03,
			bevelEnabled: true,
			bevelSize: 0.022,
			bevelThickness: 0.018,
			bevelSegments: 4
		});
		put(t, wing, P.navy, k * (W / 2 + 0.02) + 0.015, 0.08, 0).rotation.y = -Math.PI / 2;
	});
	// the header, high enough that the side panels never cover it
	box(t, W + 0.14, 0.42, 0.14, P.cream, 0, 0.78, -0.38, 0.06);
	print(
		t,
		W - 0.02,
		0.3,
		sign(label, { bg: P.navy, fg: P.cream, w: 700, h: 157, size: 112, sp: 2 }),
		0,
		0.99,
		-0.307,
		{ lit: 0.22 }
	);
	form(t, -0.24, 0.102, 0.06, 0.08);
	form(t, 0.26, 0.102, 0.02, -0.12);
	cyl(t, 0.02, 0.02, 0.3, P.brass, 0.32, 0.125, 0.33, 0.006).rotation.set(0, 0.25, -Math.PI / 2);
	// the ballot box opens the same page
	const s = item(feedback, g, -3.47, 0, -1.35, { ry: 0.5 });
	cyl(s, 0.25, 0.29, 0.08, P.ink, 0, 0, 0, 0.03);
	cyl(s, 0.065, 0.065, 0.45, P.ink, 0, 0.05, 0);
	const x = grp(s, 0, 0.46, 0);
	x.scale.setScalar(0.95);
	box(x, 0.62, 0.5, 0.46, P.navy, 0, 0, 0, 0.07);
	box(x, 0.69, 0.09, 0.53, P.cream, 0, 0.48, 0, 0.04);
	box(x, 0.36, 0.02, 0.08, P.ink, 0, 0.562, 0.02, 0.008);
	box(x, 0.26, 0.24, 0.016, P.paper, 0.02, 0.5, 0.02, 0.005);
};

// ---------- scenery ----------
const buildGym = (g) => {
	shell(g, P.brass, P.brassDark);
	planks(g, ['#a67d55', '#9c744d', '#ad845b', '#a0784f'], 13);
	wainscot(g, P.navy, 0.85);
	const line = paint(P.crimson, 'matte');
	box(g, 7.3, 0.02, 0.09, line, 0.1, -0.008, 2.75, 0.004);
	box(g, 0.09, 0.02, 5.2, line, 3.75, -0.008, 0.2, 0.004);
	put(g, new THREE.RingGeometry(1.25, 1.34, 72), line, 0.55, 0.013, 1.05).rotation.x = -Math.PI / 2;
	windowAt(g, LEFT, 1.35, 1.35, Math.PI / 2, 2.5, 1.35, { cols: 3 });
	plant(g, -3.4, 2.75, 0.95, P.cream);
};

const buildDonationShelf = (g) => {
	const s = grp(g, 3.72, 0, -1.35, -Math.PI / 2),
		hues = [P.navy, P.crimson, P.copper, P.plum, P.cream, P.terracotta];
	[0.02, 0.5].forEach((y) => box(s, 1.5, 0.09, 0.55, P.walnutLight, 0, y, 0, 0.03));
	[-0.75, 0.75].forEach((x) => box(s, 0.1, 0.95, 0.55, P.walnutLight, x, 0, 0, 0.04));
	box(s, 1.6, 0.1, 0.6, P.walnutLight, 0, 0.92, 0, 0.04);
	box(s, 0.55, 0.3, 0.4, '#b5834f', -0.35, 0.12, 0, 0.03);
	box(s, 0.5, 0.26, 0.4, P.cream, 0.32, 0.12, 0, 0.03);
	for (let i = 0; i < 8; i++)
		box(s, 0.11, 0.26 + (i % 3) * 0.03, 0.34, hues[(i * 2) % 6], -0.55 + i * 0.125, 0.59, 0, 0.025);
};

const buildLamps = (g) => {
	const lamp = (x, y, z, dx, dz, light = 2.0) => {
		box(g, 0.2, 0.2, 0.2, P.ink, x, y - 0.1, z, 0.05);
		box(
			g,
			dx ? 0.3 : 0.07,
			0.07,
			dz ? 0.3 : 0.07,
			P.ink,
			x + dx * 0.14,
			y - 0.035,
			z + dz * 0.14,
			0.02
		);
		bulb(g, 0.17, x + dx * 0.32, y + 0.04, z + dz * 0.32, { light, dist: 4.5, h: 5 });
	};
	lamp(-2.36, 2.78, BACK + 0.05, 0, 1, 1.0); // dimmer, so it doesn't wash out the booth's sign
	lamp(3.85, 2.6, BACK + 0.05, 0, 1);
	lamp(LEFT + 0.05, 2.55, -0.2, 1, 0);
	pool(g, 0.6, 2.8, 1.0, 2.6, 5.5);
};

export const build = (g, { content, item }) => {
	buildGym(g);
	buildBooth(g, { feedback: byId(content, 'feedback'), item });
	buildBoard(g, { organizations: ofType(content, 'organization'), item });
	buildDonationShelf(g);
	buildLamps(g);
};
