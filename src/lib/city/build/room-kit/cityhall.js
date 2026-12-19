import * as THREE from 'three';
import {
	BACK,
	ball,
	box,
	bulb,
	byId,
	cyl,
	FACE,
	fitLine,
	glow,
	grp,
	halo,
	LEFT,
	P,
	paint,
	plant,
	pool,
	print,
	put,
	SANS,
	SERIF,
	shell,
	sign,
	tex,
	tiles,
	torus,
	tube,
	wrap
} from './kit.js';

const win = (n, t) =>
	tex(560, 130, (g, w, h) => {
		g.fillStyle = P.navy;
		g.fillRect(0, 0, w, h);
		g.fillStyle = P.cream;
		g.beginPath();
		g.arc(68, h / 2, 47, 0, 7);
		g.fill();
		g.fillStyle = P.navy;
		g.font = `700 66px ${SANS}`;
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.fillText(n, 68, h / 2 + 4);
		g.fillStyle = P.cream;
		g.textAlign = 'left';
		fitLine(g, t, 134, h / 2 + 4, w - 150, { size: 62, min: 28 });
	});
const directory = () =>
	tex(560, 700, (g, w, h) => {
		g.fillStyle = P.ink;
		g.fillRect(0, 0, w, h);
		g.fillStyle = P.cream;
		g.textAlign = 'center';
		g.font = `700 62px ${SANS}`;
		g.fillText('Directory', w / 2, 86);
		g.fillRect(44, 116, w - 88, 6);
		g.textAlign = 'left';
		['Home', 'Workshop', 'Library', 'Theatre', 'Community Center', 'City Hall'].forEach((t, i) => {
			g.fillStyle = i === 5 ? '#E8B865' : P.cream;
			g.font = `700 48px ${SANS}`;
			g.fillText(t, 48, 196 + i * 88);
		});
	});
const notice = (t, c) =>
	tex(320, 420, (g, w, h) => {
		g.fillStyle = P.paper;
		g.fillRect(0, 0, w, h);
		g.fillStyle = c;
		g.fillRect(0, 0, w, 26);
		g.fillStyle = '#2a1a10';
		g.font = `600 54px ${SERIF}`;
		let y = wrap(g, t, 24, 96, w - 40, 56);
		g.fillStyle = 'rgba(42,26,16,.22)';
		for (y += 40; y < h - 20; y += 28) g.fillRect(24, y, w - 50 - (y % 4) * 18, 11);
	});
const plaque = () =>
	tex(420, 290, (g, w, h) => {
		g.fillStyle = P.brassDark;
		g.fillRect(0, 0, w, h);
		g.strokeStyle = P.cream;
		g.lineWidth = 6;
		g.strokeRect(18, 18, w - 36, h - 36);
		g.fillStyle = P.cream;
		g.textAlign = 'center';
		g.font = `600 62px ${SERIF}`;
		g.fillText('About', w / 2, 118);
		g.fillText('this site', w / 2, 186);
		g.font = `700 34px ${SANS}`;
		g.fillText('MMXXVI', w / 2, 242);
	});
const serving = () =>
	tex(330, 130, (g, w, h) => {
		g.fillStyle = P.ink;
		g.fillRect(0, 0, w, h);
		g.fillStyle = P.cream;
		g.font = `700 32px ${SANS}`;
		g.fillText('Now', 24, 54);
		g.fillText('serving', 24, 92);
		g.fillStyle = '#ffb548';
		g.font = `700 104px ${SANS}`;
		g.fillText('01', 178, 102);
	});
const clock = () =>
	tex(256, 256, (g, w) => {
		g.fillStyle = P.paper;
		g.fillRect(0, 0, w, w);
		g.strokeStyle = g.fillStyle = P.ink;
		g.lineCap = 'round';
		for (let i = 0; i < 12; i++) {
			const a = (i * Math.PI) / 6;
			g.lineWidth = i % 3 ? 7 : 13;
			g.beginPath();
			g.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92);
			g.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108);
			g.stroke();
		}
		g.lineWidth = 14;
		g.beginPath();
		g.moveTo(128, 128);
		g.lineTo(170, 84);
		g.moveTo(128, 128);
		g.lineTo(118, 44);
		g.stroke();
	});
