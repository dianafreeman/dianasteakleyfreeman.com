import { stage, color, range } from '$lib/city/dev/stories.js';
import {
	COATS,
	LEAVES,
	SKINS,
	banner,
	bench,
	chicagoFlag,
	fountain,
	person,
	streetLamp,
	streetSign,
	tree
} from '$lib/city/build/street.js';

// Street furniture, people and trees. In the city a person's coat and skin and a tree's leaves are
// picked at random from the lists in street.js; the stories start from the first of each. The
// bench and fountain stand in theatre square; the flag flies over the Community Center.

export default {
	title: 'Scenery/Street',
	parameters: { layout: 'fullscreen' }
};

export const Person = {
	render: stage(person),
	args: { coat: COATS[0], skin: SKINS[0] },
	argTypes: { coat: color, skin: color }
};

export const Tree = {
	render: stage(tree),
	args: { scale: 1, leaves: LEAVES[0] },
	argTypes: { scale: range(0.5, 1.5), leaves: color }
};

export const StreetLamp = {
	render: stage(streetLamp)
};

// The sign's options are each a [name, number] pair; the story spells them out as fields.
const sign = (ctx, { nsName, nsNumber, ewName, ewNumber }) =>
	streetSign(ctx, {
		ns: nsName ? [nsName, nsNumber] : null,
		ew: ewName ? [ewName, ewNumber] : null
	});

export const StreetSign = {
	render: stage(sign),
	args: { nsName: 'State St', nsNumber: '0 E', ewName: 'Randolph St', ewNumber: '150 N' }
};

export const Bench = {
	render: stage(bench),
	args: { seat: '#6b4a34', legs: '#2f3346' },
	argTypes: { seat: color, legs: color }
};

export const Fountain = {
	render: stage(fountain),
	args: { water: '#2e6c84', stone: '#cfc6ba' },
	argTypes: { water: color, stone: color }
};

export const ChicagoFlag = {
	name: 'Chicago flag',
	render: stage(chicagoFlag),
	args: { pole: '#d6d2cc' },
	argTypes: { pole: color }
};

export const Banner = {
	render: stage(banner),
	args: { color: '#6f9a78' },
	argTypes: { color }
};
