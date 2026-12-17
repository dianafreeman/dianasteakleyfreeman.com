import places from './places.json';
import districts from './districts.json';

const CONTENT = places;
const DISTRICTS = districts;

// Places open in stages; the ones not open yet stay dark and unlisted.
const STAGE = 'launch';
const ORDER = { launch: 0, talks: 1, later: 2 };
const active = (c) => ORDER[c.stage] <= ORDER[STAGE];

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
