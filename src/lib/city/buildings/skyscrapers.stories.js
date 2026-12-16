import { stage, onBoard, look, range } from '$lib/city/dev/stories.js';
import { SEARS_ROWS, hancock, sears } from './skyscrapers.js';

// The two towers at the back of downtown, as the city builds them and, beside them, with an
// architect's model's relief. Which windows are lit depends on where they are, as in the city.

export default {
	title: 'City/Skyscrapers',
	parameters: { layout: 'fullscreen' }
};

export const Sears = {
	render: stage(
		onBoard(
			(g, o, x) =>
				sears(g, x, 0, { s: o.s, rows: SEARS_ROWS.map((row) => row.map((h) => h * o.height)) }),
			(o) => o.s * 3
		)
	),
	args: { look: 'Both', s: 0.82, height: 1 },
	argTypes: { ...look, s: range(0.6, 1.1, 0.01), height: range(0.5, 1.3, 0.05) }
};

export const Hancock = {
	render: stage(
		onBoard(
			(g, o, x) => hancock(g, x, 0, { H: o.H }),
			() => 3.1
		)
	),
	args: { look: 'Both', H: 9.6 },
	argTypes: { ...look, H: range(6, 12, 0.1) }
};
