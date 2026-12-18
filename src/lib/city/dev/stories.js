import ModelStage from '$lib/city/dev/ModelStage.svelte';

// Shared pieces for the model stories. stage(build, props) renders a builder, (ctx, options) =>
// Group, on ModelStage with the story's args as its options; kitStage(model, props) does the
// same for a kit builder, (kits, options) => Group, given the building and scenery kits as
// { buildings, scenery } (build/buildings.js, build/scenery.js); props are ModelStage's other
// props (ground, lights, sky).
const stage =
	(build, props = {}) =>
	(options) => ({
		Component: ModelStage,
		props: { build, options, ...props }
	});
const kitStage =
	(model, props = {}) =>
	(options) => ({
		Component: ModelStage,
		props: { model, options, ...props }
	});
const color = { control: 'color' };
const range = (min, max, step = 0.05) => ({ control: { type: 'range', min, max, step } });
const water = '#3d6f9e';

export { stage, kitStage, color, range, water };
