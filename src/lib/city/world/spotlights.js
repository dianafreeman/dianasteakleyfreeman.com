import { SpotLight } from '../core/three.js';
import { SPOT } from '../look.js';
import { C, V } from '../core/env.js';
import { BUILDING_SCALE } from '../plan.js';

// Each open place's spotlight, made once at no brightness and brightened when the place is
// highlighted (run/highlight.js): adding a light later would recompile every material. It stands
// where SPOT (look.js) says, turned with the place, and points at a spot above the ground on it.
const spotlights = (ctx, { places }) => {
	places.forEach((k) => {
		const spot = new SpotLight(C(SPOT.color), 0, 0, SPOT.angle, SPOT.penumbra, 0);
		const off = k.out(V(...SPOT.offset).multiplyScalar(BUILDING_SCALE));
		spot.position.set(k.c.x + off.x, off.y, k.c.z + off.z);
		spot.target.position.set(k.c.x, SPOT.aim * BUILDING_SCALE, k.c.z);
		k.spot = spot;
		ctx.add(spot, spot.target);
	});
};

export { spotlights };
