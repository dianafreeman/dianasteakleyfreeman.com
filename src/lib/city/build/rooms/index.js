// The rooms behind each door, by place id. A room's module (and the pictures it draws) loads the
// first time its door is entered (run/room.js), so none of them is in the city's bundle. A place
// with no room of its own gets the gallery.
const MODULES = {
	home: () => import('./home.js').then((m) => m.homeRoom),
	workshop: () => import('./workshop.js').then((m) => m.workshopRoom),
	library: () => import('./library.js').then((m) => m.libraryRoom),
	hall: () => import('./hall.js').then((m) => m.hallRoom),
	community: () => import('./community.js').then((m) => m.communityRoom),
	gallery: () => import('./gallery.js').then((m) => m.galleryRoom),
	coffee: () => import('./coffee.js').then((m) => m.coffeeRoom)
};
const loadRoom = (id) => (MODULES[id] || MODULES.gallery)();
// Inside a room everything takes shadows, and everything but flat pictures casts them.
const roomShadows = (g) =>
	g.traverse((o) => {
		if (!o.isMesh) return;
		o.receiveShadow = true;
		if (o.geometry.type !== 'PlaneGeometry') o.castShadow = true;
	});

export { loadRoom, roomShadows };
