import { CONTENT } from '$lib/city/content/places.js';
import { VARIANTS } from '$lib/city/dev/variants.js';
import { stage, color } from '$lib/city/dev/stories.js';
import { building, signPose, theatreSign } from '$lib/city/build/places.js';

// The places that can be clicked, built from their entries in content/places.json. A story's
// color replaces the entry's; the rest (kind, size) is the entry's own, and its other colors are
// the ones the city builds with (STYLE in places.js, DOORS in look.js). Each faces the viewer,
// whichever way it faces in the city. The Theatre carries its blade sign, hung where the city
// hangs it (world/signs.js), and the sign is also shown on its own, hung at eye level. The Studio
// and Coffee shop aren't open yet.
//
// A place with an entry in dev/variants.js has two stories, named "Entity - Style": "Current",
// the place as the city builds it, and one named for the style being tried there, the same
// building in those colors, each a control. The city keeps its own until a variant is approved
// and its values move into the content (see variants.js). A place without a variant has one
// story, under its plain name.

const place =
	(id) =>
	(ctx, { signColor, color: wall, ...style }) => {
		const entry = CONTENT.find((q) => q.id === id),
			c = { ...entry, x: 0, z: 0, face: 'south', color: wall ?? entry.color, style },
			k = building(ctx, c);
		k.g.remove(k.ring);
		if (c.kind === 'theater') {
			const sign = theatreSign(ctx, { color: signColor });
			k.g.add(ctx.place(sign.g, signPose(c, sign.H)));
		}
		k.g.userData.base = 0.14;
		return k.g;
	};
const colors = (args) => Object.fromEntries(Object.keys(args).map((k) => [k, color]));
const story = (id, name, extra = {}) => {
	const args = { color: CONTENT.find((q) => q.id === id).color, ...extra };
	if (VARIANTS[id]) name += ' - Current';
	return { render: stage(place(id)), name, args, argTypes: colors(args) };
};
const variant = (id, name) => {
	const { style, colors: c } = VARIANTS[id];
	return {
		render: stage(place(id)),
		name: `${name} - ${style}`,
		args: { ...c },
		argTypes: colors(c)
	};
};

export default {
	title: 'Buildings/Exteriors',
	parameters: { layout: 'fullscreen' }
};

export const Home = story('home', 'Home');
export const HomeVariant = variant('home', 'Home');
export const CityHall = story('services', 'City Hall');
export const Workshop = story('workshop', 'Workshop');
export const Library = story('library', 'Library');
export const Theatre = story('hall', 'Theatre', { signColor: '#ff4a3d' });
export const CommunityCenter = story('community', 'Community Center');

// The sign is built around its center; the stage stands it a little off its floor.
export const TheatreSign = {
	name: 'Theatre sign',
	render: stage((ctx, o) => {
		const s = theatreSign(ctx, o);
		s.g.userData.base = -(s.H / 2 + 0.15);
		return s.g;
	}),
	args: { word: 'THEATRE', color: '#ff4a3d' },
	argTypes: { color }
};
