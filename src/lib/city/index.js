import { createContext } from './core/context.js';
import { merge } from './core/merge.js';
import { ground } from './world/ground.js';
import { blocks } from './world/blocks.js';
import { elevated } from './world/elevated.js';
import { traffic } from './world/traffic.js';
import { streetlife } from './world/streetlife.js';
import { bridges } from './world/bridges.js';
import { places } from './world/places.js';
import { spotlights } from './world/spotlights.js';

// Builds the whole city, in this order, from one context (core/context.js). Each world/ module
// adds what it makes to the context's parts and returns handles; whatever moves registers an
// animator, run by tick. The order is the layout: each module draws from its own random stream
// (ctx.rng), so moving one line here changes only what that module places.
//
// content is { places } (content/places.js). kit is the building kit (build/buildings.js) and
// scenery the scenery kit (build/scenery.js), made first since their sign font has to load.
// renderer and background bake the environment map the shiny surfaces reflect (core/scene.js).
const createCity = ({ renderer, background, content, kit, scenery }) => {
	const ctx = createContext({ renderer, background });
	const land = ground(ctx.rng('ground'), scenery);
	const town = blocks(ctx.rng('blocks'), { pads: land.pads, places: content.places, kit, scenery });
	const rail = elevated(ctx.rng('elevated'), scenery);
	const moving = traffic(ctx.rng('traffic'), scenery, { lpath: rail.lpath });
	const life = streetlife(ctx.rng('streetlife'), scenery, {
		addMover: moving.addMover,
		STATIONS: rail.STATIONS
	});
	const spans = bridges(ctx.rng('bridges'), scenery, { movers: moving.movers });
	const open = places(ctx.rng('places'), content.places, kit);
	const lamps = spotlights(ctx.rng('spotlights'), { places: open.places });
	// Movers wait at a lifting bridge; the bridges lift for the boats among them.
	ctx.animate((dt) => moving.stepMovers(dt, spans.canMove));
	const merged = merge(ctx, {
		roots: [
			...moving.movers.map((m) => m.obj),
			...moving.boats,
			...spans.bridges.flatMap((b) => b.leaves),
			land.markings,
			rail.cab,
			...[...open.places.values()].flatMap((k) => [k.g, k.hinge]).filter(Boolean)
		]
	});
	// The lane markings are for the driving view (run/rides/drive.js shows them).
	land.markings.visible = false;
	return {
		ctx,
		parts: ctx.parts,
		merged,
		tick: (dt, now) => ctx.tick(dt, now),
		dispose: () => ctx.dispose(),
		handles: {
			kit,
			scenery,
			places: open.places,
			doorLight: open.doorLight,
			spot: lamps.spot,
			movers: moving.movers,
			train: moving.train,
			CAR_GAP: moving.CAR_GAP,
			place: moving.place,
			poseAt: moving.poseAt,
			boats: moving.boats,
			bridges: spans.bridges,
			pads: land.pads,
			markings: land.markings,
			pillars: rail.pillars,
			STATIONS: rail.STATIONS,
			lpath: rail.lpath,
			cab: rail.cab,
			env: ctx.env,
			glowMats: ctx.glowMats,
			trees: town.trees,
			people: life.people
		}
	};
};

export { createCity };
