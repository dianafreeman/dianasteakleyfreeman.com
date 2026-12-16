import { THREE } from '../core/three.js';
import { C } from '../core/env.js';
import { cyl, glowMat, mat, rbox } from '../core/materials.js';

// Toy vehicles. Each builder takes options and returns a group facing +x (the direction it
// travels) and sitting on y = 0; the caller adds it to a scene. The defaults are the city's own.
const glass = mat('#28304a', { roughness: 0.3 }),
	tyre = mat('#1d1f26'),
	hub = mat('#c9ccd3'),
	trim = mat('#2a2d36');
const headlight = glowMat('#fff2d6', 0.5),
	taillight = glowMat('#ff4a3d', 0.35);
const shaded = (mesh) => {
	mesh.castShadow = mesh.receiveShadow = true;
	return mesh;
};

// A side profile (x along the length, y up) extruded across the width.
const profile = (pts, width, m) => {
	const geo = new THREE.ExtrudeGeometry(
		new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))),
		{ depth: width, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 }
	);
	geo.translate(0, 0, -width / 2);
	return shaded(new THREE.Mesh(geo, m));
};
const wheels = (g, xs, r, halfW) =>
	xs.forEach((x) =>
		[-1, 1].forEach((sd) => {
			const t = shaded(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 18), tyre));
			const h = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.48, r * 0.48, 0.062, 12), hub);
			[t, h].forEach((m) => {
				m.rotation.x = Math.PI / 2;
				m.position.set(x, r, sd * halfW);
				g.add(m);
			});
		})
	);
const lights = (g, L, y, spread) =>
	[-1, 1].forEach((sd) => {
		rbox(0.012, 0.03, 0.05, headlight, L / 2 + 0.004, y, sd * spread, g, 0.005);
		rbox(0.012, 0.025, 0.045, taillight, -L / 2 - 0.004, y, sd * spread, g, 0.005);
	});

const car = ({ color = '#e27d6a', taxi = false } = {}) => {
	const g = new THREE.Group(),
		body = mat(color),
		L = 0.62,
		W = 0.32;
	rbox(L, 0.1, W, body, 0, 0.045, 0, g, 0.03);
	[-1, 1].forEach((end) =>
		rbox(0.018, 0.028, W * 0.9, mat('#b9bcc4'), end * (L / 2 - 0.002), 0.055, 0, g, 0.008)
	);
	// Glass cabin with a sloped windshield and rear window, a body-colored roof and door pillar.
	const cab = profile(
		[
			[-0.17, 0],
			[0.13, 0],
			[0.05, 0.085],
			[-0.13, 0.085]
		],
		W * 0.8,
		glass
	);
	cab.position.y = 0.145;
	g.add(cab);
	rbox(0.2, 0.022, W * 0.86, body, -0.04, 0.228, 0, g, 0.01);
	rbox(0.028, 0.09, W * 0.86, body, -0.03, 0.142, 0, g, 0.008);
	wheels(g, [-L * 0.3, L * 0.3], 0.06, W / 2 - 0.02);
	lights(g, L, 0.1, W * 0.32);
	if (taxi) rbox(0.07, 0.03, 0.12, glowMat('#fff3c4', 0.35), -0.04, 0.25, 0, g, 0.008);
	return g;
};

const bus = ({ color = '#f4f1ec', stripe = '#3c6fb4' } = {}) => {
	const g = new THREE.Group(),
		body = mat(color),
		L = 1.3,
		W = 0.42;
	rbox(L, 0.34, W, body, 0, 0.05, 0, g, 0.05);
	rbox(L + 0.008, 0.04, W + 0.008, mat(stripe), 0, 0.12, 0, g, 0.01);
	// Side windows split by pillars, a tall windshield, a lit route sign and a curbside door.
	rbox(L - 0.2, 0.13, W + 0.008, glass, -0.04, 0.2, 0, g, 0.01);
	for (let x = -L / 2 + 0.24; x < L / 2 - 0.2; x += 0.21)
		rbox(0.025, 0.13, W + 0.014, body, x, 0.2, 0, g, 0.005);
	rbox(0.012, 0.19, W * 0.84, glass, L / 2 + 0.002, 0.16, 0, g, 0.005);
	rbox(0.012, 0.04, W * 0.6, glowMat('#ffb347', 0.45), L / 2 + 0.004, 0.36, 0, g, 0.005);
	rbox(0.13, 0.24, 0.01, glass, L * 0.34, 0.07, W / 2 + 0.004, g, 0.005);
	rbox(0.36, 0.05, W * 0.6, mat('#d9d6d0'), -0.22, 0.39, 0, g, 0.02);
	[-1, 1].forEach((end) => rbox(0.03, 0.05, W * 0.96, trim, (end * L) / 2, 0.04, 0, g, 0.015));
	wheels(g, [-L * 0.3, L * 0.32], 0.075, W / 2 - 0.02);
	lights(g, L, 0.1, W * 0.36);
	return g;
};

