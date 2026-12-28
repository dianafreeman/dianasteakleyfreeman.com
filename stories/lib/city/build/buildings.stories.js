import { kitStage, range } from '$lib/city/dev/stories.js';
import { placeNames } from '$lib/city/build/buildings.js';

// The toy buildings (build/buildings.js), as the city builds them: the six places, the ordinary
// buildings that fill the blocks (world/blocks.js picks each one's size to suit its lot; the same
// seed is always the same building), and the two skyscrapers. Each is shown at the kit's own size
// under the city's lights and post-processing, so its colors and light are as in the city.

export default {
	title: 'Buildings',
	parameters: { layout: 'fullscreen' }
};

const place = (name) => ({ render: kitStage(({ buildings }) => buildings.place(name)) });
const [Apartment, CityHall, Workshop, Library, Theatre, CommunityCenter] = placeNames.map(place);
CityHall.name = 'City Hall';
CommunityCenter.name = 'Community Center';
export { Apartment, CityHall, Workshop, Library, Theatre, CommunityCenter };

export const Ordinary = {
	render: kitStage(({ buildings }, o) => buildings.ordinary(o)),
	args: { w: 4, h: 7, d: 4, seed: 0 },
	argTypes: {
		w: range(2.5, 6, 0.1),
		h: range(3, 16, 0.1),
		d: range(2.5, 6, 0.1),
		seed: range(0, 12, 1)
	}
};

export const Sears = {
	name: 'Sears Tower',
	render: kitStage(({ buildings }) => buildings.sears())
};

export const Hancock = {
	render: kitStage(({ buildings }) => buildings.hancock())
};
