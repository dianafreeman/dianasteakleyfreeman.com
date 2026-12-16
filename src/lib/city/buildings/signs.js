import { THREE } from '../core/three.js';
import { C, V, rnd } from '../core/env.js';
import { scene } from '../core/renderer.js';
import { mat, rbox } from '../core/materials.js';
import { CONTENT } from '../content/places.js';
import { contentGroups } from '../buildings/build.js';

const PINC = { hall: '#ff4a3d' };
const RAILC = '#f1e4cc';
const WORD = {
	home: 'HOME',
	workshop: 'WORK',
	library: 'BOOKS',
	hall: 'TALKS',
	gallery: 'ART',
	coffee: 'POEMS'
};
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
const pins = [];
CONTENT.forEach((c) => {
	const k = contentGroups.get(c.id);
	k.ring.visible = false;
	// Places that aren't open yet are hidden, and get no light or sign of their own.
	if (c.stage !== 'launch') return;
	const spot = new THREE.SpotLight(
		C('#ffe2b8'),
		c.kind === 'twoflat' ? 16 : 29,
		14,
		0.42,
		0.65,
		1.4
	);
	spot.position.set(c.x + 2.2, 6.5, c.z + 4.5);
	spot.target.position.set(c.x, 0.8, c.z);
	scene.add(spot, spot.target);
	if (c.kind !== 'theater') {
		const sg = k.sign;
		if (!sg) return;
		k.signTop = k.top;
		pins.push({ c, pin: sg.sg, neon: sg.m, bulbs: [], glowL: null, base: sg.base });
		return;
	}
	const col = PINC[c.id] || '#ff5a78',
		word = 'THEATRE',
		n = word.length;
	const H = n * 0.3 + 0.2,
		Wd = 0.46,
		T = 0.12;
	const g = new THREE.Group();
	g.userData.content = c.id;
	const fx = c.x + c.w / 2,
		fz = c.z + c.d / 2;
	g.position.set(fx + 0.2, 1.75 + H / 2, fz + 0.2);
	g.rotation.y = Math.PI / 4;
	scene.add(g);
	rbox(Wd, H, T, mat('#2a1d2c'), 0, -H / 2, 0, g, 0.04);
	rbox(Wd + 0.1, 0.08, T + 0.06, mat('#3a2c3c'), 0, H / 2, 0, g, 0.02);
	rbox(Wd + 0.06, 0.06, T + 0.04, mat('#3a2c3c'), 0, -H / 2 - 0.06, 0, g, 0.02);
	const tex = neonTex(word, col);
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
	const glowL = new THREE.PointLight(C(col), 0.55, 3.2, 2);
	glowL.position.set(0, 0, 0.45);
	g.add(glowL);
	k.signTop = V(g.position.x, g.position.y + H / 2 + 0.3, g.position.z);
	g.userData.phase = rnd() * 6;
	pins.push({ c, pin: g, neon, bulbs, glowL, base: 2.0, isNeon: true });
});

export { PINC, RAILC, WORD, neonTex, bulbOn, bulbOff, bulbGeo, pins };
