import * as THREE from 'three';
import {
	BACK,
	ball,
	box,
	bulb,
	cyl,
	FACE,
	fit,
	glow,
	grp,
	LEFT,
	legs,
	mug,
	ofType,
	P,
	paint,
	plant,
	pool,
	print,
	put,
	SANS,
	shell,
	stool,
	tex,
	tiles,
	torus,
	tube,
	windowAt
} from './kit.js';

// Every project is the same object: a workbench with a monitor. Only the name and accent colour change.
const ACCENT = ['#E8B865', P.copper, '#c96a4c', '#b98aa6', '#7f9cc9', '#d8c7a6'];
const screen = (t, c, i) =>
	tex(480, 300, (g, w, h) => {
		g.fillStyle = '#1b2440';
		g.fillRect(0, 0, w, h);
		g.fillStyle = c;
		g.fillRect(0, 0, w, 20);
		g.fillStyle = P.cream;
		fit(g, t, {
			x: 28,
			y: 44,
			w: w - 56,
			h: 104,
			size: 76,
			min: 26,
			weight: 700,
			family: SANS,
			lh: 1.05
		});
		[0, 1, 2].forEach((r) => {
			g.fillStyle = '#36426a';
			g.beginPath();
			g.roundRect(28, 162 + r * 42, w - 56, 24, 8);
			g.fill();
			g.fillStyle = r === i % 3 ? c : '#5f6d98';
			g.beginPath();
			g.roundRect(28, 162 + r * 42, 110 + ((r * 97 + i * 61) % 230), 24, 8);
			g.fill();
		});
	});
const bench = (p, x, z, i, e, item) => {
	const d = item(e, p, x, 0, z, { face: FACE.desk });
	box(d, 1.95, 0.14, 0.95, P.walnutLight, 0, 0.82, 0, 0.05);
	legs(d, 1.85, 0.88, 0.84, P.ink, 0.12);
	box(d, 1.6, 0.08, 0.7, P.walnut, 0, 0.26, 0, 0.03);
	box(d, 1.28, 0.86, 0.12, P.ink, 0, 1.1, -0.2, 0.05);
	box(d, 0.14, 0.22, 0.1, P.ink, 0, 0.94, -0.22, 0.03);
	box(d, 0.5, 0.05, 0.28, P.ink, 0, 0.955, -0.18, 0.02);
	print(d, 1.16, 0.725, screen(e.title, ACCENT[i % ACCENT.length], i), 0, 1.53, -0.136, {
		lit: 0.75
	});
	box(d, 0.62, 0.05, 0.22, P.cream, 0, 0.955, 0.2, 0.02);
	mug(d, 0.72, 0.955, 0.1, [P.crimson, P.navy, P.copper][i % 3]);
	stool(d, 0.15, 0.85);
};

