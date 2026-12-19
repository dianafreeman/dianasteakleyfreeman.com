import * as THREE from 'three';
import {
	BACK,
	ball,
	box,
	bulb,
	chair,
	cyl,
	fit,
	grp,
	LEFT,
	mug,
	ofType,
	P,
	paint,
	planks,
	plant,
	pool,
	print,
	put,
	SANS,
	shell,
	sign,
	tex,
	torus,
	wainscot,
	windowAt,
	wrap
} from './kit.js';

const card = (title, sub, hue, k) =>
	tex(420, 330, (g, w, h) => {
		g.fillStyle = P.paper;
		g.fillRect(0, 0, w, h);
		g.fillStyle = hue;
		g.fillRect(0, 0, w, 132);
		g.fillStyle = P.cream;
		g.beginPath();
		if (k === 0) {
			g.moveTo(70, 104);
			g.arc(52, 58, 24, Math.PI * 0.85, Math.PI * 1.95);
			g.arc(92, 58, 24, Math.PI * 1.05, Math.PI * 0.15);
			g.lineTo(72, 108);
		} else if (k === 1) {
			[44, 84, 124].forEach((x) => {
				g.moveTo(x + 14, 48);
				g.arc(x, 48, 14, 0, 7);
				g.roundRect(x - 17, 68, 34, 40, 14);
			});
		} else {
			g.roundRect(34, 30, 44, 72, 6);
			g.roundRect(84, 30, 44, 72, 6);
		}
		g.fill();
		g.fillStyle = '#2a1a10';
		fit(g, title, { x: 26, y: 154, w: w - 46, h: 118, size: 48, min: 22 });
		g.fillStyle = '#6b5a4c';
		g.font = `700 29px ${SANS}`;
		g.fillText(sub, 26, h - 26);
	});
const flyer = (t, c) =>
	tex(240, 300, (g, w, h) => {
		g.fillStyle = c;
		g.fillRect(0, 0, w, h);
		g.fillStyle = P.cream;
		g.font = `700 48px ${SANS}`;
		let y = wrap(g, t, 20, 88, w - 30, 50);
		g.globalAlpha = 0.6;
		for (y += 40; y < h - 20; y += 28) g.fillRect(20, y, w - 50 - (y % 3) * 22, 10);
	});

