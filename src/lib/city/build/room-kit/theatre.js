import * as THREE from 'three';
import {
	BACK,
	ball,
	box,
	cyl,
	FACE,
	fit,
	fitLine,
	frame,
	glow,
	grp,
	halo,
	LEFT,
	ofType,
	P,
	paint,
	planks,
	pool,
	print,
	put,
	SANS,
	shell,
	tex,
	torus,
	wainscot
} from './kit.js';

// Every talk is equal: one poster each. The screen only previews the selected one.
const POSTER_COLORS = [P.terracottaDark, P.navy, P.brassDark, P.plumDark, P.copper];
const icon = (e, i) => (e.recorded === false ? 2 : [0, 1, 3][i % 3]);
const slide = (e, c) =>
	tex(720, 400, (g, w, h) => {
		g.fillStyle = P.paper;
		g.fillRect(0, 0, w, h);
		g.fillStyle = c;
		g.fillRect(0, 0, 26, h);
		g.fillStyle = '#2a1a10';
		fit(g, e.title, { x: 64, y: 64, w: w - 90, h: 230, size: 84, min: 32 });
		g.fillStyle = '#6b5a4c';
		g.font = `700 36px ${SANS}`;
		fitLine(
			g,
			[e.recorded === false ? 'See the program' : 'Watch the talk', e.meta]
				.filter(Boolean)
				.join(' · '),
			66,
			h - 44,
			w - 90,
			{
				size: 36,
				min: 20
			}
		);
	});
const poster = (t, sub, bg, kind) =>
	tex(300, 420, (g, w, h) => {
		g.fillStyle = bg;
		g.fillRect(0, 0, w, h);
		g.fillStyle = P.cream;
		g.beginPath();
		if (kind === 0) {
			g.arc(w / 2, 150, 74, 0, 7);
			g.fill();
			g.fillStyle = bg;
			g.beginPath();
			g.moveTo(w / 2 - 20, 112);
			g.lineTo(w / 2 + 42, 150);
			g.lineTo(w / 2 - 20, 188);
			g.fill();
		} else if (kind === 1) {
			for (let i = 0; i < 5; i++)
				g.fillRect(52 + i * 42, 210 - [60, 120, 90, 150, 70][i], 28, [60, 120, 90, 150, 70][i]);
		} else if (kind === 3) {
			[
				[112, 112, 46],
				[188, 112, 46],
				[150, 178, 46]
			].forEach(([x, y, r]) => {
				g.moveTo(x + r, y);
				g.arc(x, y, r, 0, 7);
			});
			g.globalAlpha = 0.95;
			g.fill();
			g.globalAlpha = 1;
		} else {
			g.roundRect(74, 62, 152, 160, 8);
			g.fill();
			g.fillStyle = bg;
			[96, 124, 152, 180].forEach((y, i) => g.fillRect(96, y, i ? 108 : 70, 10));
		}
		g.fillStyle = P.cream;
		g.textAlign = 'center';
		fit(g, t, { x: w / 2, y: 252, w: w - 28, h: 92, size: 58, min: 22 });
		g.font = `700 35px ${SANS}`;
		g.fillText(sub, w / 2, 380);
	});
const bulbs = (g, pts, r = 0.055) =>
	pts.forEach(([x, y, z]) => {
		const b = ball(g, r, glow('#ffd08a', 1.5), x, y, z);
		b.castShadow = false;
	});

