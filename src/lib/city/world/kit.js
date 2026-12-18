import { BUILDING_SCALE } from '../plan.js';

// How the world/ modules stand a kit piece (build/scenery.js, build/buildings.js) on the board.
// The kits build at their own size; everything on the board stands at the buildings' scale, S,
// so a kit length is S times as long in the city's units and a city length is K times as long
// in the kit's. put places a piece at x, z in the city's units with y in the kit's (its
// `heights`), turned by ry and sized by size (trees vary; a piece the kit sized itself, like a
// person, keeps that too), and adds it to the context. A light
// inside a kit piece keeps its reach and brightness in the kit's units, so scaleLight brings it
// to the board (as core/lighting.js does for the entrance pools).
const S = BUILDING_SCALE,
	K = 1 / S;
const put = (ctx, g, x, z, { y = 0, ry = 0, size = 1 } = {}) => {
	g.scale.multiplyScalar(S * size);
	ctx.place(g, { x, y: y * S, z, ry });
	ctx.add(g);
	return g;
};
const scaleLight = (light, scale = S) => {
	light.intensity *= scale ** 1.8;
	light.distance *= scale;
	return light;
};

export { S, K, put, scaleLight };
