import { THREE } from '../core/three.js';
import { C } from '../core/env.js';
import { scene } from '../core/renderer.js';
import { glowMat, mat, rbox } from '../core/materials.js';
import { BRANCH_STREETS, BRANCH_X } from '../city/terrain.js';
import { movers } from '../city/traffic.js';

// Chicago-style bascule bridges: two leaves hinged on trunnions at each bank, driven by a pinion on a curved rack.
// A bridge lifts when a boat comes near, waits for cars to clear first, and lowers once the boat has passed.
// `axis` is the direction the road runs across the river.
const SPECS = [
	{ x: -4.0, z: -4.0, width: 1.2, axis: 'z', tender: true },
	{ x: 3.0, z: -4.0, width: 1.2, axis: 'z', tender: true },
	{ x: 5.9, z: -4.0, width: 1.5, axis: 'z', tender: true },
	...BRANCH_STREETS.map((z) => ({ x: BRANCH_X, z, width: 1.2, axis: 'x', tender: false }))
];
const SPAN = 1.6,
	HALF = SPAN / 2,
	HINGE_Y = 0.08,
	MAX_ANGLE = 1.25,
	RATE = 1 / 2.6,
	REACH = 2.6;

const deckM = mat('#5a5e72'),
	railM = mat('#e9e2d6'),
	steelM = mat('#3f4654'),
	gearM = mat('#2a2d36', { metalness: 0.5, roughness: 0.45 }),
	stoneM = mat('#d9d2c4');

const leaf = (len, width) => {
	const g = new THREE.Group();
	rbox(len, 0.14, width, deckM, len / 2, -0.07, 0, g, 0.03);
	[-1, 1].forEach((s) => {
		const edge = s * (width / 2 - 0.03);
		rbox(len, 0.16, 0.05, steelM, len / 2, -0.23, edge, g, 0.01);
		rbox(len, 0.03, 0.04, railM, len / 2, 0.2, edge, g, 0.01);
		for (let x = 0.06; x < len; x += 0.16) rbox(0.025, 0.14, 0.025, railM, x, 0.06, edge, g, 0.005);
		const rack = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.03, 6, 14, Math.PI / 2), gearM);
		rack.rotation.z = Math.PI;
		rack.position.z = s * (width / 2 + 0.06);
		rack.castShadow = true;
		g.add(rack);
	});
	return g;
};

const axle = (len) => {
	const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, len, 12), gearM);
	m.rotation.x = Math.PI / 2;
	return m;
};
const pinion = () => {
	const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 10), gearM);
	m.rotation.x = Math.PI / 2;
	return m;
};

const tenderHouse = (parent, x, z) => {
	rbox(0.36, 0.42, 0.36, stoneM, x, 0.14, z, parent, 0.03);
	const roof = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.2, 4), mat('#4c4852'));
	roof.rotation.y = Math.PI / 4;
	roof.position.set(x, 0.66, z);
	roof.castShadow = true;
	parent.add(roof);
	[0, Math.PI / 2].forEach((ry) => {
		const w = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.1, 0.12), glowMat('#ffd9a0', 0.5));
		w.rotation.y = ry;
		w.position.set(x, 0.42, z);
		parent.add(w);
	});
};

const build = (sp) => {
	const root = new THREE.Group();
	root.position.set(sp.x, 0, sp.z);
	if (sp.axis === 'z') root.rotation.y = -Math.PI / 2; // local +x runs along the road
	scene.add(root);
	const pivots = [-1, 1].map((side) => {
		const pv = new THREE.Group();
		pv.position.set(side * HALF, HINGE_Y, 0);
		const lf = leaf(HALF - 0.01, sp.width);
		if (side > 0) lf.scale.x = -1;
		pv.add(lf);
		root.add(pv);
		const ax = axle(sp.width + 0.2);
		ax.position.set(side * HALF, HINGE_Y, 0);
		root.add(ax);
		[-1, 1].forEach((s) => {
			const p = pinion();
			p.position.set(side * (HALF + 0.31), HINGE_Y, s * (sp.width / 2 + 0.06));
			root.add(p);
		});
		return { pv, side };
	});
	if (sp.tender) tenderHouse(root, -HALF - 0.3, sp.width / 2 + 0.32);
	const [hx, hz] = sp.axis === 'z' ? [sp.width / 2, HALF] : [HALF, sp.width / 2];
	return {
		sp,
		pivots,
		a: 0,
		want: false,
		rect: { x0: sp.x - hx, x1: sp.x + hx, z0: sp.z - hz, z1: sp.z + hz }
	};
};
const bridges = SPECS.map(build);

const inRect = (r, p, mx = 0, mz = 0) =>
	p.x > r.x0 - mx && p.x < r.x1 + mx && p.z > r.z0 - mz && p.z < r.z1 + mz;
const margins = (b, along, across) => (b.sp.axis === 'z' ? [across, along] : [along, across]);
const roadMargin = (b) => margins(b, 0.4, 0),
	channelMargin = (b) => margins(b, 0, 0.55),
	reach = (b) => margins(b, 0, REACH);
const runsAlongRoad = (b, from, to) =>
	b.sp.axis === 'z'
		? Math.abs(to.z - from.z) > Math.abs(to.x - from.x)
		: Math.abs(to.x - from.x) > Math.abs(to.z - from.z);
const ofKind = (k) => movers.filter((m) => m.kind === k).map((m) => m.obj.position);
const ease = (t) => t * t * (3 - 2 * t);

const updateBridges = (dt) => {
	const boats = ofKind('boat'),
		cars = ofKind('car');
	bridges.forEach((b) => {
		b.want = boats.some((p) => inRect(b.rect, p, ...reach(b)));
		const carOn = cars.some((p) => inRect(b.rect, p, ...roadMargin(b))),
			boatUnder = boats.some((p) => inRect(b.rect, p, ...channelMargin(b)));
		if (b.want && !carOn) b.a = Math.min(1, b.a + dt * RATE);
		else if (!b.want && !boatUnder) b.a = Math.max(0, b.a - dt * RATE);
		const angle = MAX_ANGLE * ease(b.a);
		b.pivots.forEach(({ pv, side }) => {
			pv.rotation.z = -side * angle;
		});
	});
};

// Movers ask before each step: cars hold short of a bridge that is lifting, boats hold until it is fully open.
const canMove = (m, from, to) =>
	bridges.every((b) => {
		if (m.kind === 'car') {
			if (!runsAlongRoad(b, from, to)) return true;
			const entering =
				inRect(b.rect, to, ...roadMargin(b)) && !inRect(b.rect, from, ...roadMargin(b));
			return !(entering && (b.a > 0 || b.want));
		}
		if (m.kind === 'boat') {
			const entering =
				inRect(b.rect, to, ...channelMargin(b)) && !inRect(b.rect, from, ...channelMargin(b));
			return !(entering && b.a < 1);
		}
		return true;
	});

export { bridges, updateBridges, canMove };
