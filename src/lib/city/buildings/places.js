import { THREE } from '../core/three.js';
import { C, V } from '../core/env.js';
import { PAL, addWindows, ctx, cyl, glowMat, mat, rbox, rgeo, texFor } from '../core/materials.js';
import { SANS, SERIF, labelTex, pediment, plaque, spaced } from '../core/labels.js';
import { roofMat, twoflat, waterTower } from '../buildings/kit.js';

// The places that can be clicked. building(c) builds one from its entry in content/places.json
// (kind, footprint, height, color) and returns its parts without adding them to the scene; the
// city adds them in buildings/build.js. The parts the city moves or reads later: the group g, the
// door's hinge, the hover ring, the construction lot shown while a place isn't open, the sign,
// and points for the door, the door light and the label.
const building = (c) => {
	ctx.ownMats = true;
	const g = new THREE.Group();
	g.userData.content = c.id;
	const { x, z, w, d, h } = c,
		m = mat(c.color, { tex: texFor(c.color) });
	let sign = null;
	if (c.kind === 'twoflat') {
		twoflat(g, x, z, w, d, h, c.color, false, true, { litP: 1 });
	} else if (c.kind === 'loft') {
		rbox(w, h, d, m, x, 0.14, z, g, 0.07);
		rbox(w + 0.12, 0.14, d + 0.12, mat('#8f4d42'), x, 0.14 + h - 0.06, z, g, 0.04);
		addWindows(x, z, w, d, 0.14, h, {
			sx: 0.32,
			sy: 0.38,
			gx: 0.6,
			gy: 0.75,
			skipFront: true,
			litP: 0.7,
			top: 1.0
		});
		waterTower(g, x + w * 0.22, 0.14 + h + 0.08, z - d * 0.15);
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
			x,
			0.14 + h - 0.62,
			z + d / 2 + 0.012,
			0.95
		);
	} else if (c.kind === 'library') {
		const stone = mat(PAL.lime, { tex: 'stone' });
		rbox(w, h, d, m, x, 0.14, z, g, 0.06);
		rbox(w + 0.14, 0.16, d + 0.14, stone, x, 0.14 + h - 0.06, z, g, 0.04);
		rbox(w * 0.62, 0.38, d * 0.55, stone, x, 0.14 + h + 0.08, z - 0.15, g, 0.04);
		const fz = z + d / 2;
		rbox(w - 0.1, 0.1, 1.05, stone, x, 0.14, fz + 0.45, g, 0.02);
		rbox(w - 0.35, 0.09, 0.85, stone, x, 0.24, fz + 0.38, g, 0.02);
		[-1.18, -0.72, -0.36, 0.36, 0.72, 1.18].forEach((dx) => {
			cyl(0.075, 0.085, 1.5, stone, x + dx, 0.33, fz + 0.55, g, 14);
			rbox(0.2, 0.07, 0.2, stone, x + dx, 1.8, fz + 0.55, g, 0.01);
		});
		rbox(w - 0.15, 0.28, 0.72, stone, x, 1.86, fz + 0.32, g, 0.02);
		pediment(g, x, 2.14, fz + 0.32, w - 0.15, 0.7, 0.42, stone);
		addWindows(x, z, w, d, 0.14, h, {
			sx: 0.2,
			sy: 0.6,
			gx: 0.48,
			gy: 0.9,
			skipFront: true,
			skipAt: 0,
			skipH: 3,
			litP: 0.8
		});
		const tex = labelTex(900, 120, (g2, W, H) => {
			g2.fillStyle = '#e4dac8';
			g2.fillRect(0, 0, W, H);
			g2.fillStyle = '#4e463d';
			g2.font = `600 80px ${SERIF}`;
			g2.textBaseline = 'middle';
			spaced(g2, 'LIBRARY', W / 2, H / 2 + 4, 22);
		});
		sign = plaque(g, tex, w - 0.6, ((w - 0.6) * 120) / 900, x, 2.0, fz + 0.685, 1.0);
	} else if (c.kind === 'theater') {
		rbox(w, h, d, m, x, 0.14, z, g, 0.07);
		const fz = z + d / 2,
			stone = mat('#e6ddcd', { tex: 'stone' });
		rbox(w + 0.1, 0.45, 0.3, stone, x, 0.14 + h - 0.1, fz - 0.1, g, 0.04);
		rbox(w + 0.14, 0.14, d + 0.14, stone, x, 0.14 + h - 0.06, z, g, 0.04);
		[-1.2, -0.45, 0.45, 1.2].forEach((dx) =>
			rbox(0.16, h - 1.4, 0.08, stone, x + dx, 1.62, fz + 0.02, g, 0.02)
		);
		rbox(1.0, 1.25, 0.06, stone, x, 1.72, fz + 0.03, g, 0.02);
		const win = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.08, 0.02), glowMat('#ffcf87', 0.2));
		win.position.set(x, 2.32, fz + 0.065);
		g.add(win);
		for (let i = 1; i < 4; i++)
			rbox(0.03, 1.08, 0.03, stone, x - 0.41 + i * 0.205, 1.78, fz + 0.08, g, 0.005);
		rbox(0.82, 0.03, 0.03, stone, x, 2.5, fz + 0.08, g, 0.005);
		rbox(w - 0.1, 0.42, 0.62, mat('#2a1d2c'), x, 1.18, fz + 0.31, g, 0.04);
		const bulbs = glowMat('#fff0c4', 2.2);
		[1.2, 1.6].forEach((by) => {
			for (let i = 0; i < 13; i++) {
				const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), bulbs);
				b.position.set(x - (w - 0.3) / 2 + (i * (w - 0.3)) / 12, by, fz + 0.63);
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
		plaque(g, board, w - 0.5, ((w - 0.5) * 110) / 800, x, 1.4, fz + 0.625, 1.25);
		[-0.62, 0.62].forEach((dx) => {
			const gd = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.7, 0.02), glowMat('#ffd9a0', 0.25));
			gd.position.set(x + dx, 0.5, fz + 0.012);
			g.add(gd);
		});
		addWindows(x, z, w, d, 0.14, h, { skipFront: true, skipAt: 0, skipH: 4 });
	} else if (c.kind === 'community') {
		rbox(w, h, d, m, x, 0.14, z, g, 0.06);
		rbox(w + 0.12, 0.22, d + 0.12, mat('#b08a66'), x, 0.14 + h - 0.1, z, g, 0.03);
		rbox(w - 0.04, 0.03, d - 0.04, roofMat(), x, 0.14 + h + 0.12, z, g, 0.01);
		addWindows(x, z, w, d, 0.14, h, {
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
		const fz = z + d / 2;
		rbox(1.4, 0.24, 0.6, mat('#22304a'), x, 1.2, fz + 0.3, g, 0.03);
		[-0.62, 0.62].forEach((dx) =>
			cyl(0.025, 0.025, 1.06, mat('#2f3346'), x + dx, 0.14, fz + 0.55, g, 6)
		);
		const tex = labelTex(760, 120, (g2, W, H) => {
			g2.fillStyle = '#22304a';
			g2.fillRect(0, 0, W, H);
			g2.fillStyle = '#ffffff';
			g2.font = `700 64px ${SANS}`;
			g2.textBaseline = 'middle';
			spaced(g2, 'COMMUNITY CENTER', W / 2, H / 2 + 3, 4);
		});
		sign = plaque(g, tex, 1.34, (1.34 * 120) / 760, x, 1.32, fz + 0.605, 1.05);
		cyl(0.015, 0.015, 1.3, mat('#d6d2cc'), x + w / 2 - 0.15, 0.14 + h, z + d / 2 - 0.2, g, 6);
		const flag = new THREE.Mesh(
			new THREE.PlaneGeometry(0.42, 0.26),
			new THREE.MeshStandardMaterial({
				map: labelTex(210, 130, (g2, W, H) => {
					g2.fillStyle = '#fff';
					g2.fillRect(0, 0, W, H);
					g2.fillStyle = '#41b6e6';
					g2.fillRect(0, 22, W, 22);
					g2.fillRect(0, H - 44, W, 22);
					g2.fillStyle = '#e4002b';
					for (let i = 0; i < 4; i++) {
						g2.beginPath();
						const cx = 36 + i * 46,
							cy = H / 2;
						for (let k = 0; k < 12; k++) {
							const r = k % 2 ? 6 : 15,
								a = (k * Math.PI) / 6;
							g2.lineTo(cx + Math.sin(a) * r, cy - Math.cos(a) * r);
						}
						g2.fill();
					}
				}),
				side: THREE.DoubleSide,
				roughness: 0.9
			})
		);
		flag.position.set(x + w / 2 - 0.15 + 0.21, 0.14 + h + 1.12, z + d / 2 - 0.2);
		g.add(flag);
		g.userData.flag = flag;
	} else if (c.kind === 'services') {
		// A plain corner storefront, no bigger than the two-flats beside it.
		rbox(w, h, d, m, x, 0.14, z, g, 0.06);
		rbox(w + 0.12, 0.16, d + 0.12, mat(PAL.trim, { tex: 'stone' }), x, 0.14 + h - 0.08, z, g, 0.04);
		rbox(w - 0.04, 0.03, d - 0.04, roofMat(), x, 0.14 + h + 0.1, z, g, 0.01);
		addWindows(x, z, w, d, 0.14, h, {
			sx: 0.3,
			sy: 0.4,
			gx: 0.5,
			gy: 0.75,
			skipFront: true,
			skipW: w,
			skipH: h,
			litP: 0.7,
			top: 0.35
		});
		const fz = z + d / 2;
		[-0.57, 0.57].forEach((dx) => {
			const sw = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.02), glowMat('#ffe2b4', 0.2));
			sw.position.set(x + dx, 0.62, fz + 0.012);
			g.add(sw);
		});
		[
			[-0.3, 1.86],
			[0.3, 1.86]
		].forEach(([dx, wy]) => {
			const uw = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.02), glowMat('#ffd9a0', 0.18));
			uw.position.set(x + dx * 1.6, wy, fz + 0.012);
			g.add(uw);
		});
		const tex = labelTex(760, 120, (g2, W, H) => {
			g2.fillStyle = '#1f3550';
			g2.fillRect(0, 0, W, H);
			g2.fillStyle = '#ffffff';
			g2.font = `700 60px ${SANS}`;
			g2.textBaseline = 'middle';
			spaced(g2, 'CITY HALL · 311', W / 2, H / 2 + 3, 3);
		});
		sign = plaque(g, tex, w - 0.12, ((w - 0.12) * 120) / 760, x, 1.32, fz + 0.03, 1.05);
	}
	const doorX =
		c.kind === 'gallery' || c.kind === 'coffee'
			? x - w / 2 + 0.3
			: x - (c.kind === 'twoflat' ? w * 0.25 : 0);
	const doorZ = z + d / 2 + (c.kind === 'twoflat' ? 0.02 : 0.02);
	const doorY = c.kind === 'twoflat' ? 0.6 : c.kind === 'library' ? 0.33 : 0.14;
	const DOORC = {
		services: '#1f3550',
		home: '#2f4a5a',
		workshop: '#2b3a55',
		library: '#5a3a26',
		hall: '#5a1f28',
		community: '#22304a',
		gallery: '#1f2333',
		coffee: '#7a2f2a'
	};
	const stoneM = mat('#e6ddcd', { tex: 'stone' }),
		dcol = mat(DOORC[c.id] || '#2b3a55', { roughness: 0.5 }),
		panelM = mat(DOORC[c.id] || '#2b3a55', { roughness: 0.4 });
	const glow = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.02), glowMat('#ffc977', 0.25));
	glow.position.set(doorX, doorY + 0.36, doorZ - 0.005);
	g.add(glow);
	rbox(0.1, 0.96, 0.09, stoneM, doorX - 0.27, doorY, doorZ + 0.03, g, 0.02);
	rbox(0.1, 0.96, 0.09, stoneM, doorX + 0.27, doorY, doorZ + 0.03, g, 0.02);
	rbox(0.68, 0.1, 0.11, stoneM, doorX, doorY + 0.94, doorZ + 0.04, g, 0.02);
	if (c.kind === 'twoflat') {
		const tt = labelTex(420, 140, (g2, W, H) => {
			const gr = g2.createRadialGradient(W / 2, H * 0.7, 10, W / 2, H * 0.7, W * 0.6);
			gr.addColorStop(0, '#c98a4a');
			gr.addColorStop(1, '#6e4426');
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
		const transom = new THREE.Mesh(
			new THREE.BoxGeometry(0.42, 0.14, 0.02),
			glowMat('#ffd9a0', 0.35)
		);
		transom.position.set(doorX, doorY + 0.82, doorZ + 0.02);
		g.add(transom);
	}
	rbox(0.44, 0.03, 0.05, stoneM, doorX, doorY + 0.735, doorZ + 0.03, g, 0.01);
	if (c.kind !== 'twoflat' && c.kind !== 'library') {
		rbox(0.8, 0.07, 0.32, stoneM, doorX, 0.14, doorZ + 0.17, g, 0.02);
		rbox(0.66, 0.06, 0.2, stoneM, doorX, 0.21, doorZ + 0.1, g, 0.02);
	}
	if (c.kind === 'loft' || c.kind === 'library')
		rbox(
			0.86,
			0.06,
			0.42,
			mat(c.kind === 'loft' ? '#2f3346' : '#7b6f6a'),
			doorX,
			doorY + 1.08,
			doorZ + 0.2,
			g,
			0.02
		);
	[-0.42, 0.42].forEach((dx) => {
		rbox(0.04, 0.04, 0.1, mat('#2f3346'), doorX + dx, doorY + 0.62, doorZ + 0.05, g, 0.01);
		const sc = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), glowMat('#ffd79a', 1.4));
		sc.position.set(doorX + dx, doorY + 0.62, doorZ + 0.12);
		g.add(sc);
	});
	const hinge = new THREE.Group();
	hinge.position.set(doorX - 0.21, doorY, doorZ + 0.02);
	g.add(hinge);
	const door = new THREE.Mesh(rgeo(0.42, 0.72, 0.04, 0.012), dcol);
	door.position.set(0.21, 0.36, 0);
	door.castShadow = true;
	hinge.add(door);
	[0.52, 0.2].forEach((py) => {
		const pn = new THREE.Mesh(rgeo(0.3, 0.22, 0.02, 0.01), panelM);
		pn.position.set(0.21, py, 0.025);
		hinge.add(pn);
	});
	const knob = new THREE.Mesh(
		new THREE.SphereGeometry(0.022, 10, 8),
		mat('#c9b07a', { metalness: 0.8, roughness: 0.3 })
	);
	knob.position.set(0.36, 0.36, 0.04);
	hinge.add(knob);
	if (c.kind === 'twoflat') {
		const pl = new THREE.PointLight(C('#ffc977'), 0.25, 2.6, 2);
		pl.position.set(doorX, doorY + 1.15, doorZ + 0.35);
		g.add(pl);
	}
	const ring = new THREE.Mesh(
		new THREE.RingGeometry(Math.max(w, d) * 0.72, Math.max(w, d) * 0.72 + 0.1, 48),
		new THREE.MeshBasicMaterial({
			color: C('#ffd79a'),
			transparent: true,
			opacity: 0,
			side: THREE.DoubleSide
		})
	);
	ring.rotation.x = -Math.PI / 2;
	ring.position.set(x, 0.17, z);
	g.add(ring);
	const lot = new THREE.Group();
	rbox(w + 0.2, 0.04, d + 0.2, mat('#9a8f86'), x, 0.14, z, lot, 0.03);
	for (let i = 0; i <= 6; i++) {
		const t = i / 6;
		rbox(
			0.04,
			0.35,
			0.04,
			mat('#d9844e'),
			x - (w + 0.2) / 2 + t * (w + 0.2),
			0.14,
			z + (d + 0.2) / 2,
			lot,
			0.01
		);
	}
	rbox(w + 0.2, 0.04, 0.03, mat('#d9844e'), x, 0.42, z + (d + 0.2) / 2, lot, 0.01);
	ctx.ownMats = false;
	return {
		c,
		g,
		hinge,
		doorLightAt: V(doorX, doorY + 0.5, doorZ + 0.4),
		ring,
		lot,
		sign,
		door: V(doorX, doorY + 0.4, doorZ),
		top: V(
			x,
			0.14 +
				h +
				(c.kind === 'loft'
					? 1.6
					: c.kind === 'library'
						? 0.7
						: c.kind === 'community'
							? 1.5
							: 0.45),
			z
		)
	};
};

