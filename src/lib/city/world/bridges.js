import { Group } from '../core/three.js';
import { BRIDGES } from '../plan.js';
import { HALF, MAX_ANGLE, bascule } from '../build/bridge.js';

// The bascule bridges (build/bridge.js) at their crossings (plan.js). A bridge lifts when a boat
// comes near, waits for cars to clear first, and lowers once the boat has passed (an animator).
// Returns the bridges (their leaves are rigid pieces for the merge pass, and the ride reads which
// are down) and canMove, which the movers ask before each step.
const RATE = 1 / 2.6,
	REACH = 2.6;
const bridges = (ctx, { movers }) => {
	// One bridge from its spec: axis is the direction the road runs across the water.
	const build = (sp) => {
		const root = new Group();
		root.position.set(sp.x, 0, sp.z);
		if (sp.axis === 'z') root.rotation.y = -Math.PI / 2; // local +x runs along the road
		ctx.add(root);
		const { g, pivots } = bascule(ctx, sp);
		root.add(g);
		const [hx, hz] = sp.axis === 'z' ? [sp.width / 2, HALF] : [HALF, sp.width / 2];
		return {
			sp,
			pivots,
			a: 0,
			want: false,
			rect: { x0: sp.x - hx, x1: sp.x + hx, z0: sp.z - hz, z1: sp.z + hz }
		};
	};
	const list = BRIDGES.map(build);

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
	ctx.animate((dt) => {
		const boats = ofKind('boat'),
			cars = ofKind('car');
		list.forEach((b) => {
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
	});
	// Movers ask before each step: cars hold short of a bridge that is lifting, boats hold until
	// it is fully open.
	const canMove = (m, from, to) =>
		list.every((b) => {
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

	return { bridges: list, canMove };
};

export { bridges };
