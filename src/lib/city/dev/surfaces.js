import { THREE } from '../core/three.js';
import { scene } from '../core/renderer.js';
import { parts } from '../core/parts.js';
import { envTex } from '../city/terrain.js';
import { darkWinMat, litDetailMat, litPlainMat } from '../city/windows.js';

// Experiments for the dev panel's Look section: what the city's surfaces and windows are made
// of. Clay and clear glass are the city as built; plastic and frosted glass try out a toy look.
// Only the city is changed (rooms are built fresh on each visit), and only in this browser. The
// frosted panes' color is the Look section's "Unlit windows" color, which the Toy preset sets.

// A fine, even grain, like the matte finish moulded into toy plastic. Made with Math.random,
// not the city's seeded rnd(), so it can't shift the layout.
const grainTex = () => {
	const c = document.createElement('canvas');
	c.width = c.height = 128;
	const g = c.getContext('2d'),
		img = g.createImageData(128, 128);
	for (let i = 0; i < img.data.length; i += 4) {
		const v = 200 + Math.random() * 55;
		img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
		img.data[i + 3] = 255;
	}
	g.putImageData(img, 0, 0);
	const t = new THREE.CanvasTexture(c);
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.repeat.set(6, 6);
	return t;
};

// A pane lit from behind frosted glass: brightest in the middle, softer toward the frame.
const frostTex = () => {
	const c = document.createElement('canvas');
	c.width = c.height = 64;
	const g = c.getContext('2d'),
		gr = g.createRadialGradient(32, 32, 4, 32, 32, 46);
	gr.addColorStop(0, '#ffffff');
	gr.addColorStop(1, '#a8a8a8');
	g.fillStyle = gr;
	g.fillRect(0, 0, 64, 64);
	return new THREE.CanvasTexture(c);
};

let grain = null,
	frost = null;
const orig = new Map();
const keep = (m, keys) => {
	if (!orig.has(m))
		orig.set(m, Object.fromEntries(keys.map((k) => [k, m[k]?.isColor ? m[k].clone() : m[k]])));
	return orig.get(m);
};
const restore = (m) => {
	const o = orig.get(m);
	if (!o) return;
	for (const k in o) m[k] = o[k]?.isColor ? m[k].copy(o[k]) : o[k];
	m.needsUpdate = true;
};

// Read from the builders' list (core/parts.js), which is complete before the scene is mounted.
const cityMats = () => {
	const all = new Set();
	parts.list.forEach((p) =>
		p.traverse((o) =>
			[].concat(o.material || []).forEach((m) => {
				if (m.isMeshStandardMaterial && m !== darkWinMat) all.add(m);
			})
		)
	);
	return all;
};

const SURFACES = ['Clay', 'Plastic'];
let surface = 'Clay';
const setSurface = (v) => {
	surface = v;
	const plastic = v === 'Plastic';
	if (plastic) grain ??= grainTex();
	cityMats().forEach((m) => {
		if (!plastic) return restore(m);
		const o = keep(m, ['roughness', 'metalness', 'roughnessMap', 'bumpMap', 'bumpScale']);
		m.roughness = Math.min(o.roughness, 0.34);
		m.metalness = 0;
		m.roughnessMap = grain;
		m.bumpMap = grain;
		m.bumpScale = 0.4;
		m.needsUpdate = true;
	});
	// Gloss needs something to reflect: the same sky and glows the dark windows reflect.
	scene.environment = plastic ? envTex : null;
	scene.environmentIntensity = 0.55;
};

const GLASS = ['Clear', 'Frosted'];
let glass = 'Clear';
const setGlass = (v) => {
	glass = v;
	const frosted = v === 'Frosted';
	if (frosted) frost ??= frostTex();
	if (!frosted) return [darkWinMat, litDetailMat, litPlainMat].forEach(restore);
	keep(darkWinMat, ['roughness', 'metalness', 'envMapIntensity']);
	darkWinMat.roughness = 0.62;
	darkWinMat.metalness = 0;
	darkWinMat.envMapIntensity = 0.5;
	darkWinMat.needsUpdate = true;
	[litDetailMat, litPlainMat].forEach((m) => {
		keep(m, ['map']);
		m.map = frost;
		m.needsUpdate = true;
	});
};

const surfaceNow = () => surface,
	glassNow = () => glass;

export { SURFACES, GLASS, setSurface, setGlass, surfaceNow, glassNow };
