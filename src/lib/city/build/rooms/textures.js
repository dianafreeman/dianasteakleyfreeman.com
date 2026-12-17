import {
	CanvasTexture,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	PlaneGeometry,
	SRGBColorSpace
} from '../../core/three.js';
import { C } from '../../core/env.js';
import { createStream } from '../../core/rng.js';

const textTex = (w, h, draw) => {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	const g = c.getContext('2d');
	draw(g, w, h);
	const t = new CanvasTexture(c);
	t.colorSpace = SRGBColorSpace;
	t.anisotropy = 8;
	return t;
};
const wrapText = (g, text, x, y, maxW, lh) => {
	const words = String(text).split(' ');
	let line = '',
		yy = y;
	words.forEach((w) => {
		const test = line ? line + ' ' + w : w;
		if (g.measureText(test).width > maxW && line) {
			g.fillText(line, x, yy);
			line = w;
			yy += lh;
		} else line = test;
	});
	if (line) g.fillText(line, x, yy);
};
const FONT = "'Instrument Sans', system-ui, sans-serif";
// The night skyline seen through the rooms' windows, drawn once, from its own stream, and kept
// when a room is thrown away (userData.shared, see run/room.js).
let skyline = null;
const skylineTex = () => (skyline ??= shared(textTex(512, 256, drawSkyline)));
const shared = (t) => {
	t.userData.shared = true;
	return t;
};
const drawSkyline = (g, w, h) => {
	const { rnd } = createStream('skyline');
	const gr = g.createLinearGradient(0, 0, 0, h);
	gr.addColorStop(0, '#1c2748');
	gr.addColorStop(0.6, '#4f5f99');
	gr.addColorStop(1, '#e3a98f');
	g.fillStyle = gr;
	g.fillRect(0, 0, w, h);
	g.fillStyle = '#1a2038';
	[
		[20, 110],
		[70, 150],
		[110, 95],
		[150, 170],
		[215, 120],
		[300, 140],
		[380, 105],
		[440, 160]
	].forEach(([x, hh]) => g.fillRect(x, h - hh, 42, hh));
	[
		[0, 200],
		[26, 170],
		[52, 215],
		[78, 185]
	].forEach(([dx, hh]) => g.fillRect(232 + dx * 0.5, h - hh, 14, hh));
	g.fillRect(246, h - 250, 2, 40);
	g.fillRect(256, h - 240, 2, 30);
	g.beginPath();
	g.moveTo(330, h);
	g.lineTo(338, h - 200);
	g.lineTo(362, h - 200);
	g.lineTo(370, h);
	g.fill();
	g.fillRect(341, h - 238, 2, 38);
	g.fillRect(357, h - 238, 2, 38);
	g.fillStyle = '#ffcf87';
	for (let i = 0; i < 260; i++) {
		const x = rnd() * w,
			y = h - rnd() * 150;
		g.fillRect(x, y, 2, 2);
	}
};
const photoTex = (title, sub, hue) =>
	textTex(320, 256, (g, w, h) => {
		const gr = g.createLinearGradient(0, 0, w, h);
		gr.addColorStop(0, hue[0]);
		gr.addColorStop(1, hue[1]);
		g.fillStyle = gr;
		g.fillRect(0, 0, w, h);
		g.fillStyle = 'rgba(255,255,255,.92)';
		g.font = `700 64px ${FONT}`;
		g.fillText(title, 22, 92);
		g.font = `600 26px ${FONT}`;
		wrapText(g, sub, 22, 150, w - 40, 32);
	});
const screenTex = (title, i) =>
	textTex(400, 256, (g, w, h) => {
		g.fillStyle = '#0f1424';
		g.fillRect(0, 0, w, h);
		g.fillStyle = '#1d2540';
		g.fillRect(0, 0, w, 40);
		g.fillStyle = ['#7fd1c7', '#ffcf87', '#9fb3ff', '#f2a7b8', '#b5e08c', '#ffd9a0'][i % 6];
		g.fillRect(14, 14, 12, 12);
		g.fillStyle = '#e8ecf7';
		g.font = `600 20px ${FONT}`;
		g.fillText(title, 36, 27);
		for (let r = 0; r < 5; r++) {
			g.fillStyle = '#283252';
			g.fillRect(16, 60 + r * 36, w - 32, 22);
			g.fillStyle = r === i % 5 ? '#ffcf87' : '#5d6c9a';
			g.fillRect(16, 60 + r * 36, 80 + ((r * 53 + i * 31) % 220), 22);
		}
	});
