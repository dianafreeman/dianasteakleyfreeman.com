import {
	BoxGeometry,
	ConeGeometry,
	CylinderGeometry,
	Group,
	Mesh,
	TorusGeometry
} from '../core/three.js';

// A Chicago-style bascule bridge: two leaves hinged on trunnions at each bank, driven by a pinion
// on a curved rack, with a tender's house on the main stem. bascule(ctx, options) builds one at
// the origin with the road running along x and returns its group and the two pivots the leaves
// swing on (world/bridges.js lifts them for the boats): rotation.z of each is -side × angle, up
// to MAX_ANGLE. angle sets where the leaves start.
const SPAN = 1.6,
	HALF = SPAN / 2,
	HINGE_Y = 0.08,
	MAX_ANGLE = 1.25;
const bascule = (ctx, { width = 1.2, tender = true, angle = 0 } = {}) => {
	const deckM = ctx.mat('#5a5e72'),
		railM = ctx.mat('#e9e2d6'),
		steelM = ctx.mat('#3f4654'),
		gearM = ctx.mat('#2a2d36', { metalness: 0.5, roughness: 0.45 }),
		stoneM = ctx.mat('#d9d2c4');
	const leaf = (len) => {
		const g = new Group();
		ctx.box(len, 0.14, width, deckM, len / 2, -0.07, 0, g, 0.03);
		[-1, 1].forEach((s) => {
			const edge = s * (width / 2 - 0.03);
			ctx.box(len, 0.16, 0.05, steelM, len / 2, -0.23, edge, g, 0.01);
			ctx.box(len, 0.03, 0.04, railM, len / 2, 0.2, edge, g, 0.01);
			for (let x = 0.06; x < len; x += 0.16)
				ctx.box(0.025, 0.14, 0.025, railM, x, 0.06, edge, g, 0.005);
			const rack = new Mesh(new TorusGeometry(0.25, 0.03, 6, 14, Math.PI / 2), gearM);
			rack.rotation.z = Math.PI;
			rack.position.z = s * (width / 2 + 0.06);
			rack.castShadow = true;
			g.add(rack);
		});
		return g;
	};
	const axle = (len) => {
		const m = new Mesh(new CylinderGeometry(0.05, 0.05, len, 12), gearM);
		m.rotation.x = Math.PI / 2;
		return m;
	};
	const pinion = () => {
		const m = new Mesh(new CylinderGeometry(0.06, 0.06, 0.05, 10), gearM);
		m.rotation.x = Math.PI / 2;
		return m;
	};
	const tenderHouse = (parent, x, z) => {
		ctx.box(0.36, 0.42, 0.36, stoneM, x, 0.14, z, parent, 0.03);
		const roof = new Mesh(new ConeGeometry(0.3, 0.2, 4), ctx.mat('#4c4852'));
		roof.rotation.y = Math.PI / 4;
		roof.position.set(x, 0.66, z);
		roof.castShadow = true;
		parent.add(roof);
		[0, Math.PI / 2].forEach((ry) => {
			const w = new Mesh(new BoxGeometry(0.37, 0.1, 0.12), ctx.glowMat('#ffd9a0', 0.5));
			w.rotation.y = ry;
			w.position.set(x, 0.42, z);
			parent.add(w);
		});
	};
	const g = new Group();
	const pivots = [-1, 1].map((side) => {
		const pv = new Group();
		pv.position.set(side * HALF, HINGE_Y, 0);
		pv.rotation.z = -side * angle;
		const lf = leaf(HALF - 0.01);
		if (side > 0) lf.scale.x = -1;
		pv.add(lf);
		g.add(pv);
		const ax = axle(width + 0.2);
		ax.position.set(side * HALF, HINGE_Y, 0);
		g.add(ax);
		[-1, 1].forEach((s) => {
			const p = pinion();
			p.position.set(side * (HALF + 0.31), HINGE_Y, s * (width / 2 + 0.06));
			g.add(p);
		});
		return { pv, side };
	});
	if (tender) tenderHouse(g, -HALF - 0.3, width / 2 + 0.32);
	return { g, pivots };
};

export { bascule, SPAN, HALF, HINGE_Y, MAX_ANGLE };
