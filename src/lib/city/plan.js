// The city plan: where everything on the board is. Every module that places something reads its
// coordinates from here, so a street, the river or a block moves in one place. Units are the
// city's (a building storey is about 1); x runs east, z runs south. How things look (colors,
// lights, camera poses) is in look.js, not here.

import { heights } from './build/scenery.js';

// The board's land, landscape; the lake fills the east edge beyond it.
const LAND = { x0: -21.9, x1: 7.3, z0: -12.7, z1: 12.7 };
const LAKE = { x0: 7.3, x1: 12.7 };

// Streets: north–south ones by x, east–west ones by z. Traffic keeps to a lane LANE off the center.
const STREETS = {
	westLoop: -14.75, // the edge road down the West Loop, west of the South Branch
	wacker: -11.85, // beside the South Branch's east bank; the L's west leg runs over it
	state: -4,
	michigan: 3,
	lakeShore: 5.8,
	lake: -2.2, // the L overhead
	randolph: 3.5, // downtown's buildings face it
	cermak: 11.85 // the neighborhood's street
};
const LANE = 0.2;

// The river's main stem runs east to the lake north of downtown; z0 and z1 are its walls. The
// South Branch runs the length of the board, crossed by the three east–west streets.
const RIVER = { z: -4.0, z0: -4.6, z1: -3.4 };
const BRANCH = { x: -13.6, half: 0.55 };

// Downtown's three columns of blocks, west to east, and the West Loop's block, across the branch.
const BLOCK_COLUMNS = [
	[-11.3, -4.6],
	[-3.4, 2.4],
	[3.6, 5.2]
];
const WEST_LOOP = [-20.5, -15.35];
// Theatre square, across Randolph from the theatre: kept clear of background buildings.
const THEATRE_SQUARE = [-8.1, -4.6, 4.0, 7.4];

// The toy buildings and scenery (build/buildings.js, build/scenery.js) are built with a door 2.1
// units tall; on the board every one of them stands at this scale, the places, the background
// and the scenery alike (world/kit.js). Lights that belong to a building scale with it
// (world/places.js).
const BUILDING_SCALE = 0.4;

// The L: a closed loop over Lake St, Michigan Av, Cermak Rd and Wacker, with quarter curves at
// the corners (the kit's radius, which its cars are made for) so the train can bend around them,
// and the heights of its deck and of a train on it (the kit's, at the buildings' scale). The
// stations and the spur north along the branch are placed from the loop in world/elevated.js.
const L = {
	deckY: heights.track * BUILDING_SCALE,
	trainY: heights.train * BUILDING_SCALE,
	loop: { x0: STREETS.wacker, x1: STREETS.michigan, z0: STREETS.lake, z1: STREETS.cermak },
	curveR: 3.4 * BUILDING_SCALE
};

// Bascule bridges: three over the main stem (with a tender's house) and one over the branch at
// each street that crosses it. axis is the direction the road runs across the water.
const BRIDGES = [
	{ x: STREETS.state, z: RIVER.z, width: 1.2, axis: 'z', tender: true },
	{ x: STREETS.michigan, z: RIVER.z, width: 1.2, axis: 'z', tender: true },
	{ x: 5.9, z: RIVER.z, width: 1.5, axis: 'z', tender: true },
	...[STREETS.lake, STREETS.randolph, STREETS.cermak].map((z) => ({
		x: BRANCH.x,
		z,
		width: 1.2,
		axis: 'x',
		tender: false
	}))
];

// Where a driven car may go (run/rides/drive.js): the land less a margin and the lakefront strip. Blocks,
// water and L pillars are ruled out there from what was built.
const DRIVABLE = { x0: -21.75, x1: 6.55, z0: -12.6, z1: 12.6 };

export {
	LAND,
	LAKE,
	STREETS,
	LANE,
	RIVER,
	BRANCH,
	BLOCK_COLUMNS,
	WEST_LOOP,
	THEATRE_SQUARE,
	L,
	BRIDGES,
	BUILDING_SCALE,
	DRIVABLE
};
