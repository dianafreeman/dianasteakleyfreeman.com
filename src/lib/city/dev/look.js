import {
	ACESFilmicToneMapping,
	AgXToneMapping,
	CineonToneMapping,
	LinearToneMapping,
	NeutralToneMapping,
	NoToneMapping,
	ReinhardToneMapping
} from '../core/three.js';
import { C } from '../core/env.js';
import { renderer, scene, sky, sun, fill } from '../core/renderer.js';
import { H } from '../threlte/handles.js';
import { roomScene } from '../camera/cameras.js';
import { EVENING, HL, NIGHT, repaint } from '../run/highlight.js';
import { MODES, TILT, setTilt } from '../run/tiltshift.js';
import { GLASS, SURFACES, glassNow, setGlass, setSurface, surfaceNow } from './surfaces.js';

// The dev panel's Look section: the city's lighting, glow, surfaces and filters, and presets that
// set them all at once. Values persist in this browser until Reset; "Copy values" puts them on the
// clipboard to paste back into the code.
// Saved values from before the evening became the default (dsf-tune-2) are dropped.
const KEY = 'dsf-tune-3';
const hex = (c) => '#' + c.getHexString();
const TONES = {
	None: NoToneMapping,
	Linear: LinearToneMapping,
	Reinhard: ReinhardToneMapping,
	Cineon: CineonToneMapping,
	ACES: ACESFilmicToneMapping,
	AgX: AgXToneMapping,
	Neutral: NeutralToneMapping
};
const recompile = () =>
	[scene, roomScene].forEach((s) =>
		s.traverse((o) =>
			[].concat(o.material || []).forEach((m) => {
				m.needsUpdate = true;
			})
		)
	);
const state = { glow: 1 };
// The lights' and lit windows' brightness at evening: run/highlight.js figures night from them.
const evening = (id) => ({
	get: () => EVENING[id],
	set: (v) => {
		EVENING[id] = v;
		repaint();
	}
});

