import * as THREE from 'three';
import {
	BACK,
	ball,
	box,
	byId,
	chair,
	cyl,
	FACE,
	fit,
	fitLine,
	frame,
	glow,
	grp,
	halo,
	LEFT,
	legs,
	mug,
	ofType,
	P,
	paint,
	planks,
	plant,
	pool,
	print,
	SANS,
	SERIF,
	shell,
	tex,
	torus,
	tube,
	windowAt
} from './kit.js';

const painting = (wip) =>
	tex(480, 330, (g, w, h) => {
		const s = g.createLinearGradient(0, 0, 0, h * 0.64);
		s.addColorStop(0, '#36426a');
		s.addColorStop(0.6, '#6d6684');
		s.addColorStop(1, '#c08f7c');
		g.fillStyle = s;
		g.fillRect(0, 0, w, h);
		g.fillStyle = P.water;
		g.fillRect(0, h * 0.64, w, h);
		[
			[30, 80, 44],
			[84, 130, 40],
			[134, 60, 46],
			[190, 168, 34],
			[232, 96, 46],
			[290, 140, 40],
			[340, 70, 50],
			[400, 110, 44]
		].forEach(([x, b, bw], i) => {
			g.fillStyle = P.slate[i % 4];
			g.beginPath();
			g.roundRect(x, h * 0.64 - b, bw, b, 4);
			g.fill();
			g.fillStyle = 'rgba(255,176,64,.75)';
			g.fillRect(x + 6, h * 0.68 + (i % 3) * 14, bw - 8, 5);
		});
		if (wip) {
			g.fillStyle = P.paper;
			g.fillRect(w * 0.6, 0, w, h);
			g.strokeStyle = '#77716c';
			g.lineWidth = 3;
			g.strokeRect(w * 0.66, h * 0.22, 44, 138);
			g.strokeRect(w * 0.8, h * 0.36, 50, 92);
		}
	});
const chapter = (e, hue) =>
	tex(360, 290, (g, w, h) => {
		g.fillStyle = P.paper;
		g.fillRect(0, 0, w, h);
		g.fillStyle = hue;
		g.fillRect(20, 20, w - 40, h - 118);
		g.fillStyle = '#f7f3ec';
		fitLine(g, String(e.year ?? ''), 38, h - 124, w - 70, {
			size: String(e.year ?? '').length > 5 ? 56 : 84,
			min: 30,
			weight: 600,
			family: SERIF
		});
		g.fillStyle = '#2a1a10';
		fit(g, e.title, {
			x: 22,
			y: h - 84,
			w: w - 34,
			h: 74,
			size: 40,
			min: 20,
			weight: 700,
			family: SANS,
			lh: 1.02
		});
	});
const portrait = () =>
	tex(300, 380, (g, w, h) => {
		g.fillStyle = '#c9a98f';
		g.fillRect(0, 0, w, h);
		g.fillStyle = P.plumDark;
		g.beginPath();
		g.arc(w / 2, h * 0.4, 66, 0, 7);
		g.fill();
		g.beginPath();
		g.ellipse(w / 2, h, 124, 130, 0, Math.PI, 0);
		g.fill();
	});
const resume = () =>
	tex(320, 420, (g, w, h) => {
		g.fillStyle = P.paper;
		g.fillRect(0, 0, w, h);
		g.fillStyle = '#2a1a10';
		g.font = `700 46px ${SANS}`;
		g.fillText('Résumé', 26, 70);
		g.fillStyle = P.plum;
		g.fillRect(26, 92, 80, 8);
		for (let y = 130, k = 0; y < h - 30; y += 26, k++) {
			g.fillStyle = k % 4 ? 'rgba(42,26,16,.25)' : P.plum;
			g.fillRect(26, y, k % 4 ? w - 60 - (k % 3) * 36 : 110, 10);
		}
	});
