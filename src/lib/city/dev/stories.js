import { THREE } from '$lib/city/core/three.js';
import ModelStage from '$lib/city/dev/ModelStage.svelte';

// Shared pieces for the model stories. stage(build, props) renders a builder on ModelStage with
// the story's args as its options; props are ModelStage's other props (ground, lights).
const stage =
	(build, props = {}) =>
	(options) => ({
		Component: ModelStage,
		props: { build, options, ...props }
	});
const color = { control: 'color' };
const range = (min, max, step = 0.05) => ({ control: { type: 'range', min, max, step } });
const water = '#3d6f9e';

// The building kit builds on the board's surface (y = 0.14) at a footprint; onBoard passes build
// the x to build at (0) and marks the group as standing on the board.
const onBoard = (build) => (o) => {
	const g = new THREE.Group();
	g.userData.base = 0.14;
	build(g, o, 0);
	return g;
};

export { stage, color, range, water, onBoard };
