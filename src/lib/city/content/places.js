import { DISTRICTS, active, allPlaces } from '$lib/content';

// The places as the city builds them: every place in places.json (src/lib/content reads and
// checks it), open or not, in the file's order. The rail lists the open ones in district order
// (places() in the content layer).
const CONTENT = allPlaces();

// Which way a place's front faces (face in places.json, south when not given), as a turn about
// its center: its w is the width of its front and d its depth, so facing east or west they lie
// across the board's other axis. footprint gives its half-extents on the board.
const FACING = { south: 0, east: Math.PI / 2, north: Math.PI, west: -Math.PI / 2 };
const facing = (c) => FACING[c.face] ?? 0;
const footprint = (c) => {
	const side = c.face === 'east' || c.face === 'west';
	return { hx: (side ? c.d : c.w) / 2, hz: (side ? c.w : c.d) / 2 };
};

export { CONTENT, DISTRICTS, active, facing, footprint };
