import { CONTENT } from '$lib/city/content/places.js';
import { stage, color } from '$lib/city/dev/stories.js';
import { building, theatreSign } from './places.js';

// The places that can be clicked, built from their entries in content/places.json. A story's
// color replaces the entry's; the rest (kind, size) is the entry's own. Each faces the viewer,
// whichever way it faces in the city. The Theatre carries its
// blade sign. The Studio and Coffee shop aren't open yet: the city shows a fenced lot there.

const place =
	(id) =>
	({ signColor, ...o }) => {
		const c = { ...CONTENT.find((q) => q.id === id), x: 0, z: 0, face: 'south', ...o },
			k = building(c);
		k.g.remove(k.ring);
		if (c.kind === 'theater') k.g.add(theatreSign(c, { color: signColor }).g);
		k.g.userData.base = 0.14;
		return k.g;
	};
const story = (id, extra = {}) => ({
	render: stage(place(id)),
	args: { color: CONTENT.find((q) => q.id === id).color, ...extra },
	argTypes: { color, ...Object.fromEntries(Object.keys(extra).map((k) => [k, color])) }
});

export default {
	title: 'Buildings/Exteriors',
	parameters: { layout: 'fullscreen' }
};

export const Home = story('home');
export const CityHall = { ...story('services'), name: 'City Hall' };
export const Workshop = story('workshop');
export const Library = story('library');
export const Theatre = story('hall', { signColor: '#ff4a3d' });
export const CommunityCenter = { ...story('community'), name: 'Community Center' };