const GROUPS = [
	[
		'Lights',
		[
			{
				id: 'sky',
				label: 'Sky light',
				min: 0,
				max: 6,
				...evening('sky')
			},
			{
				id: 'skyTop',
				label: 'Sky color',
				color: true,
				get: () => hex(sky.color),
				set: (v) => sky.color.copy(C(v))
			},
			{
				id: 'skyGround',
				label: 'Ground bounce',
				color: true,
				get: () => hex(sky.groundColor),
				set: (v) => sky.groundColor.copy(C(v))
			},
			{
				id: 'sun',
				label: 'Sun',
				min: 0,
				max: 10,
				...evening('sun')
			},
			{
				id: 'sunColor',
				label: 'Sun color',
				color: true,
				get: () => hex(sun.color),
				set: (v) => sun.color.copy(C(v))
			},
			{
				id: 'fill',
				label: 'Fill',
				min: 0,
				max: 6,
				...evening('fill')
			},
			{
				id: 'fillColor',
				label: 'Fill color',
				color: true,
				get: () => hex(fill.color),
				set: (v) => fill.color.copy(C(v))
			}
		]
	],
	[
		'Glow',
		[
			{
				id: 'windows',
				label: 'Lit windows',
				min: 0,
				max: 2,
				...evening('windows')
			},
			{
				id: 'darkWin',
				label: 'Unlit windows',
				color: true,
				get: () => hex(H.windows.dark.color),
				set: (v) => H.windows.dark.color.copy(C(v))
			},
			{
				id: 'glow',
				label: 'Lamps & panes',
				min: 0,
				max: 2,
				get: () => state.glow,
				set: (v) => {
					state.glow = v;
					H.glowMats.forEach((m) => {
						m.emissiveIntensity = m.userData.glow * v;
					});
				}
			}
		]
	],
	[
		'Surfaces',
		[
			{
				id: 'surface',
				label: 'Buildings and streets',
				options: SURFACES,
				get: surfaceNow,
				set: setSurface
			},
			{ id: 'glass', label: 'Window glass', options: GLASS, get: glassNow, set: setGlass }
		]
	],
	[
		'Tilt-shift',
		[
			{
				id: 'tilt',
				label: 'Blur',
				options: ['Off', 'On'],
				get: () => (TILT.on ? 'On' : 'Off'),
				set: (v) => setTilt(v === 'On')
			},
			{
				id: 'tiltShape',
				label: 'Blur by',
				options: Object.keys(MODES).reverse(),
				get: () => TILT.shape,
				set: (v) => {
					TILT.shape = v;
				}
			},
			{
				id: 'tiltFollow',
				label: 'Follow view (flat)',
				options: ['On', 'Off'],
				get: () => (TILT.follow ? 'On' : 'Off'),
				set: (v) => {
					TILT.follow = v === 'On';
				}
			},
			...[
				['tiltStrength', 'Depth: strength (px)', 'strength', 0, 80],
				['tiltKeep', 'Depth: kept sharp (units)', 'keep', 0, 6],
				['tiltNear', 'Depth: in front, share of blur', 'near', 0, 1],
				['tiltMax', 'Most blur (px)', 'max', 2, 24],
				['tiltX', 'Flat: center x (not following)', 'x', 0, 1],
				['tiltY', 'Flat: center y (not following)', 'y', 0, 1],
				['tiltSize', 'Flat: size', 'size', 0, 0.6],
				['tiltFade', 'Flat: fade', 'fade', 0.02, 0.8],
				['tiltAmount', 'Flat: strength (px)', 'amount', 0, 16]
			].map(([id, label, key, min, max]) => ({
				id,
				label,
				min,
				max,
				get: () => TILT[key],
				set: (v) => {
					TILT[key] = v;
				}
			}))
		]
	],
	[
		'Highlight',
		[
			{
				id: 'hlSpot',
				label: 'Spotlight boost',
				min: 1,
				max: 5,
				get: () => HL.spot,
				set: (v) => {
					HL.spot = v;
					repaint();
				}
			},
			{
				id: 'hlNight',
				label: 'Night when highlighted',
				min: 0,
				max: 1,
				get: () => HL.night,
				set: (v) => {
					HL.night = v;
					repaint();
				}
			},
			{
				id: 'hlNightSpot',
				label: 'Spotlight at night',
				min: 1,
				max: 8,
				get: () => HL.nightSpot,
				set: (v) => {
					HL.nightSpot = v;
					repaint();
				}
			},
			{
				id: 'hlSkyBehind',
				label: 'Sky behind, at night',
				min: 0,
				max: 1,
				get: () => NIGHT.background,
				set: (v) => {
					NIGHT.background = v;
					repaint();
				}
			},
			{
				id: 'hlSpotColor',
				label: 'Spotlight color',
				color: true,
				get: () => hex(HL.spotColor),
				set: (v) => {
					HL.spotColor.copy(C(v));
					repaint();
				}
			},
			{
				id: 'hlGlow',
				label: 'Building glow',
				min: 0,
				max: 0.6,
				get: () => HL.glow,
				set: (v) => {
					HL.glow = v;
					repaint();
				}
			}
		]
	],
	[
		'Filters',
		[
			{
				id: 'tone',
				label: 'Tone mapping',
				options: Object.keys(TONES),
				get: () => Object.keys(TONES).find((k) => TONES[k] === renderer.toneMapping),
				set: (v) => {
					renderer.toneMapping = TONES[v];
					recompile();
				}
			},
			{
				id: 'exposure',
				label: 'Exposure',
				min: 0.2,
				max: 2.5,
				get: () => renderer.toneMappingExposure,
				set: (v) => {
					renderer.toneMappingExposure = v;
				}
			}
		]
	]
];
const CONTROLS = GROUPS.flatMap(([, list]) => list);
const defaults = Object.fromEntries(CONTROLS.map((c) => [c.id, c.get()]));

// Whole looks to compare. Each starts from the city as built (Evening) and changes what it lists.
const PRESETS = {
	Evening: {},
	// Night, as tried in the panel: the sky light out, a faint sun, brighter lit windows and a
	// stronger highlight spotlight.
	Night: { sky: 0, sun: 0.7, fill: 2.82, windows: 1.23, hlSpot: 4.14 },
	// A toy photographed on a table: bright soft light, moulded plastic, frosted windows.
	Toy: {
		sky: 2.2,
		skyTop: '#dfe6ff',
		skyGround: '#5a4a44',
		sun: 4.5,
		sunColor: '#fff0dc',
		fill: 1.8,
		windows: 1.1,
		darkWin: '#6f7a9c',
		surface: 'Plastic',
		glass: 'Frosted',
		tone: 'AgX',
		exposure: 1.15
	}
};
const applyPreset = (name) => {
	const v = { ...defaults, ...PRESETS[name] };
	CONTROLS.forEach((c) => c.set(v[c.id]));
	save();
};
const values = () => Object.fromEntries(CONTROLS.map((c) => [c.id, c.get()]));
// Only what differs from the city as built is saved, so later changes to the defaults in the code
// still come through.
const save = () =>
	localStorage.setItem(
		KEY,
		JSON.stringify(
			Object.fromEntries(Object.entries(values()).filter(([id, v]) => v !== defaults[id]))
		)
	);
const reset = () => {
	CONTROLS.forEach((c) => c.set(defaults[c.id]));
	localStorage.removeItem(KEY);
};
const copyText = () =>
	JSON.stringify(values(), (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v), 2);

const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
CONTROLS.forEach((c) => {
	if (c.id in saved) c.set(saved[c.id]);
});

export { GROUPS, PRESETS, applyPreset, save, reset, copyText };
