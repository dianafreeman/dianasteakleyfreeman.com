import { stage, range, water } from '$lib/city/dev/stories.js';
import { MAX_ANGLE, bascule } from '$lib/city/build/bridge.js';

// The bascule bridges over the river. The city has them at six crossings (plan.js), the three on
// the main stem with a tender's house; angle lifts the leaves as a boat coming near does.

export default {
	title: 'Scenery/Bridges',
	parameters: { layout: 'fullscreen' }
};

export const Bascule = {
	render: stage((ctx, o) => bascule(ctx, o).g, { ground: water }),
	args: { width: 1.2, tender: true, angle: 0 },
	argTypes: { width: range(1, 1.6), angle: range(0, MAX_ANGLE, 0.01) }
};
