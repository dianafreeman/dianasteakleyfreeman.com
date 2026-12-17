import ModelStage from '$lib/city/dev/ModelStage.svelte';

// Shared pieces for the model stories. stage(build, props) renders a builder, (ctx, options) =>
// Group, on ModelStage with the story's args as its options; props are ModelStage's other props
// (ground, lights).
const stage =
	(build, props = {}) =>
	(options) => ({
		Component: ModelStage,
		props: { build, options, ...props }
	});
const color = { control: 'color' };
const range = (min, max, step = 0.05) => ({ control: { type: 'range', min, max, step } });
const water = '#3d6f9e';

export { stage, color, range, water };
