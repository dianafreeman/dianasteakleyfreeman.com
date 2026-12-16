import { THREE } from '../core/three.js';
import { C } from '../core/env.js';
import { renderer, scene, sky, sun, fill } from '../core/renderer.js';
import { glowMats } from '../core/materials.js';
import { litDetailMat, litPlainMat, darkWinMat } from '../city/windows.js';
import { bloom, roomScene } from '../app/experience.js';

// Development panel for the city's lighting and filters. Opens with ?tune; values persist in this browser
// until Reset. "Copy values" puts them on the clipboard to paste back into the code.
const KEY = 'dsf-tune';
const hex = (c) => '#' + c.clone().convertLinearToSRGB().getHexString();
const base = { detail: litDetailMat.color.clone(), plain: litPlainMat.color.clone() };
const TONES = {
	None: THREE.NoToneMapping,
	Linear: THREE.LinearToneMapping,
	Reinhard: THREE.ReinhardToneMapping,
	Cineon: THREE.CineonToneMapping,
	ACES: THREE.ACESFilmicToneMapping
};
const recompile = () =>
	[scene, roomScene].forEach((s) =>
		s.traverse((o) =>
			[].concat(o.material || []).forEach((m) => {
				m.needsUpdate = true;
			})
		)
	);
const state = { windows: 1, glow: 1 };

const GROUPS = [
	[
		'Lights',
		[
			{
				id: 'sky',
				label: 'Sky light',
				min: 0,
				max: 2,
				get: () => sky.intensity,
				set: (v) => {
					sky.intensity = v;
				}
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
				max: 3,
				get: () => sun.intensity,
				set: (v) => {
					sun.intensity = v;
				}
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
				max: 2,
				get: () => fill.intensity,
				set: (v) => {
					fill.intensity = v;
				}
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
				get: () => state.windows,
				set: (v) => {
					state.windows = v;
					litDetailMat.color.copy(base.detail).multiplyScalar(v);
					litPlainMat.color.copy(base.plain).multiplyScalar(v);
				}
			},
			{
				id: 'darkWin',
				label: 'Unlit windows',
				color: true,
				get: () => hex(darkWinMat.color),
				set: (v) => darkWinMat.color.copy(C(v))
			},
			{
				id: 'glow',
				label: 'Lamps & panes',
				min: 0,
				max: 2,
				get: () => state.glow,
				set: (v) => {
					state.glow = v;
					glowMats.forEach((m) => {
						m.emissiveIntensity = m.userData.glow * v;
					});
				}
			}
		]
	],
	[
		'Filters',
		[
			{
				id: 'bloomStrength',
				label: 'Bloom strength',
				min: 0,
				max: 2,
				get: () => bloom?.strength ?? 0,
				set: (v) => {
					if (bloom) bloom.strength = v;
				}
			},
			{
				id: 'bloomRadius',
				label: 'Bloom spread',
				min: 0,
				max: 1,
				get: () => bloom?.radius ?? 0,
				set: (v) => {
					if (bloom) bloom.radius = v;
				}
			},
			{
				id: 'bloomThreshold',
				label: 'Bloom cutoff',
				min: 0,
				max: 3,
				get: () => bloom?.threshold ?? 0,
				set: (v) => {
					if (bloom) bloom.threshold = v;
				}
			},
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
const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
const values = () => Object.fromEntries(CONTROLS.map((c) => [c.id, c.get()]));
const save = () => localStorage.setItem(KEY, JSON.stringify(values()));

const css = `
.tune{position:fixed;top:12px;right:12px;z-index:50;width:260px;max-height:calc(100vh - 24px);overflow:auto;background:rgba(18,20,34,.88);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#e9e7f2;font:12px/1.3 system-ui,sans-serif;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.35)}
.tune>button{all:unset;display:block;width:100%;box-sizing:border-box;padding:9px 12px;font-weight:700;cursor:pointer}
.tune .body{padding:0 12px 12px}.tune[data-closed] .body{display:none}
.tune h3{margin:12px 0 6px;font-size:10px;letter-spacing:.08em;text-transform:uppercase;opacity:.6}
.tune label{display:grid;grid-template-columns:1fr 92px 34px;align-items:center;gap:6px;margin:4px 0}
.tune input[type=range]{width:100%}.tune input[type=color]{width:34px;height:20px;border:0;padding:0;background:none;grid-column:3}
.tune output{text-align:right;font-variant-numeric:tabular-nums;opacity:.8}.tune select{grid-column:2/4}
.tune .row{display:flex;gap:6px;margin-top:12px}.tune .row button{flex:1;padding:6px;border-radius:6px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:inherit;font:inherit;cursor:pointer}
@media (max-width:760px){.tune{left:12px;right:auto;width:min(260px,calc(100vw - 120px));max-height:45vh}}`;
document.head.append(Object.assign(document.createElement('style'), { textContent: css }));

const panel = document.createElement('div');
panel.className = 'tune';
const toggle = Object.assign(document.createElement('button'), { textContent: 'Tune look ▾' });
toggle.addEventListener('click', () => panel.toggleAttribute('data-closed'));
const body = document.createElement('div');
body.className = 'body';
panel.append(toggle, body);
if (innerWidth < 760) panel.setAttribute('data-closed', '');

const inputs = new Map();
const field = (c) => {
	const row = document.createElement('label'),
		name = document.createElement('span');
	name.textContent = c.label;
	row.append(name);
	let input;
	if (c.color) {
		input = Object.assign(document.createElement('input'), { type: 'color' });
		row.append(document.createElement('span'), input);
	} else if (c.options) {
		input = document.createElement('select');
		c.options.forEach((o) => input.append(new Option(o, o)));
		row.append(input);
	} else {
		input = Object.assign(document.createElement('input'), {
			type: 'range',
			min: c.min,
			max: c.max,
			step: 0.01
		});
		const out = document.createElement('output');
		row.append(input, out);
		input.addEventListener('input', () => {
			out.textContent = Number(input.value).toFixed(2);
		});
	}
	input.addEventListener('input', () => {
		c.set(c.color || c.options ? input.value : Number(input.value));
		save();
	});
	inputs.set(c.id, input);
	return row;
};
const show = () =>
	CONTROLS.forEach((c) => {
		const el = inputs.get(c.id);
		el.value = c.get();
		const out = el.nextElementSibling;
		if (out?.tagName === 'OUTPUT') out.textContent = Number(c.get()).toFixed(2);
	});
GROUPS.forEach(([title, list]) => {
	const h = document.createElement('h3');
	h.textContent = title;
	body.append(h, ...list.map(field));
});

const row = document.createElement('div');
row.className = 'row';
const btn = (label, fn) => {
	const b = Object.assign(document.createElement('button'), { textContent: label });
	b.addEventListener('click', fn);
	row.append(b);
	return b;
};
const copy = btn('Copy values', async () => {
	const text = JSON.stringify(values(), (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v), 2);
	try {
		await navigator.clipboard.writeText(text);
		copy.textContent = 'Copied';
	} catch {
		prompt('Copy these values:', text);
	}
	setTimeout(() => {
		copy.textContent = 'Copy values';
	}, 1500);
});
btn('Reset', () => {
	CONTROLS.forEach((c) => c.set(defaults[c.id]));
	localStorage.removeItem(KEY);
	show();
});
body.append(row);
document.body.append(panel);

CONTROLS.forEach((c) => {
	if (c.id in saved) c.set(saved[c.id]);
});
show();
