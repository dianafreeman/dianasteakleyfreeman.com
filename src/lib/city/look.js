// How the city looks and moves: every value someone might tune, in one file. The dev panel's Look
// section edits the lights, highlight and blur live (dev/look.js). Where things are is plan.js,
// not here. Colors are hex strings (sRGB); the code wraps them with C(). Light intensities are
// physical: point and spot lights fall off with the square of distance.

// The sky behind the city, top to bottom.
export const SKY = {
	gradient: [
		[0, '#182344'],
		[0.55, '#34447a'],
		[1, '#8a9bc7']
	]
};

// Evening light: a cool sky, a low warm sun that casts the shadows, and a blue fill from behind.
// Indoors: a warm room light and one key light through the open front, fitted to the rooms'
// shared footprint (see rooms/kit.js). horizon is what shiny surfaces (dark windows, water)
// reflect besides the sky: a few warm and cool glows, [x, y, z, color, radius].
export const LIGHTS = {
	city: {
		sky: { color: '#b9c6ff', ground: '#3a2f3c', intensity: 1.73 },
		sun: {
			color: '#ffd9b0',
			intensity: 5.34,
			position: [-22.6, 26, 14],
			target: [-4.6, 0, 0],
			shadow: { size: 2048, box: 24, near: 1, far: 90, bias: -0.0008, normalBias: 0.045 }
		},
		fill: { color: '#7f8fd0', intensity: 3.33, position: [16, 12, -10] }
	},
	room: {
		sky: { color: '#ffe9d2', ground: '#4a3a40', intensity: 1.88 },
		key: {
			color: '#ffe4c4',
			intensity: 2.83,
			position: [7, 11, 8],
			shadow: { size: 2048, box: 8, near: 1, far: 40, bias: -0.0008, normalBias: 0.04 }
		}
	},
	horizon: [
		[-25, 6, -30, '#ffcf87', 3],
		[12, 5, -36, '#ffd9b0', 2.5],
		[34, 3, -8, '#b9c6ff', 3],
		[-34, 4, 10, '#ffcf87', 2]
	]
};

// A highlighted place (pointed at, in view, or being entered) is lit up and night falls on the
// rest of the city (run/highlight.js).
export const HIGHLIGHT = {
	spot: 2.4, // the spotlight's brightness when pointed at, as a multiple of its resting brightness
	nightSpot: 4.08, // the same, once night has fallen around it
	spotColor: '#d3bb9c', // a soft, warm white that barely tints the building
	glow: 0.16, // how much the building brightens in its own colors (emissive intensity)
	night: 1, // how far the city falls toward NIGHT while a place is highlighted: 0 none, 1 all the way
	rate: 7, // how quickly it fades: higher is quicker
	hold: 0.25 // seconds night stays after the pointer leaves, so crossing a gap doesn't flicker
};
// Night, as multiples of each resting (evening) value: the sky light out, the sun down, the fill
// and the lit windows up; background is the sky behind the city.
export const NIGHT = { sky: 0, sun: 0.13, fill: 0.85, windows: 1.23, background: 0.72 };

// How often the shadow map is drawn again (run/frame.js): every `every` frames. Shadows are cast
// in the light's view, so moving the camera doesn't change them; only traffic does, and that
// slowly. With reduced motion nothing moves, so rarely. The dev panel's Performance section sets
// this live, to see what cadence looks smoothest on a device.
export const SHADOWS = { every: 2, everyStill: 30 };

// The blur that gives the city its miniature look (run/tiltshift.js): a shallow depth of field,
// or the earlier flat blur around a circle or band on the screen.
export const TILT = {
	on: true,
	shape: 'Depth', // or the flat 'Circle' or 'Band'
	// while riding: the depth blur would soften the skyscrapers passing by, so the flat circle
	// around the middle of the screen is used instead ('Depth' to keep it)
	ride: 'Circle',
	// depth: at the overview, the blur in CSS pixels of something far, far behind the focus;
	// twice as far as the focus blurs half that. Up to max.
	strength: 24,
	// depth: how much nearer or further than the focus stays fully sharp, in the city's units
	// (about a building's depth).
	keep: 2,
	// depth: what is nearer than the focus blurs this share as much as what is as far behind it,
	// so what passes in front (the L, say) doesn't hide what is in focus.
	near: 0.4,
	max: 12, // the most any pixel blurs, in CSS pixels
	follow: true, // flat: centered on the camera's target, wherever it is on screen
	x: 0.5, // flat: the center when not following, as shares of the screen from the bottom left
	y: 0.5,
	size: 0.35, // flat: the circle's radius or the band's half-height, as a share of the screen's height
	fade: 0.3, // flat: how far past that the blur takes to reach full strength
	amount: 5 // flat: the full blur, in CSS pixels
};

