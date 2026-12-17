import { THREE } from '$lib/city/core/three.js';
import { DATA } from '$lib/city/content/entries.js';
import { inClay } from '$lib/city/core/materials.js';
import { stage } from '$lib/city/dev/stories.js';
import { ROOMS } from './index.js';
import { roomCtx, roomShadows } from './kit.js';

// The rooms behind each door, filled with their entries from content/entries.json and lit as in
// the city. The Studio and Coffee shop rooms are built but their places aren't open yet.

const room = (id) => () => {
	roomCtx.items = [];
	const g = new THREE.Group();
	inClay(() => ROOMS[id](g, DATA[id] || [])); // rooms keep the clay look, as in the city
	roomShadows(g);
	return g;
};
const story = (id, name) => ({
	...(name && { name }),
	render: stage(room(id), { lights: 'room', ground: null })
});

export default {
	title: 'City/Rooms',
	parameters: { layout: 'fullscreen' }
};

export const Home = story('home');
export const Workshop = story('workshop');
export const Library = story('library');
export const Theatre = story('hall');
export const CommunityCenter = story('community', 'Community Center');
export const Studio = story('gallery');
export const CoffeeShop = story('coffee', 'Coffee shop');