const letter = () =>
	tex(380, 240, (g, w, h) => {
		g.fillStyle = '#f1e7d2';
		g.fillRect(0, 0, w, h);
		g.strokeStyle = '#b9a384';
		g.lineWidth = 4;
		g.beginPath();
		g.moveTo(0, 0);
		g.lineTo(w / 2, h * 0.46);
		g.lineTo(w, 0);
		g.stroke();
		g.fillStyle = P.crimson;
		g.fillRect(w - 74, 20, 52, 62);
		g.fillStyle = '#2a1a10';
		g.font = `600 54px ${SERIF}`;
		g.fillText('Say hello', 34, h - 78);
	});
const sketch = () =>
	tex(420, 280, (g, w, h) => {
		g.fillStyle = P.paper;
		g.fillRect(0, 0, w, h);
		g.fillStyle = 'rgba(0,0,0,.14)';
		g.fillRect(w / 2 - 3, 0, 6, h);
		g.strokeStyle = '#4a3226';
		g.lineWidth = 6;
		g.lineCap = 'round';
		g.beginPath();
		g.ellipse(104, 150, 56, 46, 0, 0, 7);
		g.moveTo(66, 116);
		g.lineTo(44, 160);
		g.moveTo(142, 116);
		g.lineTo(166, 160);
		g.moveTo(90, 142);
		g.lineTo(90, 146);
		g.moveTo(120, 142);
		g.lineTo(120, 146);
		g.moveTo(98, 166);
		g.lineTo(112, 166);
		g.stroke();
		g.lineWidth = 4;
		for (let i = 0; i < 6; i++) {
			g.beginPath();
			g.moveTo(236, 60 + i * 30);
			g.lineTo(386 - (i % 3) * 40, 60 + i * 30);
			g.stroke();
		}
	});
const yarn = (g, r, m, x, y, z) => {
	ball(g, r, paint(m, 'matte'), x, y + r, z);
	[0, 0.9, 1.9].forEach((a) => {
		const t = torus(g, r * 0.97, r * 0.1, paint(m, 'matte'), x, y + r, z);
		t.rotation.set(a, a * 1.3, 0);
	});
};