export const build = (g, { content, item }) => {
	const projects = ofType(content, 'project').slice(0, 6),
		n = projects.length;
	shell(g, P.terracotta, P.terracottaDark);
	tiles(g, ['#545d72', '#5c6579', '#586075', '#4f586c'], 6, 4, (i, j) => (i * 3 + j) % 4);
	// timber beams, factory window
	box(g, 8.3, 0.34, 0.36, P.walnutLight, 0.06, 2.95, BACK + 0.16, 0.06);
	box(g, 0.36, 0.34, 6.3, P.walnutLight, LEFT + 0.16, 2.95, 0.1, 0.06);
	[-3.5, 4.0].forEach((x) => box(g, 0.34, 2.96, 0.34, P.walnutLight, x, 0, BACK + 0.15, 0.06));
	windowAt(g, 1.35, 1.0, BACK, 0, 4.1, 1.7, { cols: 5, rows: 3, t: 0.17 });
	// server rack
	const rk = grp(g, -2.72, 0, BACK + 0.5);
	box(rk, 0.95, 2.25, 0.85, P.ink, 0, 0, 0, 0.08);
	for (let i = 0; i < 6; i++) {
		box(rk, 0.78, 0.24, 0.07, '#3b414b', 0, 0.22 + i * 0.32, 0.41, 0.03);
		ball(rk, 0.04, glow(i % 3 ? '#ffb548' : '#ff7a4a', 1.6), -0.27, 0.34 + i * 0.32, 0.45);
		ball(rk, 0.04, glow('#ffb548', i % 2 ? 1.6 : 0.1), -0.14, 0.34 + i * 0.32, 0.45);
	}
	// system whiteboard, pegboard
	const wl = grp(g, LEFT, 0, 0, Math.PI / 2);
	windowAt(wl, -1.45, 1.15, 0, 0, 2.1, 1.5, { cols: 3, rows: 3, t: 0.17, s: 23 });
	const pb = grp(wl, 1.25, 1.1, 0.05);
	box(pb, 1.9, 1.55, 0.09, '#b58a5c', 0, 0, 0, 0.05);
	for (let i = 0; i < 9; i++)
		for (let j = 0; j < 7; j++)
			cyl(
				pb,
				0.015,
				0.015,
				0.01,
				'#7a5a3c',
				-0.8 + i * 0.2,
				0.18 + j * 0.2,
				0.048,
				0.002
			).rotation.x = Math.PI / 2;
	// hammer, screwdrivers, wrench, tape
	box(pb, 0.085, 0.72, 0.08, P.walnut, -0.62, 0.46, 0.1, 0.03);
	box(pb, 0.38, 0.16, 0.14, P.slateTrim, -0.62, 1.14, 0.1, 0.05);
	[P.crimson, P.navy].forEach((c, i) => {
		const x = -0.14 + i * 0.28;
		cyl(pb, 0.065, 0.055, 0.32, paint(c, 'gloss'), x, 0.92, 0.11);
		cyl(pb, 0.022, 0.022, 0.36, paint(P.slateTrim, 'metal'), x, 0.58, 0.11);
	});
	torus(pb, 0.17, 0.065, P.brass, 0.58, 1.08, 0.11);
	box(pb, 0.52, 0.11, 0.06, P.ink, 0.5, 0.48, 0.09, 0.025);
	[0.32, 0.68].forEach((x) => box(pb, 0.09, 0.24, 0.07, P.ink, x, 0.41, 0.1, 0.03));
	// one workbench per project: a single row up to three, two rows up to six
	const two = n > 3;
	for (let i = 0; i < n; i++) {
		const row = Math.floor(i / 3),
			inRow = Math.min(3, n - row * 3),
			mid = two ? 0.1 : 0.3;
		bench(
			g,
			mid + ((i % 3) - (inRow - 1) / 2) * 2.5,
			two ? -1.35 + row * 2.55 : -0.55,
			i,
			projects[i],
			item
		);
	}
	// loose scenery fills the front only while there is room for it
	if (!two) {
		const cr = grp(g, 2.2, 0, 2.45, -0.3);
		box(cr, 0.95, 0.6, 0.75, '#80604a', 0, 0, 0, 0.05);
		[0.06, 0.4].forEach((y) => box(cr, 1.0, 0.13, 0.8, P.walnutLight, 0, y, 0, 0.04));
		box(cr, 0.55, 0.36, 0.5, P.copper, -0.08, 0.6, 0, 0.05);
		plant(g, 3.6, 2.5, 0.95, P.cream);
	}
	const re = grp(g, -3.35, 0, two ? 2.75 : 2.2, 0.6);
	[-0.22, 0.22].forEach((x) => {
		const c = cyl(re, 0.42, 0.42, 0.1, P.walnutLight, x - 0.05, 0.42, 0, 0.03);
		c.rotation.z = -Math.PI / 2;
	});
	const cc = cyl(re, 0.28, 0.28, 0.4, P.navy, -0.2, 0.42, 0);
	cc.rotation.z = -Math.PI / 2;
	// gooseneck wall lamps, so nothing hangs in front of the work
	const neck = (p, x) => {
		const n = grp(p, x, 2.98, 0.3);
		tube(
			n,
			[
				[0, 0.1, -0.25],
				[0, 0.24, -0.02],
				[0, 0.22, 0.3],
				[0, 0.02, 0.42]
			],
			0.028,
			P.ink
		);
		const c = put(
			n,
			new THREE.CylinderGeometry(0.07, 0.25, 0.2, 36, 1, true),
			P.ink,
			0,
			-0.06,
			0.43
		);
		c.material = c.material.clone();
		c.material.side = THREE.DoubleSide;
		bulb(n, 0.1, 0, -0.17, 0.43, { light: 1.5, dist: 4, h: 8 });
	};
	const bw = grp(g, 0, 0, BACK);
	[-1.35, 1.35, 3.1].forEach((x) => neck(bw, x));
	pool(g, LEFT + 1.5, 2.6, 0.6, 1.2, 3.5);
	pool(g, 0.6, 2.4, 1.6, 1.6, 4);
};
