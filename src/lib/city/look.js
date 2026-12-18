// How the city looks and moves: every value someone might tune, in one file, apart from what the
// toy restyle's handoff fixed: the buildings' colors and paint (theme.js), the sky
// (build/scenery.js) and the city's lights and post-processing (core/lighting.js). The dev
// panel's Look section edits the lights, highlight and blur live (dev/look.js). Where things are
// is plan.js, not here. Colors are hex strings (sRGB); the code wraps them with C(). Light
// intensities are physical: point and spot lights fall off with the square of distance.

// Indoors: a warm room light and one key light through the open front, fitted to the rooms'
// shared footprint (see rooms/kit.js). horizon is what shiny surfaces (the water) reflect besides
// the sky: a few warm and cool glows, [x, y, z, color, radius]. The city's own lights are
// core/lighting.js.
export const LIGHTS = {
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
// rest of the city (run/highlight.js): the city's lights dim to NIGHT, the other places' windows,
// signs and entrance pools go out, the highlighted place keeps its glow, its spotlight comes on,
// its entrance pool brightens and reaches further, and it rises off the ground while pointed at
// from the city (not close up in a preview).
export const HIGHLIGHT = {
	spot: 1.8, // the spotlight's brightness, lit (the handoff's 2.5 was too bright on the door's top)
	pool: 1.7, // the entrance pool's brightness, lit, as a multiple of its resting brightness (was 14 / 6)
	poolReach: 9 / 6.5, // and how much further it reaches
	raise: 0.72, // how far the pointed-at building rises, in the city's units
	night: 1, // how far the city falls toward NIGHT while a place is highlighted: 0 none, 1 all the way
	rate: 14, // how quickly it fades: higher is quicker (about 220 ms)
	hold: 0.25 // seconds night stays after the pointer leaves, so crossing a gap doesn't flicker
};
// Night, as multiples of each resting value: the key, rim and fill lights, the environment's
// reflections, the ordinary buildings' lit windows, and the sky behind the city.
export const NIGHT = { key: 0.24, rim: 0.36, fill: 0.6, env: 0.5, ordinary: 0.4, background: 0.72 };

// How often the shadow map is drawn again (run/frame.js): every `every` frames. Shadows are cast
// in the light's view, so moving the camera doesn't change them; only traffic does, and that
// slowly. With reduced motion nothing moves, so rarely. While the camera flies the map is held.
// The dev panel's Performance section sets this live, to see what cadence looks smoothest on a
// device.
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

// Each open place's spotlight (world/spotlights.js), off until the place is highlighted: to the
// left, high above and well in front of it (as if it faced south, turned with it), aimed at a
// point above the ground on it, with no falloff over distance. The offsets are the handoff's, at
// the buildings' scale (BUILDING_SCALE in plan.js).
export const SPOT = {
	color: '#ffdcae',
	offset: [-14, 40, 38],
	aim: 3.5,
	angle: Math.atan(6.6 / 58),
	penumbra: 0.35
};
// The entrance pool (core/lighting.js) stands this far in front of each place's center, in the
// kit's units; the theatre's marquee pushes its pool further out.
export const POOL = { theatre: 5.3, default: 4.6 };

// The cameras: the city's and a room's field of view (wider on a tall screen), their clipping
// planes, the city camera's starting place, the ride views' fields of view as [wide, tall], and
// the cap on device pixels drawn per CSS pixel (sharpness against speed; ?dpr= overrides it),
// lower on a phone (ui/breakpoints.js), whose screen is dense and whose graphics are slower.
export const CAMERA = {
	fov: 24,
	fovTall: 34,
	tallBelow: 0.8, // an aspect ratio below this counts as a tall screen
	near: 1,
	far: 400,
	start: [-4.1, 52.9, 65.6],
	room: { fov: 30, fovTall: 44, near: 0.3, far: 120 },
	ride: { cab: [60, 74], out: [50, 66] },
	dprCap: 1.5,
	dprCapPhone: 1.25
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
