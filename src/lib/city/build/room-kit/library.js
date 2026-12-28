import * as THREE from 'three';
import {
	archAt,
	BACK,
	ball,
	box,
	chair,
	cyl,
	FACE,
	fit,
	fitLine,
	glow,
	grp,
	halo,
	LEFT,
	ofType,
	P,
	paint,
	plate,
	pool,
	print,
	put,
	rnd,
	SANS,
	SERIF,
	shell,
	tex,
	tiles,
	torus,
	wainscot
} from './kit.js';

const journal = (e, hue) =>
	tex(300, 420, (g, w, h) => {
		g.fillStyle = P.paper;
		g.fillRect(0, 0, w, h);
		g.fillStyle = hue;
		g.fillRect(0, 0, w, 104);
		g.fillStyle = '#fff';
		g.font = `700 40px ${SANS}`;
		fitLine(g, (e.venue ?? 'Journal').toUpperCase(), 26, 68, w - 46, { size: 40, min: 18 });
		g.fillStyle = '#2a1a10';
		fit(g, e.title, { x: 26, y: 128, w: w - 48, h: h - 128 - 86, size: 54, min: 20 });
		g.fillStyle = hue;
		g.fillRect(26, h - 62, 84, 10);
	});
const chapter = (e) =>
	tex(300, 420, (g, w, h) => {
		g.fillStyle = P.plumDark;
		g.fillRect(0, 0, w, h);
		g.strokeStyle = P.cream;
		g.lineWidth = 6;
		g.strokeRect(20, 20, w - 40, h - 40);
		g.fillStyle = P.cream;
		g.textAlign = 'center';
		fit(g, e.title, { x: w / 2, y: 120, w: w - 80, h: h - 200, size: 56, min: 20 });
	});
const manuscript = (t) =>
	tex(320, 420, (g, w, h) => {
		g.fillStyle = P.paper;
		g.fillRect(0, 0, w, h);
		g.fillStyle = '#8a3b2f';
		g.font = `700 24px ${SANS}`;
		g.fillText('ESSAY', 26, 54);
		g.fillStyle = '#2a1a10';
		let y = fit(g, t, { x: 26, y: 72, w: w - 46, h: 190, size: 60, min: 22 });
		g.fillStyle = 'rgba(42,26,16,.2)';
		for (y += 34; y < h - 24; y += 24) g.fillRect(26, y, w - 56 - (y % 3) * 20, 9);
	});
const poem = (title) =>
	tex(480, 300, (g, w, h) => {
		const q = g.createLinearGradient(0, 0, w, h);
		q.addColorStop(0, '#36426a');
		q.addColorStop(1, '#86486a');
		g.fillStyle = q;
		g.fillRect(0, 0, w, h);
		g.fillStyle = P.cream;
		g.beginPath();
		g.arc(w / 2, 122, 62, 0, 7);
		g.fill();
		g.fillStyle = '#36426a';
		g.beginPath();
		g.moveTo(w / 2 - 18, 90);
		g.lineTo(w / 2 + 34, 122);
		g.lineTo(w / 2 - 18, 154);
		g.fill();
		g.fillStyle = P.cream;
		g.font = `600 44px ${SERIF}`;
		g.textAlign = 'center';
		fitLine(g, title || 'Video poem', w / 2, h - 44, w - 40, {
			size: 44,
			min: 20,
			weight: 600,
			family: SERIF
		});
	});