export const flagTex = () =>
	tex(420, 260, (g, w, h) => {
		g.fillStyle = '#efe8da';
		g.fillRect(0, 0, w, h);
		g.fillStyle = '#6f9fc4';
		g.fillRect(0, 42, w, 44);
		g.fillRect(0, h - 86, w, 44);
		g.fillStyle = '#b3202c';
		for (let i = 0; i < 4; i++) {
			g.beginPath();
			for (let k = 0; k < 12; k++) {
				const r = k % 2 ? 13 : 32,
					a = (k * Math.PI) / 6;
				g.lineTo(75 + i * 90 + Math.sin(a) * r, h / 2 - Math.cos(a) * r);
			}
			g.fill();
		}
	});

export const build = (g, { content, item }) => {
	const br = paint(P.brass, 'metal');
	shell(g, P.limestone, P.cream);
	tiles(g, ['#cfc3ac', '#68728a'], 10, 8, (i, j) => (i % 3 === 1 && j % 3 === 1 ? 1 : 0));
	// columns, echoing the front of the building
	[-3.62, 1.95].forEach((x) => {
		box(g, 0.68, 0.2, 0.68, P.cream, x, 0, BACK + 0.4, 0.06);
		cyl(g, 0.23, 0.27, 2.75, P.cream, x, 0.18, BACK + 0.4, 0.04);
		box(g, 0.68, 0.22, 0.68, P.cream, x, 2.9, BACK + 0.4, 0.07);
	});
	[-1.9, 1.15, 2.85].forEach((z, i) => {
		if (i) return;
		box(g, 0.16, 2.95, 0.5, P.cream, LEFT + 0.06, 0.2, z - 0.75, 0.05);
	});
	// service counter with three windows
	const cx = -0.83,
		cw = 4.9,
		cz = BACK + 0.6,
		wd = P.walnutLight;
	box(g, cw, 1.0, 0.72, wd, cx, 0, cz, 0.05);
	for (let i = 0; i < 6; i++)
		box(g, 0.66, 0.62, 0.06, P.walnut, cx - 2.02 + i * 0.81, 0.2, cz + 0.36, 0.035);
	box(g, cw + 0.16, 0.13, 0.92, P.cream, cx, 1.0, cz + 0.04, 0.05);
	box(g, cw, 1.25, 0.1, '#3a281f', cx, 1.1, cz - 0.42, 0.02);
	box(g, cw, 0.62, 0.3, wd, cx, 2.28, cz - 0.06, 0.06);
	[
		['1', 'accessibility'],
		['2', 'privacy-settings'],
		['3', 'feedback']
	].forEach(([n, id], i) => {
		const e = byId(content, id),
			t = e?.short ?? e?.title ?? '';
		const wg = item(e, g);
		const x = cx + (i - 1) * 1.62,
			z = cz + 0.02;
		box(wg, 1.3, 1.1, 0.05, glow('#ffae4a', 0.5), x, 1.14, cz - 0.34, 0.01).castShadow = false;
		box(wg, 0.5, 0.5, 0.06, P.walnut, x + 0.3, 1.14, cz - 0.28, 0.03);
		[-1, 1].forEach((k) => box(wg, 0.14, 1.18, 0.18, P.cream, x + k * 0.73, 1.12, z, 0.05));
		for (let b = 0; b < 5; b++) cyl(wg, 0.022, 0.022, 0.5, br, x - 0.46 + b * 0.23, 1.78, z);
		const ra = cyl(wg, 0.028, 0.028, 1.32, br, x - 0.66, 1.78, z);
		ra.rotation.z = -Math.PI / 2;
		box(wg, 1.52, 0.42, 0.07, P.cream, x, 2.38, z + 0.11, 0.05);
		print(wg, 1.42, 0.33, win(n, t), x, 2.59, z + 0.15, { lit: 0.14 });
		const bz = cz + 0.3,
			bx = x + 0.42;
		cyl(wg, 0.1, 0.11, 0.03, P.ink, bx, 1.13, bz, 0.01);
		put(wg, new THREE.SphereGeometry(0.088, 24, 14, 0, 7, 0, Math.PI / 2), br, bx, 1.155, bz);
		ball(wg, 0.02, br, bx, 1.255, bz);
		pool(wg, x, 1.7, cz + 0.75, 0.8, 2);
	});
	// clock, now serving
	const ck = cyl(g, 0.31, 0.31, 0.1, br, cx - 0.81, 3.06, BACK + 0.32, 0.03);
	ck.rotation.x = Math.PI / 2;
	const cf = new THREE.Mesh(
		new THREE.CircleGeometry(0.255, 40),
		new THREE.MeshStandardMaterial({
			map: clock(),
			roughness: 0.6,
			emissive: '#fff',
			emissiveMap: clock(),
			emissiveIntensity: 0.12
		})
	);
	cf.position.set(cx - 0.81, 3.06, BACK + 0.425);
	g.add(cf);
	ck.position.y = 3.06;
	box(g, 0.95, 0.4, 0.12, P.ink, cx + 0.81, 2.94, BACK + 0.36, 0.04);
	print(g, 0.88, 0.34, serving(), cx + 0.81, 3.14, BACK + 0.425, { lit: 0.6 });
	// suggestion box
	const sb = item(byId(content, 'feedback'), g, 1.95, 0, -1.15, { ry: -0.2 });
	cyl(sb, 0.27, 0.3, 0.08, P.ink, 0, 0, 0);
	cyl(sb, 0.07, 0.07, 0.95, P.ink, 0, 0, 0);
	box(sb, 0.74, 0.58, 0.5, P.navy, 0, 0.95, 0, 0.07);
	box(sb, 0.42, 0.03, 0.1, P.ink, 0, 1.515, 0, 0.01);
	box(sb, 0.3, 0.2, 0.02, P.paper, 0.02, 1.48, 0, 0.005);
	print(
		sb,
		0.64,
		0.2,
		sign('Suggestions', { bg: P.cream, fg: '#2a1a10', w: 420, h: 130, size: 62, sp: 0 }),
		0,
		1.27,
		0.256
	);
	// queue posts, number dispenser
	const q = [
		[-1.95, -1.25],
		[-1.95, -0.2],
		[-0.35, -0.2]
	];
	q.forEach(([x, z]) => {
		cyl(g, 0.17, 0.2, 0.07, br, x, 0, z);
		cyl(g, 0.04, 0.04, 0.9, br, x, 0.05, z);
		ball(g, 0.075, br, x, 0.98, z);
	});
	[
		[0, 1],
		[1, 2]
	].forEach(([a, b]) => {
		const [p, r] = [q[a], q[b]];
		tube(
			g,
			[
				[p[0], 0.88, p[1]],
				[(p[0] * 3 + r[0]) / 4, 0.7, (p[1] * 3 + r[1]) / 4],
				[(p[0] + r[0]) / 2, 0.64, (p[1] + r[1]) / 2],
				[(p[0] + r[0] * 3) / 4, 0.7, (p[1] + r[1] * 3) / 4],
				[r[0], 0.88, r[1]]
			],
			0.04,
			paint(P.crimson, 'matte')
		);
	});
	cyl(g, 0.2, 0.23, 0.07, P.ink, 0.62, 0, -0.95);
	cyl(g, 0.05, 0.05, 0.85, P.ink, 0.62, 0, -0.95);
	box(g, 0.34, 0.42, 0.26, paint(P.crimson, 'gloss'), 0.62, 0.82, -0.95, 0.09);
	box(g, 0.13, 0.15, 0.02, P.paper, 0.62, 0.8, -0.8, 0.005);
	// left wall: notices and cornerstone plaque
	const wl = grp(g, LEFT, 0, 0, Math.PI / 2);
	const nb = item(byId(content, 'privacy-policy'), wl, 0, 0, 0, { face: FACE.left });
	box(nb, 2.35, 1.45, 0.14, wd, 0.35, 1.2, 0.06, 0.06);
	box(nb, 2.12, 1.22, 0.04, '#c49a66', 0.35, 1.315, 0.125, 0.02);
	[
		['Privacy policy', P.navy, -0.33, 0.04],
		['Hours', P.crimson, 0.35, -0.04],
		['Public meeting', P.copper, 1.03, 0.03]
	].forEach(([t, c, x, a], i) => {
		const p = print(nb, 0.58, 0.77, notice(t, c), x, 1.92 - (i % 2) * 0.05, 0.16);
		p.rotation.z = a;
		p.castShadow = true;
		ball(nb, 0.042, i ? P.brass : P.crimson, x, 2.24 - (i % 2) * 0.05, 0.19);
	});
	const pq = item(byId(content, 'about-this-site'), wl, 0, 0, 0, { face: [1, 0.15, -0.7] }); // seen from behind the directory sign
	box(pq, 1.15, 0.84, 0.1, br, -2.0, 1.28, 0.05, 0.05);
	print(pq, 1.02, 0.71, plaque(), -2.0, 1.7, 0.105);
	// directory board
	const di = item(byId(content, 'directory'), g, -1.75, 0, 2.15, {
		ry: 0.72,
		face: [0.66, 0, 0.75]
	});
	box(di, 1.36, 0.1, 0.6, P.ink, 0, 0, 0, 0.04);
	[-0.5, 0.5].forEach((x) => box(di, 0.1, 0.8, 0.1, br, x, 0.05, 0, 0.03));
	box(di, 1.36, 1.66, 0.13, P.cream, 0, 0.62, 0, 0.07);
	print(di, 1.2, 1.5, directory(), 0, 1.45, 0.07, { lit: 0.12 });
	// flag
	cyl(g, 0.24, 0.28, 0.1, br, -3.6, 0, -0.1 - 1.9 + 0.35);
	cyl(g, 0.04, 0.04, 2.55, br, -3.6, 0, -1.65);
	ball(g, 0.08, br, -3.6, 2.6, -1.65);
	const fg = new THREE.PlaneGeometry(1.05, 0.66, 30, 2),
		po = fg.attributes.position;
	for (let i = 0; i < po.count; i++) {
		const u = (po.getX(i) + 0.525) / 1.05;
		po.setZ(i, Math.sin(u * 8) * 0.07 * u);
		po.setY(i, po.getY(i) - u * 0.1);
	}
	fg.computeVertexNormals();
	const fl = put(
		g,
		fg,
		new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.85 }),
		-3.12,
		2.14,
		-1.42
	);
	fl.rotation.y = -0.45;
	// lost and found
	const lf = item(byId(content, 'lost-and-found'), g, 3.2, 0, BACK + 0.42, { face: [-0.45, 0, 1] });
	box(lf, 1.75, 2.35, 0.08, '#3a281f', 0, 0, -0.3, 0.02);
	[-0.84, 0.84].forEach((x) => box(lf, 0.13, 2.45, 0.72, wd, x, 0, 0, 0.05));
	box(lf, 1.66, 0.88, 0.1, wd, 0, 0, 0.3, 0.04);
	box(lf, 1.86, 0.11, 0.6, P.cream, 0, 0.88, 0.2, 0.04);
	box(lf, 1.6, 0.08, 0.5, wd, 0, 1.58, -0.04, 0.03);
	box(lf, 1.9, 0.5, 0.16, P.ink, 0, 2.36, 0.3, 0.07);
	print(
		lf,
		1.76,
		0.38,
		sign('Lost & Found', { w: 560, h: 121, bg: P.ink, fg: P.cream, size: 76, sp: 2 }),
		0,
		2.61,
		0.385,
		{ lit: 0.3 }
	);
	halo(lf, 1.5, 0, 1.9, 0.2, 0.16);
	pool(lf, 0, 2.0, 0.75, 0.9, 2);
	const um = grp(lf, -0.56, 0.96, 0.16);
	um.scale.setScalar(0.82);
	const uc = put(um, new THREE.ConeGeometry(0.15, 0.5, 20), P.plum, 0, 0.35, 0);
	uc.rotation.z = Math.PI + 0.12;
	torus(um, 0.05, 0.018, P.walnut, 0.02, 0.63, 0, Math.PI);
	cyl(um, 0.016, 0.016, 0.1, P.walnut, -0.03, 0.55, 0);
	box(lf, 0.24, 0.3, 0.13, paint(P.crimson, 'matte'), -0.2, 0.99, 0.16, 0.06);
	box(lf, 0.1, 0.16, 0.1, paint(P.crimson, 'matte'), -0.07, 1.06, 0.16, 0.045);
	for (let i = 0; i < 5; i++)
		box(
			lf,
			0.12,
			0.13,
			0.28,
			paint(i % 2 ? P.navy : P.brass, 'matte'),
			0.16 + i * 0.115,
			0.99,
			0.14,
			0.04
		);
	const ky = torus(lf, 0.075, 0.018, br, 0.0, 1.0, 0.36);
	ky.rotation.x = Math.PI / 2;
	box(lf, 0.05, 0.02, 0.14, br, 0.05, 0.99, 0.43, 0.008);
	box(lf, 0.46, 0.3, 0.26, paint(P.navy, 'gloss'), -0.36, 1.66, 0, 0.07);
	torus(lf, 0.085, 0.02, P.ink, -0.36, 1.95, 0, Math.PI);
	box(lf, 0.26, 0.17, 0.02, P.water, 0.1, 1.67, 0.1, 0.008).rotation.x = -0.15;
	const dk = grp(lf, 0.5, 1.66, 0.06, -0.3);
	const db = ball(dk, 0.16, paint('#d9a13a', 'gloss'), 0, 0.12, 0);
	db.scale.set(1.25, 0.8, 0.95);
	ball(dk, 0.105, paint('#d9a13a', 'gloss'), -0.13, 0.28, 0);
	const bk = ball(dk, 0.05, P.terracotta, -0.245, 0.27, 0);
	bk.scale.set(1.1, 0.45, 0.9);
	[-0.05, 0.05].forEach((z) => ball(dk, 0.017, P.ink, -0.195, 0.315, z + 0.01));
	// benches, plant, sconces
	[
		[0.55, 1.35],
		[2.6, 1.35]
	].forEach(([x, z]) => {
		const b = grp(g, x, 0, z);
		[-0.12, 0.1].forEach((d) => box(b, 1.7, 0.1, 0.2, wd, 0, 0.42, d, 0.04));
		[0.62, 0.84].forEach((y) => box(b, 1.7, 0.17, 0.09, wd, 0, y, -0.24, 0.04));
		[-0.7, 0.7].forEach((e) => {
			box(b, 0.12, 0.44, 0.5, P.ink, e, 0, -0.02, 0.04);
			box(b, 0.12, 0.6, 0.1, P.ink, e, 0.42, -0.29, 0.04);
		});
	});
	pool(g, -0.8, 2.9, 0.2, 3.2, 6);
	pool(g, 2.6, 2.8, 0.4, 2.2, 5);
	plant(g, -3.45, 0.75, 1.0, P.navy);
	[[LEFT + 0.2, 2.75, 1.05]].forEach(([x, y, z]) => {
		box(g, 0.1, 0.26, 0.12, br, LEFT + 0.05, y - 0.32, z, 0.03);
		bulb(g, 0.13, x, y, z, { light: 0.5, dist: 3, h: 5 });
	});
};