export const build = (g, { content, item }) => {
	const orgs = ofType(content, 'organization').slice(0, 3);
	shell(g, P.brass, P.brassDark);
	planks(g, ['#a67d55', '#9c744d', '#ad845b', '#a0784f'], 13);
	wainscot(g, P.navy, 0.85);
	// gym floor lines
	const ln = paint(P.crimson, 'matte');
	box(g, 7.3, 0.02, 0.09, ln, 0.1, -0.008, 2.75, 0.004);
	box(g, 0.09, 0.02, 5.2, ln, 3.75, -0.008, 0.2, 0.004);
	const rg = put(g, new THREE.RingGeometry(1.25, 1.34, 72), ln, 0.55, 0.013, 1.05);
	rg.rotation.x = -Math.PI / 2;
	// window, and a hoop between it and the corner
	windowAt(g, LEFT, 1.35, 1.35, Math.PI / 2, 2.5, 1.35, { cols: 3 });
	const hp = grp(g, LEFT, 1.75, -1.35, Math.PI / 2);
	box(hp, 1.45, 1.0, 0.1, P.cream, 0, 0, 0.1, 0.06);
	[
		[0.62, 0.05, 0, 0.6],
		[0.62, 0.05, 0, 0.16]
	].forEach(([w, h, x, y]) => box(hp, w, h, 0.03, P.crimson, x, y, 0.155, 0.01));
	[-0.29, 0.29].forEach((x) => box(hp, 0.05, 0.48, 0.03, P.crimson, x, 0.16, 0.155, 0.01));
	torus(hp, 0.28, 0.035, paint(P.terracotta, 'gloss'), 0, 0.1, 0.47).rotation.x = Math.PI / 2;
	for (let k = 0; k < 10; k++)
		[1, -1].forEach((s) => {
			const a = (k * Math.PI) / 5,
				b = a + s * 0.55,
				c = new THREE.CatmullRomCurve3([
					new THREE.Vector3(Math.cos(a) * 0.27, 0.09, 0.47 + Math.sin(a) * 0.27),
					new THREE.Vector3(Math.cos((a + b) / 2) * 0.2, -0.14, 0.47 + Math.sin((a + b) / 2) * 0.2),
					new THREE.Vector3(Math.cos(b) * 0.17, -0.34, 0.47 + Math.sin(b) * 0.17)
				]);
			put(hp, new THREE.TubeGeometry(c, 10, 0.011, 6), P.paper);
		});
	const bb = grp(g, 2.95, 0.23, 1.95);
	ball(bb, 0.23, paint(P.terracotta, 'matte'), 0, 0, 0);
	[
		[0, 0],
		[Math.PI / 2, 0],
		[0, Math.PI / 2]
	].forEach(([a, b]) => {
		torus(bb, 0.229, 0.009, P.ink, 0, 0, 0).rotation.set(a + 0.4, b + 0.3, 0);
	});
	// welcome banner over the board
	const bx = 1.0;
	box(g, 5.0, 0.62, 0.1, P.navy, bx, 2.5, BACK + 0.06, 0.05);
	print(
		g,
		4.8,
		0.5,
		sign('Everyone is welcome here', { w: 1150, h: 120, bg: P.navy, fg: P.cream, size: 76, sp: 1 }),
		bx,
		2.81,
		BACK + 0.115,
		{ lit: 0.14 }
	);
	box(g, 5.0, 1.5, 0.12, P.cream, bx, 0.92, BACK + 0.08, 0.06);
	box(g, 4.78, 1.28, 0.04, '#b5834f', bx, 1.03, BACK + 0.135, 0.02);
	const hues = [P.crimson, P.navy, P.copper];
	orgs.forEach((e, i) => {
		const [t, s, c, k] = [e.title, e.meta ?? '', hues[i % 3], i % 3];
		const p = item(
			e,
			g,
			bx - (1.3 * (orgs.length - 1)) / 2 - 0.25 + i * 1.3,
			1.68 - (i % 2) * 0.05,
			BACK + 0.17
		);
		p.rotation.z = [0.03, -0.035, 0.025][i];
		box(p, 1.16, 0.92, 0.035, P.paper, 0, -0.46, 0, 0.012);
		print(p, 1.13, 0.89, card(t, s, c, k), 0, 0, 0.02, { lit: 0.14 });
		ball(p, 0.055, paint(P.brass, 'gloss'), 0, 0.39, 0.05);
	});
	[['Food drive', P.terracotta, 2.02]].forEach(([t, c, x]) => {
		const p = print(g, 0.5, 0.62, flyer(t, c), bx + x + 0.02, 1.72, BACK + 0.17);
		p.rotation.z = -0.06;
		ball(g, 0.042, P.cream, bx + x + 0.03, 2.0, BACK + 0.2);
	});
	// coffee table with the urn
	const t = grp(g, -2.6, 0, BACK + 0.72);
	box(t, 2.1, 0.11, 0.82, P.cream, 0, 0.74, 0, 0.05);
	[
		[-0.85, -0.28],
		[0.85, -0.28],
		[-0.85, 0.28],
		[0.85, 0.28]
	].forEach(([x, z]) => box(t, 0.08, 0.76, 0.08, P.ink, x, 0, z, 0.03));
	cyl(t, 0.2, 0.22, 0.56, paint(P.slateTrim, 'metal'), -0.62, 0.85, -0.05, 0.06);
	cyl(t, 0.21, 0.21, 0.07, P.ink, -0.62, 1.4, -0.05);
	ball(t, 0.045, P.ink, -0.62, 1.5, -0.05);
	box(t, 0.08, 0.08, 0.14, P.ink, -0.62, 0.95, 0.2, 0.025);
	[P.crimson, P.cream, P.navy].forEach((c, i) => mug(t, -0.18 + i * 0.25, 0.85, 0.12, c));
	cyl(t, 0.27, 0.22, 0.05, P.copper, 0.65, 0.85, 0);
	[
		[0, 0],
		[0.13, 0.05],
		[-0.1, 0.1],
		[0.02, -0.12]
	].forEach(([x, z], i) => {
		const d = torus(
			t,
			0.06,
			0.036,
			i % 2 ? '#b5834f' : P.plumDark,
			0.65 + x,
			0.94 + (i === 0 ? 0.06 : 0),
			z
		);
		d.rotation.x = Math.PI / 2;
	});
	// a circle of mismatched chairs
	const cols = [P.navy, P.crimson, P.copper, P.plum, P.cream, P.terracotta, P.navy];
	for (let i = 0; i < 7; i++) {
		const a = -2.75 + i * 0.76,
			x = 0.55 + Math.sin(a + Math.PI) * 1.72,
			z = 1.05 - Math.cos(a + Math.PI) * -1.0 * 1.42;
		chair(g, x, z, Math.atan2(0.55 - x, 1.05 - z), P.ink, cols[i]);
	}
	// donation shelf of books and boxes
	const sh = grp(g, 4.0 - 0.28, 0, -1.35, -Math.PI / 2);
	[0.02, 0.5].forEach((y) => box(sh, 1.5, 0.09, 0.55, P.walnutLight, 0, y, 0, 0.03));
	[-0.75, 0.75].forEach((x) => box(sh, 0.1, 0.95, 0.55, P.walnutLight, x, 0, 0, 0.04));
	box(sh, 1.6, 0.1, 0.6, P.walnutLight, 0, 0.92, 0, 0.04);
	box(sh, 0.55, 0.3, 0.4, '#b5834f', -0.35, 0.12, 0, 0.03);
	box(sh, 0.5, 0.26, 0.4, P.cream, 0.32, 0.12, 0, 0.03);
	for (let i = 0; i < 8; i++)
		box(
			sh,
			0.11,
			0.26 + (i % 3) * 0.03,
			0.34,
			cols[(i * 2) % 6],
			-0.55 + i * 0.125,
			0.59,
			0,
			0.025
		);
	plant(g, -3.4, 2.75, 0.95, P.cream);
	// schoolhouse globes on the walls, clear of the cards
	const wa = (x, y, z, dx, dz) => {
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
		bulb(g, 0.17, x + dx * 0.32, y + 0.04, z + dz * 0.32, { light: 2.0, dist: 4.5, h: 5 });
	};
	wa(-1.95, 2.6, BACK + 0.05, 0, 1);
	wa(3.85, 2.6, BACK + 0.05, 0, 1);
	wa(LEFT + 0.05, 2.55, -0.2, 1, 0);
	pool(g, 0.6, 2.8, 1.0, 2.6, 5.5);
};
