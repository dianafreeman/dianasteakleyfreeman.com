import { Group } from '$lib/city/core/three.js';
import { entries } from '$lib/content';
import { stage } from '$lib/city/dev/stories.js';
import { roomShadows } from '$lib/city/build/rooms/index.js';
import { homeRoom } from '$lib/city/build/rooms/home.js';
import { workshopRoom } from '$lib/city/build/rooms/workshop.js';
import { libraryRoom } from '$lib/city/build/rooms/library.js';
import { hallRoom } from '$lib/city/build/rooms/hall.js';
import { communityRoom } from '$lib/city/build/rooms/community.js';
import { galleryRoom } from '$lib/city/build/rooms/gallery.js';
import { coffeeRoom } from '$lib/city/build/rooms/coffee.js';

// The rooms behind each door, filled with their place's entries from the content layer (src/lib/content) and
// lit as in the city. The Studio and Coffee shop rooms are built but their places aren't open yet. The
// builders are imported here directly; the city loads each on first entry (build/rooms/index.js).

const ROOMS = {
	home: homeRoom,
	workshop: workshopRoom,
	library: libraryRoom,
	hall: hallRoom,
	community: communityRoom,
	gallery: galleryRoom,
	coffee: coffeeRoom
};
const room = (id) => (ctx) => {
	const g = new Group();
	ROOMS[id](ctx.rng('room:' + id).own(), g, entries({ place: id }));
	roomShadows(g);
	return g;
};
const story = (id, name) => ({
	...(name && { name }),
	render: stage(room(id), { lights: 'room', ground: null })
});

export default {
	title: 'Buildings/Rooms',
	parameters: { layout: 'fullscreen' }
};

export const Home = story('home');
export const Workshop = story('workshop');
export const Library = story('library');
export const Theatre = story('hall');
export const CommunityCenter = story('community', 'Community Center');
export const Studio = story('gallery');
export const CoffeeShop = story('coffee', 'Coffee shop');
