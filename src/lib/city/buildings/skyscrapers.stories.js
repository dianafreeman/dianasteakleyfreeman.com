import { stage, onBoard, range } from '$lib/city/dev/stories.js';
import { SEARS_ROWS, hancock, sears } from './skyscrapers.js';

// The two towers at the back of downtown. Which windows are lit depends on where they are, as in
// the city.

export default {
	title: 'Decorative buildings/Skyscrapers',
	parameters: { layout: 'fullscreen' }
};

export const Sears = {
	render: stage(
		onBoard((g, o, x) =>
			sears(g, x, 0, { s: o.s, rows: SEARS_ROWS.map((row) => row.map((h) => h * o.height)) })
		)
	),
	args: { s: 0.82, height: 1 },
	argTypes: { s: range(0.6, 1.1, 0.01), height: range(0.5, 1.3, 0.05) }
};

export const Hancock = {
	render: stage(onBoard((g, o, x) => hancock(g, x, 0, { H: o.H }))),
	args: { H: 9.6 },
	argTypes: { H: range(6, 12, 0.1) }
};
