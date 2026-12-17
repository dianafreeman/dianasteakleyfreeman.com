import { stage, color, range } from '$lib/city/dev/stories.js';
import { COATS, LEAVES, SKINS, person, streetLamp, streetSign, tree } from './street.js';

// Street furniture, people and trees. In the city a person's coat and skin and a tree's leaves are
// picked at random from the lists in street.js; the stories start from the first of each.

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
const sign = ({ nsName, nsNumber, ewName, ewNumber }) =>
	streetSign({
		ns: nsName ? [nsName, nsNumber] : null,
		ew: ewName ? [ewName, ewNumber] : null
	});

export const StreetSign = {
	render: stage(sign),
	args: { nsName: 'State St', nsNumber: '0 E', ewName: 'Randolph St', ewNumber: '150 N' }
};
