import { PointLight } from '../core/three.js';
import { C, V } from '../core/env.js';
import { BUILDING_SCALE } from '../plan.js';
import { POOL } from '../look.js';
import { active, facing } from '../content/places.js';
import { createEntranceLight } from '../core/lighting.js';
import { heights } from '../build/scenery.js';

// The places that can be clicked, each the toy building its kind names in the kit
// (build/buildings.js), placed on the board at the buildings' scale, turned the way its entry
// faces (content/places.js), and standing on its block's lawn. Returns them by id with what
// the runtime moves or reads: the door's hinge, the door, door-light and name-tag points (in
// world space), the entrance pool, the glow (setGlow, 1 lit to 0 dark), the theatre's flashing
// parts, and the one door light shared by whichever door is open.
const MODELS = {
	twoflat: 'home',
	services: 'cityHall',
	loft: 'workshop',
	library: 'library',
	theater: 'theatre',
	community: 'communityCenter'
};
const BOARD = heights.lawn * BUILDING_SCALE; // the blocks' lawns

const places = (ctx, content, kit) => {
	const places = new Map();
	// One warm light for whichever door is open. Every light costs every lit pixel, so the doors
	// share it.
	const doorLight = new PointLight(C('#ffc977'), 0, 4, 2);
	ctx.add(doorLight);
	content.forEach((c) => {
		const model = MODELS[c.kind];
		// Places not open yet (and kinds the kit has no building for) aren't built.
		if (!active(c) || !model) return;
		const g = kit.place(model),
			ry = facing(c);
		g.scale.setScalar(BUILDING_SCALE);
		ctx.place(g, { x: c.x, y: BOARD, z: c.z, ry });
		// The window halos are pictures in front of the walls, not part of the building to point at.
		g.traverse((o) => {
			if (o.userData.isHalo) o.raycast = () => {};
		});
		// The warm pool outside the door, scaled with the building.
		const pool = createEntranceLight(POOL[model] ?? POOL.default, BUILDING_SCALE);
		pool.userData.base = { intensity: pool.intensity, distance: pool.distance };
		g.add(pool);
		const { door, top } = g.userData,
			at = (x, y, z) => g.localToWorld(V(x, y, z));
		const k = {
			c,
			g,
			ry,
			y0: BOARD,
			hinge: g.getObjectByName('door'),
			pool,
			flash: g.userData.flash
				? {
						...g.userData.flash,
						bladeBase: g.userData.flash.blade.emissiveIntensity,
						bulbBase: g.userData.flash.bulbs[0].emissiveIntensity
					}
				: null,
			phase: ctx.rnd() * 6, // the sign's own flicker rhythm (run/frame.js)
			setGlow: g.userData.setGlow,
			// Where the door is (a little above its sill), where the door light hangs when it is
			// open, and where the name tag goes.
			door: at(door.x, 1.0, door.z),
			doorLightAt: at(door.x, 1.25, door.z + 1.0),
			top: at(0, top, 0)
		};
		// An offset from the place given as if it faced south (+z out of its front), turned with
		// it. Facing east or west, the side it leans to is chosen so it stays south, where the
		// camera looks from.
		k.out = (v) => {
			const o = turn(v, ry);
			return o.z < 0 && v.x ? turn(V(-v.x, v.y, v.z), ry) : o;
		};
		ctx.add(g);
		places.set(c.id, k);
	});
	return { places, doorLight };
};
const turn = (v, ry) => v.clone().applyAxisAngle(V(0, 1, 0), ry);

export { places };
