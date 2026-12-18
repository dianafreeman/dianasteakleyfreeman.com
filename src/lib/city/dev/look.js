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
import { lights, renderer, scene } from '../core/renderer.js';
import { H } from '../threlte/handles.js';
import { roomScene } from '../camera/cameras.js';
import { EVENING, HL, NIGHT, repaint } from '../run/highlight.js';
import { MODES, TILT, setTilt } from '../run/tiltshift.js';
import { fx } from '../run/post.js';

// The dev panel's Look section: the city's lighting, glow, post-processing, blur and highlight.
// Values persist in this browser until Reset; "Copy values" puts them on the clipboard to paste
// back into the code. Saved values from before the restyle (dsf-tune-3) are dropped.
const KEY = 'dsf-tune-4';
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
const lightColor = (id, label, light) => ({
	id,
	label,
	color: true,
	get: () => hex(light.color),
	set: (v) => light.color.copy(C(v))
});
const onOff = (id, label, get, set) => ({
	id,
	label,
	options: ['On', 'Off'],
	get: () => (get() ? 'On' : 'Off'),
	set: (v) => set(v === 'On')
});
const hl = (id, label, key, min, max) => ({
	id,
	label,
	min,
	max,
	get: () => HL[key],
	set: (v) => {
		HL[key] = v;
		repaint();
	}
});

const GROUPS = [
	[
		'Lights',
		[
			{ id: 'key', label: 'Key light', min: 0, max: 6, ...evening('key') },
			lightColor('keyColor', 'Key color', lights.key),
			{ id: 'rim', label: 'Rim light', min: 0, max: 6, ...evening('rim') },
			lightColor('rimColor', 'Rim color', lights.rim),
			{ id: 'fill', label: 'Fill (sky)', min: 0, max: 3, ...evening('fill') },
			lightColor('fillColor', 'Fill color', lights.fill),
			{
				id: 'fillGround',
				label: 'Ground bounce',
				color: true,
				get: () => hex(lights.fill.groundColor),
				set: (v) => lights.fill.groundColor.copy(C(v))
			},
			{ id: 'env', label: 'Reflections', min: 0, max: 1, ...evening('env') }
		]
	],
	[
		'Glow',
		[
			{ id: 'ordinary', label: 'Ordinary windows', min: 0, max: 2, ...evening('ordinary') },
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
		'Post',
		[
			onOff(
				'ao',
				'Ambient occlusion blend (the pass still runs: Performance skips it)',
				() => fx.occlusion.blendIntensity > 0,
				(on) => {
					fx.occlusion.blendIntensity = on ? 0.9 : 0;
				}
			),
			onOff(
				'bloom',
				'Bloom',
				() => fx.bloom.enabled,
				(on) => {
					fx.bloom.enabled = on;
				}
			),
			{
				id: 'bloomStrength',
				label: 'Bloom strength',
				min: 0,
				max: 1,
				get: () => fx.bloom.strength,
				set: (v) => {
					fx.bloom.strength = v;
				}
			}
		]
	],
	[
		'Tilt-shift',
		[
			onOff('tilt', 'Blur', () => TILT.on, setTilt),
			{
				id: 'tiltShape',
				label: 'Blur by',
				options: Object.keys(MODES).reverse(),
				get: () => TILT.shape,
				set: (v) => {
					TILT.shape = v;
				}
			},
			onOff(
				'tiltFollow',
				'Follow view (flat)',
				() => TILT.follow,
				(on) => {
					TILT.follow = on;
				}
			),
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
			hl('hlSpot', 'Spotlight', 'spot', 0, 8),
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
			hl('hlPool', 'Entrance pool, lit (x)', 'pool', 1, 5),
			hl('hlPoolReach', 'Entrance pool reach, lit (x)', 'poolReach', 1, 3),
			hl('hlRaise', 'Rise when pointed at', 'raise', 0, 2),
			hl('hlNight', 'Night when highlighted', 'night', 0, 1),
			hl('hlRate', 'Speed', 'rate', 2, 30),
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

export { GROUPS, save, reset, copyText };
