import { Group } from '../core/three.js';
import { V } from '../core/env.js';
import { bench, fountain, person, streetLamp, streetSign } from '../build/street.js';

// Life at street level: the street signs at the corners, theatre square with its fountain and
// benches, and the people standing about and walking the sidewalks (walkers are movers,
// world/traffic.js).
const streetlife = (ctx, { addMover }) => {
	const g = new Group();
	ctx.add(g);
	const at = (o, x, z, y = 0.14) => g.add(ctx.place(o, { x, y, z }));
	const STATE = ['State St', '0 E'],
		MICH = ['Michigan Av', '100 E'],
		RAND = ['Randolph St', '150 N'],
		CERMAK = ['Cermak Rd', '2200 S'];
	[
		[-3.3, 2.95, STATE, RAND],
		[2.45, 2.95, MICH, RAND],
		[-3.3, 11.3, STATE, CERMAK],
		[2.45, 11.3, MICH, CERMAK],
		[-3.3, -1.6, STATE, ['Lake St', '200 N']],
		[5.15, 2.95, ['Lake Shore Dr', '500 E'], null]
	].forEach(([x, z, ns, ew]) => at(streetSign(ctx, { ns, ew }), x, z));
	// Theatre square, across Randolph from the theatre.
	{
		const pv = ctx.mat('#d8cfc4', { tex: 'paving' });
		ctx.box(3.3, 0.03, 3.2, pv, -6.35, 0.14, 5.7, g, 0.02);
		at(fountain(ctx), -6.35, 5.9, 0.17);
		[
			[-7.6, 4.6],
			[-5.1, 4.6],
			[-7.6, 7.0],
			[-5.1, 7.0]
		].forEach(([x, z]) => at(bench(ctx), x, z, 0.17));
		[
			[-7.9, 5.7],
			[-4.8, 5.7]
		].forEach(([x, z]) => at(streetLamp(ctx, { bulb: ctx.glowMat('#ffd79a', 1.6) }), x, z, 0.17));
	}
	const people = [];
	const stand = (x, z, y = 0.14) => {
		const p = person(ctx);
		at(p, x, z, y);
		people.push(p);
		return p;
	};
	[
		[-6.6, 2.75],
		[-6.4, 2.95],
		[-5.9, 2.8],
		[-5.6, 3.0],
		[-7.1, 4.9],
		[-6.9, 5.1],
		[-5.5, 6.6],
		[-6.0, 4.45],
		[0.6, 2.4],
		[1.3, 2.55],
		[-2.6, -1.45, 1.7],
		[-1.8, -1.45, 1.7],
		[-2.2, -2.95, 1.7],
		[0.25, 11.5],
		[-9.6, 2.55],
		[4.3, -1.0],
		[4.6, 6.2]
	].forEach(([x, z, y]) => stand(x, z, y === undefined ? 0.14 : 1.76));
	const walk = (path, speed, phase) => addMover(stand(0, 0), path, speed, false, 0.14, phase);
	walk([V(-3.2, 0, 11.2), V(2.2, 0, 11.2)], 0.22, 0.1);
	walk([V(2.2, 0, 11.18), V(-3.2, 0, 11.18)], 0.18, 0.6);
	walk([V(-11.1, 0, 2.78), V(-4.8, 0, 2.78)], 0.2, 0.3);
	walk([V(-3.2, 0, 2.8), V(2.2, 0, 2.8)], 0.24, 0.8);
	walk([V(-4.72, 0, -1.4), V(-4.72, 0, 2.7)], 0.2, 0.5);
	walk([V(-11.1, 0, 11.2), V(-4.8, 0, 11.2)], 0.2, 0.2);

	return { people };
};

export { streetlife };
