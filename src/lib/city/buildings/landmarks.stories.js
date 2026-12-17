import { stage, onBoard, look, range, color } from '$lib/city/dev/stories.js';
import { cityHall, library } from './landmarks.js';

// New designs for City Hall and the Library (buildings/landmarks.js), to judge before they
// replace the ones in the city (City/Places shows those). Shown front on, as the city has them
// before City Hall is turned to face its street; the door is added in the city.

export default {
	title: 'City/Landmarks',
	parameters: { layout: 'fullscreen' }
};

export const CityHall = {
	name: 'City Hall',
	render: stage(
		onBoard(
			(g, o, x) => cityHall(g, x, 0, o),
			(o) => o.w
		)
	),
	args: {
		look: 'Relief',
		w: 2.4,
		d: 1.7,
		h: 3.1,
		stone: '#c9c1b6',
		granite: '#a7a097',
		columns: '#d9d2c4'
	},
	argTypes: {
		...look,
		w: range(1.6, 3.2),
		d: range(1.2, 2.4),
		h: range(2.4, 3.8),
		stone: color,
		granite: color,
		columns: color
	}
};

export const Library = {
	render: stage(
		onBoard(
			(g, o, x) => library(g, x, 0, o),
			(o) => o.w
		)
	),
	args: {
		look: 'Relief',
		w: 2.9,
		d: 2.3,
		h: 2.6,
		roofH: 0.7,
		brick: '#8b3a2e',
		granite: '#9a8f88',
		stone: '#cdbda8',
		roof: '#4f7d66'
	},
	argTypes: {
		...look,
		w: range(2.2, 3.4),
		d: range(1.8, 2.8),
		h: range(2.0, 3.2),
		roofH: range(0.3, 1.4),
		brick: color,
		granite: color,
		stone: color,
		roof: color
	}
};
