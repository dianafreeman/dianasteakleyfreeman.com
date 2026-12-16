import { THREE } from '$lib/city/core/three.js';
import { ctx } from '$lib/city/core/materials.js';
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
// the x to build at. Each building story shows the building as the city has it and, beside it,
// with an architect's model's relief (ctx.relief, see relief in buildings/kit.js); the `look`
// arg shows one or both. width is how wide the building stands, to space the pair.
const LOOKS = ['Both', 'As built', 'Relief'];
const onBoard =
	(build, width = (o) => o.w ?? 1.5) =>
	(o) => {
		const g = new THREE.Group();
		g.userData.base = 0.14;
		const gap = width(o) / 2 + 0.7,
			at = {
				Both: [
					[false, -gap],
					[true, gap]
				],
				'As built': [[false, 0]],
				Relief: [[true, 0]]
			};
		(at[o.look] || at.Both).forEach(([on, x]) => {
			ctx.relief = on;
			try {
				build(g, o, x);
			} finally {
				ctx.relief = false;
			}
		});
		return g;
	};
const look = { look: { control: 'inline-radio', options: LOOKS } };

export { stage, color, range, water, onBoard, look };
