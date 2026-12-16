import { THREE } from '../core/three.js';
import { homeRoom } from '../rooms/home.js';
import { workshopRoom } from '../rooms/workshop.js';
import { libraryRoom } from '../rooms/library.js';
import { hallRoom } from '../rooms/hall.js';
import { communityRoom } from '../rooms/community.js';
import { galleryRoom } from '../rooms/gallery.js';
import { coffeeRoom } from '../rooms/coffee.js';

const ROOMS = {
	home: homeRoom,
	workshop: workshopRoom,
	library: libraryRoom,
	hall: hallRoom,
	community: communityRoom,
	gallery: galleryRoom,
	coffee: coffeeRoom
};

export { ROOMS };
