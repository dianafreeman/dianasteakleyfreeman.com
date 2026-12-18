import { SpotLight } from '../core/three.js';
import { SPOT } from '../look.js';
import { C, V } from '../core/env.js';
import { BUILDING_SCALE } from '../plan.js';

// One spotlight serves every open place: every light in the scene costs every lit pixel, whether
// it shines or not, so instead of one per place there is one, made at no brightness, that
// run/highlight.js stands over whichever place is highlighted and brightens with it. Each place
// keeps where its spotlight stands (where SPOT in look.js says, turned with the place) and the
// point above the ground it is aimed at.
const spotlights = (ctx, { places }) => {
	const spot = new SpotLight(C(SPOT.color), 0, 0, SPOT.angle, SPOT.penumbra, 0);
	places.forEach((k) => {
		const off = k.out(V(...SPOT.offset).multiplyScalar(BUILDING_SCALE));
		k.spotAt = {
			p: V(k.c.x + off.x, off.y, k.c.z + off.z),
			t: V(k.c.x, SPOT.aim * BUILDING_SCALE, k.c.z)
		};
	});
	ctx.add(spot, spot.target);
	return { spot };
};

export { spotlights };