// Building colors. Stone hues get the stone texture; the rest get brick (texFor in
// core/materials.js). Background blocks are pulled toward the evening blue by SCENERY_TINT once
// the city is built, so the places that can be clicked stand out.
export const PAL = {
	brick: '#c47a68',
	brick2: '#b3675a',
	lime: '#e3d8c6',
	grey: '#c9c1b6',
	cream: '#efe5d3',
	rose: '#d99a8c',
	sage: '#a9b8a0',
	blue: '#9fb3c9',
	lav: '#b9aecb',
	butter: '#e8d3a4',
	trim: '#f4ede2',
	roof: '#8a7f7a',
	steel: '#7b8a86',
	dark: '#3a3e4c'
};
export const STONE_HUES = ['#e3d8c6', '#c9c1b6', '#efe5d3', '#d9d2c4'];
export const SCENERY_TINT = { color: '#5a6382', amount: 0.3 };

// Windows (core/windows.js): the frame round a clickable building's panes, the quiet border on
// offices and towers, the lit panes' brightness (linear, as the material color) and the warm
// colors they are tinted with, and the dark panes.
export const WINDOWS = {
	frame: '#efe8de',
	quietFrame: '#bdb6ac',
	litDetail: [0.9, 0.82, 0.68],
	litPlain: [0.63, 0.59, 0.52],
	litDetailColors: ['#ffcf87', '#ffd9a0', '#ffc070', '#f2b868', '#ffe2b4'],
	litPlainColors: ['#ffcf87', '#ffd9a0', '#e9d9bd', '#f0c890'],
	dark: '#3a4260'
};

// Each open place's spotlight (world/signs.js): up and out in front of it, wherever it faces.
export const SPOT = {
	color: '#ffe2b8',
	intensity: { twoflat: 16, other: 29 },
	distance: 14,
	angle: 0.42,
	penumbra: 0.65,
	decay: 1.4,
	offset: [2.2, 0, 4.5], // from the place's center, as if it faced south
	height: 6.5,
	aim: 0.8 // the height on the building it points at
};
// The theatre's neon, by place, and the color of each place's front door.
export const NEON = { hall: '#ff4a3d', default: '#ff5a78' };
export const DOORS = {
	services: '#4a3b2a',
	home: '#2f4a5a',
	workshop: '#2b3a55',
	library: '#5a3a26',
	hall: '#5a1f28',
	community: '#22304a',
	gallery: '#1f2333',
	coffee: '#7a2f2a',
	default: '#2b3a55'
};

// The cameras: the city's and a room's field of view (wider on a tall screen), their clipping
// planes, the city camera's starting place, the ride views' fields of view as [wide, tall], and
// the cap on device pixels drawn per CSS pixel (sharpness against speed; ?dpr= overrides it).
export const CAMERA = {
	fov: 24,
	fovTall: 34,
	tallBelow: 0.8, // an aspect ratio below this counts as a tall screen
	near: 1,
	far: 400,
	start: [-4.1, 52.9, 65.6],
	room: { fov: 30, fovTall: 44, near: 0.3, far: 120 },
	ride: { cab: [60, 74], out: [50, 66] },
	dprCap: 1.5
};

// What the visitor's dragging and zooming may do (camera-controls settings, see camera/rig.js): the
// city's, the box its view center stays within, the fixed tilt on a phone, and a room's.
export const RIG = {
	city: {
		verticalDragToForward: true,
		minPolarAngle: 0.72,
		maxPolarAngle: 0.98,
		minDistance: 30,
		maxDistance: 110,
		azimuthRotateSpeed: 0.5,
		polarRotateSpeed: 0.5,
		truckSpeed: 1.8
	},
	bounds: [
		[-19, 0.5, -10.5],
		[10, 0.5, 10.5]
	],
	phoneTilt: 0.84,
	room: {
		minPolarAngle: 0.78,
		maxPolarAngle: 1.12,
		minAzimuthAngle: 0.12,
		maxAzimuthAngle: 1.42,
		minDistance: 9,
		maxDistance: 19,
		azimuthRotateSpeed: 0.45,
		polarRotateSpeed: 0.45
	}
};

// Where the camera goes. The overview looks at overviewTarget from the starting place, pulled in
// by overviewZoom so the in-focus middle of the blur fills more of the screen. The opening is the
// intro's close view of Home's lit window. preview is each place's view when pointed at, as a
// direction [dx, dy, dz] from the place and a distance: the Library sits behind the L on Cermak,
// so its view looks down over the track; City Hall faces east onto its street, so its view comes
// from that side; Home, across the river and back from the street on its lawn, needs less height.
export const POSES = {
	overviewTarget: [-6.0, 0.5, 0],
	overviewZoom: 0.8,
	opening: { p: [-13.875, 3.6, 16.1], t: [-16.175, 1.7, 9.5] },
	preview: {
		workshop: [0.35, 1.0, 1, 12.5],
		library: [0.5, 0.8, 1, 11],
		home: [0.45, 0.8, 1, 11],
		services: [1, 0.9, 0.6, 11],
		community: [0.45, 0.38, 1, 10.5],
		hall: [0.5, 0.36, 1, 13]
	},
	previewDefault: [0.5, 0.42, 1, 12.5]
};

// The city turns by itself once the visitor has left it alone for idle ms: drift radians a second,
// swaying sway radians either side of looking north.
export const TURN = { idle: 2500, drift: 0.025, sway: 0.9 };