export const build = (g, { content, item, selected }) => {
	const talks = ofType(content, 'talk').slice(0, 8),
		n = talks.length;
	shell(g, P.crimson, '#5e1422');
	planks(g, ['#5a3d2e', '#513628', '#4a3226', '#553a2b']);
	wainscot(g, '#7a1a2c', 0.8);
	// stage
	const sz = BACK + 1.05;
	box(g, 8.1, 0.5, 2.1, P.walnutLight, 0.06, 0, sz, 0.08);
	box(g, 8.16, 0.12, 0.2, P.cream, 0.06, 0.42, sz + 1.0, 0.05);
	for (let i = 0; i < 3; i++)
		box(g, 1.0, 0.17 * (3 - i), 0.3, P.walnut, 3.4, 0, sz + 1.2 + i * 0.28, 0.04);
	for (let i = 0; i < 13; i++) {
		const x = -3.6 + i * 0.5;
		if (x > 2.8) break;
		const s = put(
			g,
			new THREE.SphereGeometry(0.12, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
			paint(P.brass, 'metal'),
			x,
			0.5,
			sz + 0.86
		);
		s.scale.z = 0.8;
		const b = ball(g, 0.07, glow('#ffc46e', 1.4), x, 0.56, sz + 0.79);
		b.castShadow = false;
	}
	// proscenium, pleated curtains, marquee bulbs
	const px = 0.35,
		pw = 6.3;
	[-1, 1].forEach((k) => {
		box(g, 0.5, 2.55, 0.5, P.cream, px + (k * pw) / 2, 0.48, BACK + 0.36, 0.1);
		box(g, 0.66, 0.22, 0.64, P.cream, px + (k * pw) / 2, 0.48, BACK + 0.38, 0.07);
		box(g, 0.66, 0.2, 0.64, P.cream, px + (k * pw) / 2, 2.66, BACK + 0.38, 0.07);
	});
	box(g, pw + 0.95, 0.5, 0.56, P.cream, px, 2.82, BACK + 0.38, 0.12);
	box(g, 1.7, 0.42, 0.58, P.cream, px, 3.25, BACK + 0.42, 0.14);
	ball(g, 0.15, glow('#ffd08a', 1.5), px, 3.82, BACK + 0.42);
	halo(g, 0.8, px, 3.82, BACK + 0.5, 0.3);
	box(g, pw + 0.5, 0.26, 0.1, P.ink, px, 2.95, BACK + 0.65, 0.04);
	[-1, 1].forEach((k) => box(g, 0.24, 1.8, 0.1, P.ink, px + (k * pw) / 2, 0.8, BACK + 0.6, 0.04));
	bulbs(
		g,
		Array.from({ length: 22 }, (_, i) => [px - 3.2 + (i * 6.4) / 21, 3.08, BACK + 0.72])
	);
	for (let i = 0; i < 8; i++)
		[-1, 1].forEach((k) => bulbs(g, [[px + k * (pw / 2), 0.92 + i * 0.222, BACK + 0.67]], 0.05));
	for (let i = 0; i < 6; i++) halo(g, 0.95, px - 2.7 + i * 1.08, 3.08, BACK + 0.82, 0.26);
	box(g, pw - 0.4, 2.35, 0.06, P.ink, px, 0.5, BACK + 0.07, 0.02);
	const cur = paint('#8e1a30', 'matte');
	[-1, 1].forEach((k) => {
		for (let i = 0; i < 5; i++) {
			cyl(
				g,
				0.13,
				0.15,
				2.36,
				cur,
				px + k * (pw / 2 - 0.36 - i * 0.21),
				0.5,
				BACK + 0.3 + (i % 2) * 0.07,
				0.05
			);
		}
		box(g, 1.0, 0.12, 0.1, '#6a1428', px + k * (pw / 2 - 0.8), 1.35, BACK + 0.49, 0.045);
	});
	for (let i = 0; i < 11; i++) {
		const s = ball(g, 0.34, cur, px - 2.75 + i * 0.55, 2.78, BACK + 0.36);
		s.scale.set(0.95, 0.75, 0.5);
	}
	// the talk on screen, a lectern and a ghost light
	box(g, 3.35, 1.9, 0.1, P.ink, px, 0.72, BACK + 0.2, 0.04);
	const screen = print(
		g,
		3.15,
		1.75,
		slide(talks[0] ?? { title: '' }, POSTER_COLORS[0]),
		px,
		1.67,
		BACK + 0.256,
		{ lit: 0.3 }
	);
	pool(g, px, 2.5, BACK + 2.1, 0.5, 4);
	const le = grp(g, 2.75, 0.5, sz + 0.25, -0.35);
	box(le, 0.62, 0.95, 0.46, P.walnut, 0, 0, 0, 0.06);
	box(le, 0.78, 0.1, 0.62, P.cream, 0, 0.93, 0.02, 0.04).rotation.x = 0.16;
	box(le, 0.36, 0.36, 0.04, paint(P.brass, 'metal'), 0, 0.35, 0.235, 0.05);
	const mic = cyl(le, 0.014, 0.014, 0.3, P.ink, 0.12, 1.0, 0);
	mic.rotation.x = 0.4;
	ball(le, 0.05, P.ink, 0.12, 1.3, 0.13);
	const gx = -1.95,
		gz = sz + 0.25;
	cyl(g, 0.2, 0.24, 0.07, P.ink, gx, 0.5, gz);
	cyl(g, 0.028, 0.028, 1.2, P.ink, gx, 0.5, gz);
	ball(g, 0.11, glow('#ffd08a', 1.6), gx, 1.8, gz);
	[0, 1.57].forEach((a) => {
		const t = torus(g, 0.17, 0.013, P.ink, gx, 1.8, gz);
		t.rotation.y = a;
	});
	halo(g, 1.15, gx, 1.8, gz + 0.05, 0.42);
	pool(g, gx - 0.3, 1.75, gz + 0.5, 0.6, 3);
	// seats: three raked rows with a centre aisle
	const seat = paint('#8a2438', 'matte');
	for (let r = 0; r < 3; r++) {
		const z = 0.42 + r * 1.0,
			y = r * 0.16;
		if (r) box(g, 6.0, y, 1.0, P.walnut, 0.75, 0, z + 0.08, 0.03);
		box(g, 0.95, 0.03, 1.0, paint(P.navy, 'matte'), 0.75, y, z + 0.08, 0.012);
		[-2, -1.2, 1.2, 2]
			.map((q) => q * 1.0)
			.concat([-2.8 + 0.0, 2.8])
			.forEach((q) => {
				const s = grp(g, 0.75 + q * 0.92, y, z);
				box(s, 0.6, 0.18, 0.54, seat, 0, 0.28, 0, 0.08);
				box(s, 0.6, 0.66, 0.17, seat, 0, 0.36, 0.28, 0.08);
				[-0.34, 0.34].forEach((x) => {
					box(s, 0.1, 0.52, 0.46, P.ink, x, 0, 0.06, 0.04);
					box(s, 0.12, 0.08, 0.5, P.cream, x, 0.52, 0.05, 0.035);
				});
			});
	}
	// one poster per talk: a single row up to four, two rows up to eight
	const two = n > 4,
		cols = two ? Math.ceil(n / 2) : n,
		W = two ? 0.66 : 0.82,
		H = W * 1.4,
		step = two ? 1.06 : 1.14,
		z0 = 0.98 + ((cols - 1) * step) / 2;
	const cream = paint(P.cream),
		lit = glow('#ffb548', 1.1),
		posters = new Map();
	talks.forEach((e, i) => {
		const z = z0 - (i % cols) * step,
			y = two ? (i < cols ? 2.63 : 1.5) : 1.86,
			c = POSTER_COLORS[i % POSTER_COLORS.length];
		const holder = item(e, g, LEFT, y, z, { ry: Math.PI / 2, face: FACE.left });
		const sub = e.recorded === false ? 'Program' : (e.meta ?? 'Video');
		const f = frame(holder, W, H, poster(e.title, sub, c, icon(e, i)), 0, 0, 0, { b: 0.08 });
		f.userData.keep = true; // select() changes its pieces, so they stay as they are (roomKit.js)
		const h = halo(f, H * 2.1, 0, 0, 0.02, 0.3);
		h.visible = false;
		posters.set(e.id, { holder, f, h, c });
		if (!two) {
			const w = grp(g, LEFT, y + H / 2 + 0.28, z, Math.PI / 2),
				a = cyl(w, 0.045, 0.045, 0.5, paint(P.brass, 'metal'), -0.25, 0, 0.26);
			a.rotation.z = -Math.PI / 2;
			box(w, 0.05, 0.05, 0.26, paint(P.brass, 'metal'), 0, -0.03, 0.12, 0.02);
		}
	});
	// Selecting lights one poster's frame, nudges it forward and puts that talk on the screen.
	const select = (id) => {
		id = id ?? talks[0]?.id; // at rest, the newest talk
		posters.forEach(({ holder, f, h }, key) => {
			const on = key === id;
			f.children[0].material = on ? lit : cream;
			f.children[2].material.emissiveIntensity = on ? 0.45 : 0.1;
			f.position.z = on ? 0.1 : 0;
			f.scale.setScalar(on && !two ? 1.04 : 1);
			h.visible = on;
			void holder;
		});
		const p = posters.get(id),
			e = talks.find((t) => t.id === id);
		if (!p || !e) return;
		const old = screen.material.map;
		screen.material.map = screen.material.emissiveMap = slide(e, p.c);
		screen.material.needsUpdate = true;
		old?.dispose();
	};
	select(selected ?? talks[0]?.id);
	pool(g, LEFT + 1.1, 2.6, 1.8, 1.1, 3);
	pool(g, LEFT + 1.1, 2.6, 0.2, 1.1, 3);
	return { select };
};