// The theatre's blade sign: neon letters stacked down both faces, ringed with bulbs, at the
// building's front right corner (c is the theatre's entry). The city adds it to the scene and
// flashes its bulbs (see buildings/signs.js).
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
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	return t;
};
const bulbOn = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 1.25) });
const bulbOff = new THREE.MeshBasicMaterial({ color: C('#5a4a3a') });
const bulbGeo = new THREE.SphereGeometry(0.026, 8, 6);
const theatreSign = (c, { word = 'THEATRE', color = '#ff5a78' } = {}) => {
	const n = word.length;
	const H = n * 0.3 + 0.2,
		Wd = 0.46,
		T = 0.12;
	const g = new THREE.Group();
	g.userData.content = c.id;
	const fx = c.x + c.w / 2,
		fz = c.z + c.d / 2;
	g.position.set(fx + 0.2, 1.75 + H / 2, fz + 0.2);
	g.rotation.y = Math.PI / 4;
	rbox(Wd, H, T, mat('#2a1d2c'), 0, -H / 2, 0, g, 0.04);
	rbox(Wd + 0.1, 0.08, T + 0.06, mat('#3a2c3c'), 0, H / 2, 0, g, 0.02);
	rbox(Wd + 0.06, 0.06, T + 0.04, mat('#3a2c3c'), 0, -H / 2 - 0.06, 0, g, 0.02);
	const tex = neonTex(word, color);
	const neon = new THREE.MeshBasicMaterial({
		map: tex,
		color: new THREE.Color(2, 2, 2),
		transparent: true,
		depthWrite: false,
		polygonOffset: true,
		polygonOffsetFactor: -3,
		polygonOffsetUnits: -3
	});
	[1, -1].forEach((side) => {
		const f = new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.04, H - 0.04), neon);
		f.position.z = side * (T / 2 + 0.004);
		if (side < 0) f.rotation.y = Math.PI;
		g.add(f);
	});
	const bulbs = [];
	for (let y = -H / 2 + 0.08; y <= H / 2 - 0.06; y += 0.14)
		[-1, 1].forEach((sx) => {
			const b = new THREE.Mesh(bulbGeo, bulbOn);
			b.position.set(sx * (Wd / 2 + 0.03), y, 0);
			g.add(b);
			bulbs.push(b);
		});
	[H / 2 - 0.25, -H / 2 + 0.25].forEach((y) =>
		rbox(0.05, 0.05, 0.3, mat('#2f3346'), 0, y, -T / 2 - 0.14, g, 0.01)
	);
	const glowL = new THREE.PointLight(C(color), 0.55, 3.2, 2);
	glowL.position.set(0, 0, 0.45);
	g.add(glowL);
	return { g, neon, bulbs, glowL, H };
};

export { building, neonTex, bulbOn, bulbOff, bulbGeo, theatreSign };
