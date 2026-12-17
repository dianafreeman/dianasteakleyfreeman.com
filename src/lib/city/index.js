import { createContext } from './core/context.js';
import { drawWindows } from './core/windows.js';
import { merge } from './core/merge.js';
import { terrain } from './world/terrain.js';
import { blocks } from './world/blocks.js';
import { elevated } from './world/elevated.js';
import { traffic } from './world/traffic.js';
import { streetlife } from './world/streetlife.js';
import { districts } from './world/districts.js';
import { bridges } from './world/bridges.js';
import { places } from './world/places.js';
import { signs } from './world/signs.js';

// Builds the whole city, in this order, from one context (core/context.js). Each world/ module
// adds what it makes to the context's parts and returns handles; whatever moves registers an
// animator, run by tick. The order is the layout: each module draws from its own random stream
// (ctx.rng), so moving one line here changes only what that module places.
//
// content is { places, districts } (content/places.js). renderer and background bake the
// environment map (core/scene.js).
const createCity = ({ renderer, background, content }) => {
	const ctx = createContext({ renderer, background });
	const land = terrain(ctx.rng('terrain'));
	const town = blocks(ctx.rng('blocks'), { pads: land.pads, places: content.places });
	const rail = elevated(ctx.rng('elevated'));
	const moving = traffic(ctx.rng('traffic'), { lpath: rail.lpath, deckY: rail.DECK_Y });
	const life = streetlife(ctx.rng('streetlife'), { addMover: moving.addMover });
	districts(ctx.rng('districts'), { districts: content.districts });
	const spans = bridges(ctx.rng('bridges'), { movers: moving.movers });
	// The background blocks recede toward the evening blue; the places keep their own colors.
	ctx.tintScenery();
	const open = places(ctx.rng('places'), content.places);
	const lit = signs(ctx.rng('signs'), { places: open.places, content: content.places });
	const windows = drawWindows(ctx);
	// Movers wait at a lifting bridge; the bridges lift for the boats among them.
	ctx.animate((dt) => moving.stepMovers(dt, spans.canMove));
	const merged = merge(ctx, {
		skip: [land.lake, ...lit.pins.map((p) => p.pin)],
		roots: [
			...moving.movers.map((m) => m.obj),
			...moving.boats,
			...moving.clouds,
			...spans.bridges.flatMap((b) => b.pivots.map((p) => p.pv)),
			...[...open.places.values()].flatMap((k) => [k.g, k.hinge, k.g.userData.flag]).filter(Boolean)
		]
	});
	return {
		ctx,
		parts: ctx.parts,
		merged,
		tick: (dt, now) => ctx.tick(dt, now),
		dispose: () => ctx.dispose(),
		handles: {
			places: open.places,
			doorLight: open.doorLight,
			pins: lit.pins,
			bulbs: lit.bulbs,
			movers: moving.movers,
			train: moving.train,
			CAR_GAP: moving.CAR_GAP,
			place: moving.place,
			poseAt: moving.poseAt,
			boats: moving.boats,
			clouds: moving.clouds,
			bridges: spans.bridges,
			pads: land.pads,
			lake: land.lake,
			pillars: rail.pillars,
			STATIONS: rail.STATIONS,
			lpath: rail.lpath,
			windows,
			env: ctx.env,
			glowMats: ctx.glowMats,
			trees: town.trees,
			people: life.people
		}
	};
};

export { createCity };
