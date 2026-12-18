import { Group } from 'three';
import { kitStage, color, range, water } from '$lib/city/dev/stories.js';
import { heights, loopPoints } from '$lib/city/build/scenery.js';

// The scenery (build/scenery.js), from the city-buildings handoff: first the handoff's four sets,
// which show the pieces together at their real heights (its preview's; compare them with
// reference/12 to 15), then each piece on its own with its options as the controls. Everything
// is at the kit's own size under the city's lights and post-processing, so colors and light are
// as in the city; cars, boats and trains face +x. The city doesn't use the kit yet: world/*
// still build the old scenery.

export default {
	title: 'Scenery',
	parameters: { layout: 'fullscreen' }
};

// A piece at x, z, standing on the ground piece it belongs on (y), turned and sized.
const put = (set, object, x, z, { y = 0, turn = 0, size = 1 } = {}) => {
	object.position.set(x, object.position.y + y, z);
	object.rotation.y = turn;
	object.scale.multiplyScalar(size);
	set.add(object);
	return object;
};
const set = (build, props) =>
	kitStage((kits, o) => build(new Group(), kits.scenery, o), { ground: null, ...props });
const piece = (build, props) => kitStage(({ scenery }, o) => build(scenery, o), props);

/* ---------- The handoff's sets ---------- */

const street = (g, scenery) => {
	put(g, scenery.slab({ w: 20, d: 14 }), 0, 0);
	put(g, scenery.block({ w: 19, d: 7.4 }), 0, -2.9);
	put(g, scenery.plaza({ w: 6, d: 4.2 }), 0, -2.9);
	put(g, scenery.fountain(), 0, -2.9, { y: 0.5 });
	put(g, scenery.bench(), -4.6, -2.6, { y: heights.lawn });
	[
		[-7.6, -4, 1.15, 0],
		[7.4, -4.2, 1.2, 1],
		[5, -1.4, 0.85, 0]
	].forEach(([x, z, size, shade]) =>
		put(g, scenery.tree({ shade }), x, z, { y: heights.sidewalk, size })
	);
	[-7, 7.6].forEach((x) => put(g, scenery.streetLamp(), x, 0.2, { y: heights.sidewalk - 0.05 }));
	[-3.6, -2.7, 2.6, 3.5, 8.6].forEach((x, seed) =>
		put(g, scenery.person({ seed }), x, -0.3, { y: heights.sidewalk })
	);
	put(g, scenery.car(), -4.2, 4.9);
	put(g, scenery.car({ taxi: true }), 5.4, 2.4, { turn: Math.PI });
	put(g, scenery.crosswalk({ reach: 4.6 }), 0.4, 3.7);
	return g;
};

export const Street = {
	render: set(street)
};

export const RiverAndLake = {
	name: 'River and lake',
	render: set((g, scenery) => {
		put(g, scenery.slab({ w: 6, d: 15 }), -7, 0);
		put(g, scenery.slab({ w: 6, d: 15 }), 3, 0);
		put(g, scenery.river({ w: 4.4, d: 14.9 }), -2, 0);
		put(g, scenery.lake({ w: 8.4, d: 14.9 }), 10, 0);
		[-4, 0].forEach((x) => put(g, scenery.curb({ d: 14.9 }), x, 0));
		put(g, scenery.curb({ w: 1.8, d: 14.9 }), 5.4, 0);
		put(g, scenery.bridge(), -2, 5);
		put(g, scenery.bridge(), -2, -3.6).userData.setOpen(1);
		put(g, scenery.waterTaxi(), -2, 0.6, { y: heights.river, turn: Math.PI / 2 });
		put(g, scenery.sailboat(), 10.4, -3, { y: heights.lake, turn: 0.5 });
		put(g, scenery.pier({ length: 7 }), 9.8, 4.6);
		return g;
	})
};

export const TheL = {
	name: 'The L',
	render: set((g, scenery) => {
		put(g, scenery.slab({ w: 24, d: 10 }), 0, 0);
		const track = scenery.track({
			points: [-12, -6, 0, 6, 12].map((x) => [x, 1.5]),
			closed: false
		});
		g.add(track);
		[scenery.trainCar({ front: true }), scenery.trainCar()].forEach((trainCar, i) => {
			track.userData.place(trainCar, 21 - i * 5);
			g.add(trainCar);
		});
		put(g, scenery.station({ name: 'State/Lake', length: 10 }), -4.5, -1.25);
		[-1.6, -2.5].forEach((x, i) =>
			put(g, scenery.person({ seed: i + 1 }), x, -1.1, { y: heights.platform })
		);
		return g;
	})
};