export const build = (g, { content, item }) => {
	shell(g, P.plum, P.plumDark);
	planks(g, ['#6b4a36', '#73503a', '#644431', '#6f4d39']);
	// window, sofa, crocheted throw
	const wz = 0.55;
	windowAt(g, LEFT, 1.25, wz, Math.PI / 2, 2.1, 1.35, { cols: 3 });
	cyl(g, 0.085, 0.075, 0.18, P.copper, LEFT + 0.2, 1.25, wz - 0.75);
	['#a8203a', '#B98432', '#30486f'].forEach((c, k) => {
		const b = cyl(
			g,
			0.018,
			0.018,
			0.34,
			c,
			LEFT + 0.2 + (k - 1) * 0.035,
			1.35,
			wz - 0.75 + (k % 2) * 0.03
		);
		b.rotation.x = (k - 1) * 0.16;
	});
	const s = grp(g, LEFT + 0.1, 0, wz, Math.PI / 2),
		navy = P.navy;
	box(s, 2.6, 0.42, 1.0, navy, 0, 0.1, 0.5, 0.12);
	box(s, 2.6, 0.95, 0.36, navy, 0, 0.1, 0.2, 0.15);
	[-1.2, 1.2].forEach((x) => box(s, 0.34, 0.72, 1.02, navy, x, 0.1, 0.52, 0.15));
	[-0.52, 0.52].forEach((x) => box(s, 1.0, 0.2, 0.72, navy, x, 0.48, 0.66, 0.09));
	legs(s, 2.5, 0.9, 0.12, P.walnut, 0.12, 0, 0.5);
	const pil = box(s, 0.44, 0.44, 0.17, P.brass, -0.72, 0.66, 0.5, 0.08);
	pil.rotation.set(-0.25, 0.25, 0.1);
	const cols = [P.crimson, P.brass, P.copper, P.plum, P.terracotta, P.cream];
	for (let i = 0; i < 4; i++)
		for (let j = 0; j < 4; j++) {
			const top = j === 3,
				q = grp(s, 0.14 + i * 0.21, 0, 0);
			const y = top ? 1.05 : 0.72 + j * 0.115,
				z = top ? 0.2 : 0.42;
			box(
				q,
				0.2,
				top ? 0.05 : 0.2,
				top ? 0.36 : 0.06,
				paint(P.cream, 'matte'),
				0,
				top ? y - 0.02 : y - 0.05 + j * 0.09 - 0.02,
				z,
				0.025
			);
			const c = cols[(i + j * 2) % 5];
			box(
				q,
				0.12,
				top ? 0.05 : 0.12,
				top ? 0.2 : 0.06,
				paint(c, 'matte'),
				0,
				top ? y : y - 0.01 + j * 0.09 - 0.02,
				z + (top ? 0 : 0.015),
				0.02
			);
		}
	// rug, coffee table, sketchbook
	box(g, 3.3, 0.05, 2.7, paint(P.terracotta, 'matte'), -1.35, 0, 0.65, 0.025);
	box(g, 2.9, 0.05, 2.3, paint(P.cream, 'matte'), -1.35, 0.012, 0.65, 0.025);
	box(g, 2.7, 0.05, 2.1, paint('#8d5a4a', 'matte'), -1.35, 0.02, 0.65, 0.025);
	const ct = grp(g, -1.75, 0.04, 0.65);
	box(ct, 0.85, 0.12, 1.35, P.walnutLight, 0, 0.4, 0, 0.05);
	legs(ct, 0.8, 1.3, 0.42, P.walnut, 0.11);
	const sk = grp(ct, 0.03, 0.53, 0.1, 0.5);
	box(sk, 0.62, 0.035, 0.44, P.navy, 0, 0, 0, 0.015);
	const sp = print(sk, 0.57, 0.39, sketch(), 0, 0.037, 0);
	sp.rotation.x = -Math.PI / 2;
	const pn = cyl(ct, 0.02, 0.02, 0.28, P.brass, 0.28, 0.55, 0.42);
	pn.rotation.set(Math.PI / 2, 0, 0.6);
	mug(ct, -0.18, 0.52, -0.42, P.crimson);
	// fireplace: the brick chimney from outside, with a cream mantel
	const fx = -1.35;
	box(g, 1.95, 3.28, 0.34, P.brick, fx, 0, BACK + 0.14, 0.05);
	box(g, 0.34, 1.12, 0.36, P.cream, fx - 0.72, 0, BACK + 0.4, 0.06);
	box(g, 0.34, 1.12, 0.36, P.cream, fx + 0.72, 0, BACK + 0.4, 0.06);
	box(g, 1.78, 0.36, 0.36, P.cream, fx, 0.88, BACK + 0.4, 0.06);
	box(g, 2.2, 0.15, 0.6, P.cream, fx, 1.24, BACK + 0.42, 0.06);
	box(g, 1.1, 0.88, 0.1, P.ink, fx, 0, BACK + 0.3, 0.02);
	box(g, 2.0, 0.09, 0.62, P.limestone, fx, 0, BACK + 0.78, 0.04);
	[-0.18, 0.18].forEach((d, k) => {
		const l = cyl(
			g,
			0.085,
			0.085,
			0.6,
			P.walnut,
			fx - 0.3 + k * 0.05,
			0.2 + k * 0.1,
			BACK + 0.5 + k * 0.05
		);
		l.rotation.z = -Math.PI / 2 + d * 0.5;
	});
	[
		[0, 0.52, 0.17],
		[-0.2, 0.36, 0.12],
		[0.2, 0.4, 0.13]
	].forEach(([d, h, r], i) => {
		const f = put1(g, h, r, i ? '#ff9c38' : '#ffb850', fx + d, 0.26, BACK + 0.47);
		f.castShadow = false;
	});
	halo(g, 1.7, fx, 0.5, BACK + 0.75, 0.34);
	pool(g, fx, 0.7, BACK + 1.45, 3.4, 5);
	frame(g, 1.2, 0.82, painting(false), fx, 2.35, BACK + 0.32, { b: 0.1 });
	// Who I am: the portrait on the mantel
	const fr = item(byId(content, 'bio'), g, fx + 0.6, 1.39, BACK + 0.5, { ry: 0.2, rx: -0.1 });
	box(fr, 0.5, 0.62, 0.08, P.brass, 0, 0, 0, 0.03);
	print(fr, 0.38, 0.49, portrait(), 0, 0.31, 0.045);
	cyl(g, 0.07, 0.1, 0.3, P.copper, fx - 0.72, 1.39, BACK + 0.45);
	cyl(g, 0.06, 0.06, 0.2, P.paper, fx - 0.48, 1.39, BACK + 0.5);
	// the dog's bed, ball and rope
	const bx = -0.75,
		bz = -1.45;
	const br = torus(g, 0.4, 0.14, paint(P.brass, 'matte'), bx, 0.14, bz);
	br.rotation.x = Math.PI / 2;
	cyl(g, 0.4, 0.4, 0.14, paint(P.cream, 'matte'), bx, 0, bz, 0.05);
	const bl = box(g, 0.44, 0.07, 0.34, paint(P.crimson, 'matte'), bx - 0.05, 0.13, bz + 0.05, 0.03);
	bl.rotation.y = 0.5;
	ball(g, 0.095, P.crimson, -0.15, 0.16, 1.35);
	const rp = grp(g, -0.75, 0.13, 1.7, 0.6);
	const r0 = cyl(rp, 0.04, 0.04, 0.42, paint(P.copper, 'matte'), -0.21, 0, 0);
	r0.rotation.z = -Math.PI / 2;
	[-0.2, 0.2].forEach((d) => ball(rp, 0.078, paint(P.copper, 'matte'), d, 0, 0));
	// knitting chair, basket, lamp
	const ac = grp(g, 0.78, 0, -1.05, -0.6),
		up = P.brass;
	box(ac, 1.0, 0.4, 0.95, up, 0, 0.1, 0, 0.12);
	box(ac, 1.0, 1.05, 0.32, up, 0, 0.1, -0.36, 0.15);
	[-0.44, 0.44].forEach((x) => box(ac, 0.28, 0.66, 0.95, up, x, 0.1, 0.02, 0.13));
	legs(ac, 0.9, 0.85, 0.12, P.walnut, 0.1);
	const kn = grp(ac, 0, 0.5, 0.2);
	for (let k = 0; k < 5; k++)
		box(
			kn,
			0.5,
			0.08,
			0.13,
			paint(k % 2 ? P.cream : P.crimson, 'matte'),
			0,
			0.01,
			-0.2 + k * 0.115,
			0.035
		);
	box(kn, 0.5, 0.34, 0.07, paint(P.crimson, 'matte'), 0, -0.27, 0.37, 0.03);
	box(kn, 0.5, 0.1, 0.075, paint(P.cream, 'matte'), 0, -0.17, 0.372, 0.03);
	[-1, 1].forEach((d) => {
		const n = cyl(kn, 0.02, 0.02, 0.62, P.walnut, 0.31 * d, 0.1, -0.2);
		n.rotation.z = d * 1.3;
		ball(kn, 0.035, P.walnut, d * 0.31, 0.1, -0.2);
	});
	const yx = 1.62,
		yz = -0.55;
	cyl(g, 0.33, 0.26, 0.34, paint('#80604a', 'matte'), yx, 0, yz, 0.06);
	torus(g, 0.315, 0.04, paint('#80604a', 'matte'), yx, 0.33, yz).rotation.x = Math.PI / 2;
	[
		[P.crimson, -0.12, -0.08],
		[P.copper, 0.13, -0.06],
		[P.cream, 0.02, 0.13]
	].forEach(([m, a, b]) => yarn(g, 0.145, m, yx + a, 0.24, yz + b));
	yarn(g, 0.12, P.plum, yx + 0.42, 0, yz + 0.4);
	const lx = 0.32,
		lz = -2.3;
	cyl(g, 0.22, 0.24, 0.07, P.ink, lx, 0, lz);
	cyl(g, 0.035, 0.035, 1.75, P.ink, lx, 0, lz);
	const sh = put2(g, 0.2, 0.33, 0.36, lx, 1.7, lz);
	sh.castShadow = false;
	halo(g, 1.5, lx, 1.85, lz + 0.1, 0.4);
	pool(g, lx + 0.1, 1.55, lz + 0.45, 2.6, 4.5);
	// easel with a half-painted skyline, palette on a stool
	const e = grp(g, -3.05, 0, -1.85, 0.75),
		wd = '#80604a';
	[-1, 1].forEach((d) => {
		const l = box(e, 0.09, 1.95, 0.09, wd, d * 0.34, 0, 0, 0.03);
		l.rotation.set(-0.12, 0, d * 0.13);
	});
	const bk = box(e, 0.09, 1.8, 0.09, wd, 0, 0, -0.36, 0.03);
	bk.rotation.x = 0.22;
	box(e, 1.0, 0.09, 0.18, wd, 0, 0.68, 0.06, 0.03);
	const cv = grp(e, 0, 0.77, 0.08, 0, -0.12);
	box(cv, 1.06, 0.76, 0.07, P.paper, 0, 0, 0, 0.02);
	print(cv, 1.0, 0.69, painting(true), 0, 0.38, 0.04);
	const tx = -2.35,
		tz = -1.15;
	box(g, 0.42, 0.44, 0.42, P.walnutLight, tx, 0, tz, 0.06);
	const pal = cyl(g, 0.22, 0.22, 0.04, '#c49a66', tx, 0.45, tz);
	pal.scale.z = 0.8;
	[P.crimson, P.brass, P.navy, P.cream, P.copper].forEach((c, k) => {
		const b = ball(
			g,
			0.042,
			paint(c, 'gloss'),
			tx + Math.cos(k * 1.15) * 0.135,
			0.5,
			tz + Math.sin(k * 1.15) * 0.1
		);
		b.scale.y = 0.5;
	});
	// desk: the "Say hello" letter, under the résumé's pinboard
	const d = grp(g, 2.75, 0, BACK + 0.58);
	box(d, 2.3, 0.13, 0.95, P.walnutLight, 0, 0.78, 0, 0.05);
	legs(d, 2.2, 0.9, 0.8, P.walnut, 0.13);
	box(d, 0.62, 0.3, 0.8, P.walnut, 0.68, 0.5, 0.02, 0.05);
	ball(d, 0.045, paint(P.brass, 'metal'), 0.68, 0.65, 0.44);
	mug(d, -0.62, 0.91, 0.12, P.navy);
	box(d, 0.6, 0.12, 0.22, P.plumDark, 0.12, 0.9, 0.12, 0.04);
	const en = item(byId(content, 'contact'), d, 0.12, 0.95, 0.13, { rx: -0.14, face: FACE.desk });
	box(en, 0.58, 0.38, 0.035, '#f1e7d2', 0, 0, 0, 0.012);
	print(en, 0.55, 0.35, letter(), 0, 0.19, 0.019);
	cyl(d, 0.13, 0.15, 0.06, paint(P.brass, 'metal'), 0.8, 0.91, -0.1);
	cyl(d, 0.025, 0.025, 0.4, paint(P.brass, 'metal'), 0.8, 0.93, -0.1);
	put2(d, 0.1, 0.24, 0.24, 0.8, 1.28, -0.1).castShadow = false;
	halo(d, 1.0, 0.8, 1.38, 0, 0.36);
	pool(d, 0.75, 1.7, 0.75, 0.6, 3);
	chair(g, 2.65, -1.35, Math.PI + 0.3, P.walnut, P.plumDark);
	// the résumé's pinboard over the desk: the résumé pinned on the left, and its chapters pinned
	// beside it in order, oldest first, each tied back to it with red thread
	const pw = 2.7,
		ph = 1.4,
		px = 2.35,
		py = 2.3,
		face = BACK + 0.075;
	box(g, pw + 0.1, ph + 0.1, 0.04, P.walnut, px, py - ph / 2 - 0.05, BACK + 0.02, 0.02);
	box(g, pw, ph, 0.04, paint('#b78a5c', 'matte'), px, py - ph / 2, BACK + 0.04, 0.01);
	const pin = (parent, x, y) =>
		(ball(parent, 0.02, paint(P.crimson, 'gloss'), x, y, 0.012).castShadow = false);
	const rx = px - pw / 2 + 0.42,
		sheet = item(byId(content, 'resume'), g, rx, py, face);
	box(sheet, 0.62, 0.82, 0.006, P.paper, 0, -0.41, -0.004, 0.003);
	print(sheet, 0.6, 0.79, resume(), 0, 0, 0.003);
	pin(sheet, 0, 0.36);
	const chapters = ofType(content, 'chapter').slice(0, 5),
		hue = [P.copper, P.navy, P.terracotta, P.plumDark, P.brassDark],
		thread = paint(P.crimson, 'matte'),
		from = [rx + 0.31, py + 0.26, face + 0.012];
	[
		[px - 0.2, py + 0.33],
		[px + 0.4, py + 0.33],
		[px + 1.0, py + 0.33],
		[px + 0.1, py - 0.29],
		[px + 0.7, py - 0.29]
	]
		.slice(0, chapters.length)
		.forEach(([x, y], i) => {
			const card = item(chapters[i], g, x, y, face, { ry: (i % 2 ? 1 : -1) * 0.04 });
			box(card, 0.5, 0.41, 0.006, P.paper, 0, -0.205, -0.004, 0.003);
			print(card, 0.5, 0.403, chapter(chapters[i], hue[i]), 0, 0, 0.003);
			pin(card, -0.2, 0.17);
			const to = [x - 0.2, y + 0.17, face + 0.012];
			tube(
				g,
				[from, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - 0.05, face + 0.014], to],
				0.005,
				thread
			).castShadow = false;
		});
	// leash by the door end, bowls
	cyl(g, 0.05, 0.05, 0.14, paint(P.brass, 'metal'), 3.93, 1.72, BACK + 0.02).rotation.x =
		Math.PI / 2;
	tube(
		g,
		[
			[3.93, 1.74, BACK + 0.14],
			[3.83, 1.3, BACK + 0.16],
			[3.93, 1.0, BACK + 0.16],
			[4.03, 1.3, BACK + 0.16],
			[3.95, 1.74, BACK + 0.14]
		],
		0.028,
		P.crimson
	);
	torus(g, 0.11, 0.028, P.copper, 3.93, 0.9, BACK + 0.18);
	box(g, 0.95, 0.04, 0.5, P.plumDark, 3.35, 0, -0.95, 0.02);
	[
		[3.12, P.water],
		[3.58, '#7a4a30']
	].forEach(([x, m]) => {
		cyl(g, 0.17, 0.2, 0.13, paint(P.slateTrim, 'metal'), x, 0.03, -0.95);
		cyl(g, 0.135, 0.135, 0.03, paint(m, m === P.water ? 'water' : 'matte'), x, 0.145, -0.95, 0.01);
	});
	plant(g, LEFT + 0.5, 2.55, 1.05);
};
function put1(g, h, r, c, x, y, z) {
	const pts = [];
	for (let i = 0; i <= 14; i++) {
		const t = i / 14;
		pts.push(
			new THREE.Vector2(
				Math.max(0.0001, r * Math.sin(Math.PI * Math.pow(1 - t, 1.7)) * 1.02 + (t < 0.02 ? 0 : 0)),
				t * h
			)
		);
	}
	const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), glow(c, 1.5));
	m.position.set(x, y, z);
	g.add(m);
	return m;
}
export function put2(g, rt, rb, h, x, y, z) {
	const m = new THREE.Mesh(
		new THREE.CylinderGeometry(rt, rb, h, 36, 1, true),
		glow('#ffc46e', 1.1)
	);
	m.material.side = THREE.DoubleSide;
	m.position.set(x, y + h / 2, z);
	g.add(m);
	return m;
}
