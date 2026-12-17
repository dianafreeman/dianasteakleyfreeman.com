// What the runtime reads of the city once it is built: the handles that createCity
// (src/lib/city/index.js) returned, set by threlte/CityFrames.svelte before anything that uses them
// loads. Modules import H and read from it when they run, never at load, so they can be imported
// in any order.
const H = {};
let markReady;
// Resolves once the city is built and the runtime has loaded (the dev panel waits for it).
const ready = new Promise((r) => (markReady = r));
const setHandles = (city) =>
	Object.assign(H, city.handles, {
		ctx: city.ctx,
		parts: city.parts,
		tick: city.tick,
		merged: city.merged
	});

export { H, ready, markReady, setHandles };