export const RailYard = {
	name: 'Rail yard',
	render: set((g, scenery) => put(g, scenery.railYard(), 0, 0).parent)
};

// The same street under the handoff's other sky (the train's front window, reference/18).
export const Sunset = {
	name: 'Sunset sky',
	render: set(street, { sky: 'sunset' })
};

/* ---------- Ground ---------- */

export const Block = {
	render: piece((scenery, { lawn, ...o }) =>
		scenery.block({ ...o, surface: lawn ? undefined : null })
	),
	args: { w: 11, d: 9.6, lawn: true },
	argTypes: { w: range(3, 20, 0.1), d: range(3, 20, 0.1) }
};

export const Crosswalk = {
	render: piece((scenery, o) => scenery.crosswalk(o)),
	args: { stripes: 6, reach: 2.2 },
	argTypes: { stripes: range(2, 10, 1), reach: range(1, 6, 0.1) }
};

export const LaneMarkings = {
	name: 'Lane markings',
	render: set((g, scenery, { length }) => {
		put(g, scenery.slab({ w: length + 4, d: 6 }), 0, 0);
		put(g, scenery.laneMarkings({ length }), 0, 0);
		return g;
	}),
	args: { length: 14 },
	argTypes: { length: range(3, 30, 0.1) }
};

// Over a gap in the street: the deck is level with it, and open lifts the leaves.
export const Bridge = {
	render: set((g, scenery, { open, ...o }) => {
		const gap = o.length - 1.2;
		[-1, 1].forEach((s) => put(g, scenery.slab({ w: 4, d: 8 }), s * (gap / 2 + 2), 0));
		put(g, scenery.river({ w: gap + 0.4, d: 8 }), 0, 0);
		put(g, scenery.bridge(o), 0, 0).userData.setOpen(open);
		return g;
	}),
	args: { length: 5.2, d: 2.6, open: 0 },
	argTypes: { length: range(3, 10, 0.1), d: range(1.5, 5, 0.1), open: range(0, 1, 0.01) }
};

/* ---------- Street furniture and people ---------- */

export const Tree = {
	render: piece((scenery, { size, ...o }) => {
		const tree = scenery.tree(o);
		tree.scale.setScalar(size);
		return tree;
	}),
	args: { shade: 0, size: 1 },
	argTypes: { shade: range(0, 1, 1), size: range(0.75, 1.25, 0.01) }
};

export const StreetLamp = {
	name: 'Street lamp',
	render: piece((scenery) => scenery.streetLamp())
};

export const Bench = {
	render: piece((scenery) => scenery.bench())
};

export const Fountain = {
	render: piece((scenery) => scenery.fountain())
};

export const Person = {
	render: piece((scenery, o) => scenery.person(o)),
	args: { seed: 0 },
	argTypes: { seed: range(0, 19, 1) }
};

/* ---------- Things that move ---------- */

export const Car = {
	render: piece((scenery, o) => scenery.car(o)),
	args: { color: '#8f5b3f', taxi: false },
	argTypes: { color }
};

export const Taxi = {
	render: piece((scenery) => scenery.car({ taxi: true }))
};

export const WaterTaxi = {
	name: 'Water taxi',
	render: piece((scenery) => scenery.waterTaxi(), { ground: water })
};

export const Sailboat = {
	render: piece((scenery) => scenery.sailboat(), { ground: water })
};

/* ---------- The L ---------- */

export const TrainCar = {
	name: 'Train car',
	render: piece((scenery, o) => scenery.trainCar(o)),
	args: { front: true }
};

// A straight run, open at both ends, or the loop the city's L runs (loopPoints).
export const Track = {
	render: piece((scenery, { shape, length }) =>
		shape === 'loop'
			? scenery.track({
					points: loopPoints({
						left: -length / 2,
						right: length / 2,
						back: -length / 3,
						front: length / 3
					})
				})
			: scenery.track({
					points: [-0.5, -0.25, 0, 0.25, 0.5].map((k) => [k * length, 0]),
					closed: false
				})
	),
	args: { shape: 'straight', length: 16 },
	argTypes: {
		shape: { control: 'radio', options: ['straight', 'loop'] },
		length: range(12, 40, 0.5)
	}
};

export const Station = {
	render: piece((scenery, o) => scenery.station(o)),
	args: { name: 'Cermak', length: 8, light: true },
	argTypes: { length: range(6, 14, 0.1) }
};

// The front window of the ride: in the city it hangs on the camera.
export const TrainCab = {
	name: 'Train cab',
	render: piece((scenery) => scenery.trainCab(), { ground: null })
};