// Hull seen from above: square stern, curved bow at +x. Extruded upward to height h.
const hullGeo = (L, W, h, bow = 0.35) => {
	const s = new THREE.Shape(),
		hl = L / 2,
		hw = W / 2,
		bx = hl - L * bow;
	s.moveTo(-hl, -hw);
	s.lineTo(bx, -hw);
	s.quadraticCurveTo(hl, -hw, hl, 0);
	s.quadraticCurveTo(hl, hw, bx, hw);
	s.lineTo(-hl, hw);
	s.closePath();
	const geo = new THREE.ExtrudeGeometry(s, {
		depth: h,
		bevelEnabled: true,
		bevelThickness: 0.012,
		bevelSize: 0.012,
		bevelSegments: 2
	});
	return geo.rotateX(-Math.PI / 2);
};
const hull = (g, L, W, h, color, band, deck = null) => {
	g.add(shaded(new THREE.Mesh(hullGeo(L, W, h), mat(color))));
	const b = new THREE.Mesh(hullGeo(L, W, 0.03), mat(band));
	b.scale.set(1.03, 1, 1.06);
	g.add(b);
	if (deck) {
		const d = new THREE.Mesh(hullGeo(L * 0.86, W * 0.76, 0.006), mat(deck));
		d.position.set(-L * 0.02, h + 0.008, 0);
		g.add(d);
	}
};
const sheet = (pts, color) => {
	const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
	return shaded(
		new THREE.Mesh(
			new THREE.ShapeGeometry(sh),
			new THREE.MeshStandardMaterial({ color: C(color), side: THREE.DoubleSide, roughness: 0.9 })
		)
	);
};

const sailboat = ({
	hull: hullColor = '#f4f1ec',
	band = '#2f4f7a',
	deck = '#c9a27a',
	sail = '#fbf7ef',
	jib: jibColor = '#f2ece0'
} = {}) => {
	const g = new THREE.Group(),
		L = 0.62,
		W = 0.22,
		h = 0.08,
		mx = 0.06;
	hull(g, L, W, h, hullColor, band, deck);
	rbox(0.16, 0.05, W * 0.5, mat(hullColor), -0.06, h, 0, g, 0.02);
	[-1, 1].forEach((sd) =>
		rbox(0.08, 0.018, 0.006, glass, -0.06, h + 0.022, sd * W * 0.25, g, 0.003)
	);
	cyl(0.008, 0.01, 0.74, mat('#d6d2cc'), mx, h, 0, g, 6);
	const boom = cyl(0.006, 0.006, 0.28, mat('#d6d2cc'), 0, 0, 0, g, 5);
	boom.rotation.z = Math.PI / 2;
	boom.position.set(mx - 0.14, h + 0.1, 0);
	const main = sheet(
		[
			[0, 0],
			[0, 0.6],
			[-0.27, 0]
		],
		sail
	);
	main.position.set(mx - 0.005, h + 0.105, 0);
	g.add(main);
	const jib = sheet(
		[
			[0, 0.5],
			[L / 2 - mx - 0.03, 0],
			[0.02, 0]
		],
		jibColor
	);
	jib.position.set(mx + 0.01, h + 0.05, 0);
	g.add(jib);
	return g;
};

// Chicago architecture tour boat: enclosed lower deck, open upper deck with benches.
const tourBoat = ({ color = '#f4f1ec', band = '#2a3f6e', trim = '#3c6fb4' } = {}) => {
	const g = new THREE.Group(),
		L = 0.95,
		W = 0.32,
		h = 0.09,
		white = mat(color),
		blue = mat(trim);
	hull(g, L, W, h, color, band);
	rbox(L * 0.66, 0.1, W * 0.84, white, -0.05, h, 0, g, 0.02);
	rbox(L * 0.62, 0.045, W * 0.85, glass, -0.05, h + 0.03, 0, g, 0.008);
	rbox(L * 0.68, 0.014, W * 0.88, blue, -0.05, h + 0.1, 0, g, 0.006);
	for (let x = -0.33; x < 0.18; x += 0.075)
		[-1, 1].forEach((sd) =>
			rbox(0.035, 0.03, W * 0.3, white, x, h + 0.114, sd * W * 0.2, g, 0.006)
		);
	[-1, 1].forEach((sd) =>
		rbox(L * 0.66, 0.03, 0.008, white, -0.05, h + 0.12, sd * W * 0.43, g, 0.003)
	);
	rbox(0.1, 0.075, W * 0.5, white, 0.24, h + 0.114, 0, g, 0.015);
	rbox(0.008, 0.035, W * 0.46, glass, 0.292, h + 0.15, 0, g, 0.003);
	return g;
};

// Chicago water taxi: yellow hull, cabin and roof, dark windows, a short open bow.
const waterTaxi = ({ color = '#f2c94c', band = '#1d1f26', roof = '#f7dc7c' } = {}) => {
	const g = new THREE.Group(),
		L = 0.8,
		W = 0.28,
		h = 0.085,
		yellow = mat(color);
	hull(g, L, W, h, color, band);
	rbox(L * 0.6, 0.11, W * 0.82, yellow, -0.06, h, 0, g, 0.02);
	rbox(L * 0.58, 0.055, W * 0.83, glass, -0.06, h + 0.035, 0, g, 0.008);
	rbox(0.008, 0.06, W * 0.7, glass, L * 0.24 + 0.002, h + 0.035, 0, g, 0.003);
	rbox(L * 0.64, 0.02, W * 0.86, mat(roof), -0.06, h + 0.11, 0, g, 0.008);
	return g;
};

export { car, bus, sailboat, tourBoat, waterTaxi };