export const build = (g, { content, item }) => {
	const research = ofType(content, 'journal', 'chapter').slice(0, 10);
	const essays = ofType(content, 'essay').slice(0, 6);
	const [poemEntry] = ofType(content, 'video-poem');
	shell(g, P.brick, P.cream);
	tiles(g, ['#b5a999', '#a99c8a'], 8, 6);
	wainscot(g, P.cream, 0.7);
	// reading tables: one up to three essays, and past three a second behind it, so the dome
	// hangs over the middle of them
	const tables = essays.length > 3 ? [-0.8, 1.2] : [0.85],
		cx = 0.75,
		cz = tables.reduce((a, z) => a + z) / tables.length;
	// brass compass laid in the floor
	{
		const c = grp(g, -1.75, 0.004, 1.75),
			br = paint(P.brass, 'matte');
		[0.86, 0.74].forEach((r) => {
			const t = put(c, new THREE.RingGeometry(r - 0.035, r, 72), br, 0, 0.004, 0);
			t.rotation.x = -Math.PI / 2;
		});
		for (let k = 0; k < 8; k++) {
			const l = k % 2 ? 0.46 : 0.7,
				sh = new THREE.Shape([
					new THREE.Vector2(0, l),
					new THREE.Vector2(0.1, 0.1),
					new THREE.Vector2(-0.1, 0.1)
				]),
				m = put(
					c,
					new THREE.ShapeGeometry(sh),
					k % 2 ? P.brick : P.navy,
					0,
					0.006 + (k % 2 ? 0 : 0.002),
					0
				);
			m.rotation.set(-Math.PI / 2, 0, (k * Math.PI) / 4);
		}
		const d = put(c, new THREE.CircleGeometry(0.13, 32), br, 0, 0.01, 0);
		d.rotation.x = -Math.PI / 2;
	}
	// stacks: three bays, with the research ledge at eye level in the middle: one shelf of
	// volumes face out up to five, and the shelf below it as well up to ten
	const wood = P.walnutLight,
		x0 = -0.53,
		bays = [-2.73, -0.53, 1.67],
		bw = 2.2,
		ys = [0.22, 0.92, 1.62, 2.4],
		two = research.length > 5,
		ledges = two ? [2, 1] : [2],
		cols = two ? Math.ceil(research.length / 2) : research.length;
	box(g, 6.75, 3.1, 0.06, '#33221a', x0, 0, BACK + 0.12, 0.01);
	[-3.83, -1.63, 0.57, 2.77].forEach((x) =>
		box(g, 0.17, 3.02, 0.56, wood, x, 0, BACK + 0.34, 0.04)
	);
	box(g, 6.95, 0.2, 0.7, wood, x0, 2.98, BACK + 0.36, 0.06);
	box(g, 6.8, 0.24, 0.62, P.walnut, x0, 0, BACK + 0.36, 0.04);
	const dull = ['#586075', '#6a6a78', '#5d473c', '#7a6353', '#4f586c', '#6d4a40'];
	bays.forEach((bx, b) =>
		ys.forEach((y, r) => {
			box(g, bw - 0.1, 0.08, 0.52, wood, bx, y, BACK + 0.34, 0.025);
			if (b === 1 && ledges.includes(r)) return;
			const top = (ys[r + 1] ?? 2.98) - y - 0.12;
			for (let x = bx - bw / 2 + 0.13; x < bx + bw / 2 - 0.12; ) {
				const w = 0.1 + rnd() * 0.07,
					h = Math.min(top - 0.04, 0.4 + rnd() * 0.16);
				if (x + w > bx + bw / 2 - 0.1) break;
				if (rnd() < 0.07) {
					x += 0.16;
					continue;
				}
				const o = box(
					g,
					w - 0.008,
					h,
					0.34,
					paint(dull[Math.floor(rnd() * 6)]),
					x + w / 2,
					y + 0.08,
					BACK + 0.36,
					0.028
				);
				if (rnd() < 0.06) o.rotation.z = -0.14;
				x += w;
			}
		})
	);
	ledges.forEach((r) =>
		box(g, 2.0, 0.07, 0.16, paint(P.brass, 'metal'), x0, ys[r] + 0.08, BACK + 0.6, 0.025)
	);
	const covers = [P.navy, P.crimson, P.copper, P.brassDark];
	research.forEach((e, i) => {
		const row = Math.floor(i / cols),
			inRow = row ? research.length - cols : cols,
			ly = ys[ledges[row]] + 0.08;
		const c = e.type === 'chapter' ? null : covers[i % covers.length];
		const v = item(e, g, x0 + ((i % cols) - (inRow - 1) / 2) * 0.395, ly + 0.06, BACK + 0.5, {
				rx: -0.1
			}),
			w = 0.355,
			h = 0.52;
		box(v, w, h, c ? 0.07 : 0.12, c ? P.paper : P.plumDark, 0, 0, 0, 0.02);
		print(v, w - 0.02, h - 0.02, c ? journal(e, c) : chapter(e), 0, h / 2, c ? 0.037 : 0.062, {
			lit: 0.1
		});
	});
	const pl = cyl(g, 0.04, 0.04, 1.5, paint(P.brass, 'metal'), x0 - 0.75, 2.33, BACK + 0.72);
	pl.rotation.z = -Math.PI / 2;
	pool(g, x0, two ? 1.85 : 2.2, BACK + 1.15, 0.45, 2.4);
	plate(g, 'RESEARCH', 0.72, x0, ys[ledges.at(-1)] + 0.04, BACK + 0.64);
	// ladder on a brass rail
	const rail = cyl(g, 0.03, 0.03, 6.6, paint(P.brass, 'metal'), x0 - 3.3, 2.88, BACK + 0.76);
	rail.rotation.z = -Math.PI / 2;
	const la = grp(g, 1.75, 0, -1.72, 0, -0.16);
	[-0.28, 0.28].forEach((x) => box(la, 0.09, 2.92, 0.09, '#80604a', x, 0, 0, 0.03));
	for (let y = 0.32; y < 2.8; y += 0.42) box(la, 0.5, 0.07, 0.1, '#80604a', 0, y, 0, 0.025);
	// card catalogue
	box(g, 1.08, 1.16, 0.62, wood, 3.5, 0, BACK + 0.4, 0.06);
	for (let r = 0; r < 3; r++)
		for (let c = 0; c < 3; c++) {
			box(g, 0.29, 0.28, 0.06, P.walnut, 3.5 + (c - 1) * 0.32, 0.17 + r * 0.32, BACK + 0.71, 0.025);
			ball(g, 0.032, paint(P.brass, 'metal'), 3.5 + (c - 1) * 0.32, 0.31 + r * 0.32, BACK + 0.76);
		}
	cyl(g, 0.05, 0.14, 0.06, paint(P.brass, 'metal'), 3.5, 1.16, BACK + 0.4);
	ball(g, 0.2, P.water, 3.5, 1.45, BACK + 0.4);
	torus(g, 0.235, 0.02, paint(P.brass, 'metal'), 3.5, 1.45, BACK + 0.4).rotation.y = 0.5;
	// arched windows and the window seat
	archAt(g, LEFT, 1.12, -1.05, Math.PI / 2, 1.12, 1.15, { s: 5 });
	archAt(g, LEFT, 1.12, 1.75, Math.PI / 2, 1.12, 1.15, { s: 23 });
	box(g, 0.75, 0.42, 1.6, wood, LEFT + 0.42, 0, -1.0, 0.05);
	box(g, 0.72, 0.16, 1.54, paint(P.crimson, 'matte'), LEFT + 0.43, 0.42, -1.0, 0.07);
	const cu = box(g, 0.18, 0.42, 0.42, paint(P.brass, 'matte'), LEFT + 0.28, 0.56, -1.45, 0.08);
	cu.rotation.z = 0.2;
	// poetry booth
	const bt = item(poemEntry, g, LEFT + 0.06, 0, 1.75, { ry: Math.PI / 2, face: FACE.left });
	[-0.72, 0.72].forEach((x) => box(bt, 0.1, 1.45, 0.82, wood, x, 0, 0.42, 0.04));
	box(bt, 1.4, 0.1, 0.8, wood, 0, 0.72, 0.42, 0.04);
	box(bt, 1.4, 1.4, 0.07, P.walnut, 0, 0, 0.12, 0.02);
	box(bt, 0.92, 0.6, 0.1, P.ink, 0, 0.94, 0.34, 0.04);
	box(bt, 0.3, 0.16, 0.16, P.ink, 0, 0.81, 0.34, 0.03);
	print(bt, 0.82, 0.51, poem(poemEntry?.title ?? ''), 0, 1.24, 0.395, { lit: 0.75 });
	const hp = torus(bt, 0.12, 0.026, P.ink, 0.42, 0.84, 0.66, Math.PI);
	hp.rotation.x = -1.2;
	[-0.12, 0.12].forEach((d) => ball(bt, 0.055, P.crimson, 0.42 + d, 0.86, 0.68));
	chair(g, LEFT + 1.5, 1.75, -Math.PI / 2, P.walnut);
	// each essay is a manuscript on a stand with a lamp beside it, up to three to a table and
	// centered on it. With two tables the first essays are at the back.
	const table = (z, list) => {
		box(g, 3.7, 0.14, 1.3, wood, cx, 0.74, z, 0.05);
		box(g, 3.3, 0.14, 1.0, P.walnut, cx, 0.62, z, 0.03);
		[
			[-1, -1],
			[1, -1],
			[-1, 1],
			[1, 1]
		].forEach(([a, b]) => cyl(g, 0.1, 0.07, 0.64, P.walnut, cx + a * 1.62, 0, z + b * 0.46, 0.03));
		list.forEach((e, i) => {
			const x = cx + (i - (list.length - 1) / 2) * 1.16;
			const m = item(e, g, x - 0.14, 0.89, z + 0.36, { rx: -0.62, face: FACE.desk });
			box(m, 0.68, 0.82, 0.06, P.walnut, 0, 0, -0.02, 0.025);
			box(m, 0.68, 0.07, 0.13, P.walnut, 0, 0, 0.04, 0.025);
			box(m, 0.57, 0.73, 0.05, P.paper, 0, 0.05, 0.015, 0.015);
			print(m, 0.55, 0.71, manuscript(e.title), 0, 0.415, 0.042);
			const lx = x + 0.4,
				lz = z - 0.24;
			cyl(g, 0.13, 0.15, 0.06, paint(P.brass, 'metal'), lx, 0.88, lz);
			cyl(g, 0.026, 0.026, 0.44, paint(P.brass, 'metal'), lx, 0.9, lz);
			const s = put(
				g,
				new THREE.CylinderGeometry(0.14, 0.14, 0.52, 32, 1, false, 0, Math.PI),
				P.copper,
				lx,
				1.32,
				lz
			);
			s.rotation.set(0, 0, Math.PI / 2);
			s.material = s.material.clone();
			s.material.side = THREE.DoubleSide;
			const u = box(g, 0.44, 0.06, 0.12, glow('#ffc46e', 1.4), lx, 1.275, lz, 0.03);
			u.castShadow = false;
			halo(g, 0.8, lx, 1.22, lz + 0.1, 0.24);
			pool(g, lx - 0.1, 1.45, lz + 0.6, 0.1, 1.6);
		});
	};
	const atBack = tables.length > 1 ? Math.ceil(essays.length / 2) : essays.length;
	tables.forEach((z, t) => table(z, t ? essays.slice(atBack) : essays.slice(0, atBack)));
	plate(g, 'ESSAYS', 0.72, cx, 0.8, tables.at(-1) + 0.665);
	// dome: a nod to the Cultural Center, amber glass in aged copper
	const dm = grp(g, cx - 0.15, 2.72, cz - 0.25),
		R = 0.72;
	const geo = new THREE.SphereGeometry(R, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2);
	geo.scale(1, 0.55, 1);
	const gm = glow('#ffb548', 0.85);
	gm.side = THREE.DoubleSide;
	const dd = new THREE.Mesh(geo, gm);
	dm.add(dd);
	for (let k = 0; k < 8; k++) {
		const a = torus(dm, R, 0.026, P.copper, 0, 0, 0, Math.PI / 2);
		a.rotation.y = (k * Math.PI) / 4;
		a.scale.y = 0.56;
	}
	[
		[0.0, 1],
		[0.21, 0.845],
		[0.335, 0.53]
	].forEach(([y, q], i) => {
		const t = torus(dm, R * q, i ? 0.022 : 0.055, P.copper, 0, y, 0);
		t.rotation.x = Math.PI / 2;
	});
	ball(dm, 0.09, P.copper, 0, 0.42, 0);
	cyl(dm, 0.022, 0.022, 0.85, P.ink, 0, 0.42, 0);
	halo(dm, 2.0, 0, 0.1, 0, 0.2);
	pool(dm, -0.2, 0, -0.9, 3.4, 5.5);
};