const coverTex = (title, hue) =>
	textTex(200, 280, (g, w, h) => {
		g.fillStyle = hue;
		g.fillRect(0, 0, w, h);
		g.fillStyle = 'rgba(255,255,255,.18)';
		g.fillRect(14, 14, w - 28, h - 28);
		g.fillStyle = '#ffffff';
		g.font = `700 22px ${FONT}`;
		wrapText(g, title, 24, 56, w - 48, 26);
	});
const slideTex = (title, sub) =>
	textTex(512, 288, (g, w, h) => {
		g.fillStyle = '#f6f1e8';
		g.fillRect(0, 0, w, h);
		g.fillStyle = '#c9583e';
		g.fillRect(36, 36, 44, 8);
		g.fillStyle = '#1f2333';
		g.font = `700 40px ${FONT}`;
		wrapText(g, title, 36, 100, w - 72, 46);
		g.fillStyle = '#5d6275';
		g.font = `500 22px ${FONT}`;
		g.fillText(sub, 36, h - 40);
	});
const artTex = (i) =>
	textTex(256, 320, (g, w, h) => {
		const k = i % 4;
		if (k === 0) {
			['#d7d8db', '#9a9ca1', '#c9583e', '#5c5e64', '#2a292d'].forEach((c, j) => {
				g.fillStyle = c;
				g.fillRect(0, (j * h) / 5, w, h / 5 + 1);
			});
		} else if (k === 1) {
			g.fillStyle = '#ece9e2';
			g.fillRect(0, 0, w, h);
			g.fillStyle = '#c9583e';
			g.beginPath();
			g.arc(w * 0.6, h * 0.45, 70, 0, 7);
			g.fill();
			g.fillStyle = '#1a191c';
			for (let y = 30; y < h - 30; y += 14) g.fillRect(20, y, 70, 3);
		} else if (k === 2) {
			g.fillStyle = '#232327';
			g.fillRect(0, 0, w, h);
			g.fillStyle = '#cfd0d3';
			for (let r = 0; r < 5; r++)
				for (let c = 0; c < 4; c++) {
					if ((r + c) % 3) g.fillRect(24 + c * 56, 24 + r * 58, 34, 34);
					else {
						g.beginPath();
						g.arc(41 + c * 56, 41 + r * 58, 17, 0, 7);
						g.fill();
					}
				}
		} else {
			const gr = g.createLinearGradient(0, 0, 0, h);
			gr.addColorStop(0, '#3d7f95');
			gr.addColorStop(1, '#e3a98f');
			g.fillStyle = gr;
			g.fillRect(0, 0, w, h);
			g.fillStyle = '#1a2038';
			g.fillRect(0, h * 0.7, w, h * 0.3);
		}
	});
const cardTex = (title) =>
	textTex(220, 160, (g, w, h) => {
		g.fillStyle = '#fbf7ef';
		g.fillRect(0, 0, w, h);
		g.fillStyle = '#c9583e';
		g.fillRect(16, 16, 30, 5);
		g.fillStyle = '#1f2333';
		g.font = `700 22px ${FONT}`;
		wrapText(g, title, 16, 52, w - 32, 25);
		g.fillStyle = '#8a8f9f';
		for (let y = 110; y < h - 12; y += 12) g.fillRect(16, y, w - 50 - (y % 30), 3);
	});
const basicPlane = (w, h, tex, parent, x, y, z, ry = 0, rx = 0) => {
	const m = new Mesh(
		new PlaneGeometry(w, h),
		new MeshStandardMaterial({
			map: tex,
			roughness: 0.7,
			emissive: C('#ffffff'),
			emissiveMap: tex,
			emissiveIntensity: 0.12,
			polygonOffset: true,
			polygonOffsetFactor: -3,
			polygonOffsetUnits: -3
		})
	);
	m.position.set(x, y, z);
	m.rotation.set(rx, ry, 0);
	parent.add(m);
	return m;
};
const glowPlane = (w, h, tex, parent, x, y, z, ry = 0, rx = 0) => {
	const m = new Mesh(
		new PlaneGeometry(w, h),
		new MeshBasicMaterial({
			map: tex,
			toneMapped: false,
			polygonOffset: true,
			polygonOffsetFactor: -3,
			polygonOffsetUnits: -3
		})
	);
	m.position.set(x, y, z);
	m.rotation.set(rx, ry, 0);
	parent.add(m);
	return m;
};

export {
	textTex,
	wrapText,
	FONT,
	skylineTex,
	photoTex,
	screenTex,
	coverTex,
	slideTex,
	artTex,
	cardTex,
	basicPlane,
	glowPlane
};
