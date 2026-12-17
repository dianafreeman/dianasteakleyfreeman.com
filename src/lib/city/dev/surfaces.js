import { THREE } from '../core/three.js';
import { scene } from '../core/renderer.js';
import { parts } from '../core/parts.js';
import { envTex } from '../city/terrain.js';
import { darkWinMat, litDetailMat, litPlainMat } from '../city/windows.js';

// Experiments for the dev panel's Look section: what the city's surfaces and windows are made
// of. Matte and frosted glass are the city as built; plastic tries out a toy look, and clear glass
// is the glass the windows had before.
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

let grain = null;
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

const SURFACES = ['Matte', 'Plastic'];
let surface = 'Matte';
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

// The city's windows are frosted (core/windowmesh.js); Clear brings back the glass they had
// before, for comparison.
const GLASS = ['Frosted', 'Clear'];
let glass = 'Frosted';
const setGlass = (v) => {
	glass = v;
	if (v !== 'Clear') return [darkWinMat, litDetailMat, litPlainMat].forEach(restore);
	keep(darkWinMat, ['roughness', 'metalness', 'envMapIntensity']);
	darkWinMat.roughness = 0.2;
	darkWinMat.metalness = 0.3;
	darkWinMat.envMapIntensity = 0.8;
	darkWinMat.needsUpdate = true;
	[litDetailMat, litPlainMat].forEach((m) => {
		keep(m, ['map']);
		m.map = null;
		m.needsUpdate = true;
	});
};

const surfaceNow = () => surface,
	glassNow = () => glass;

export { SURFACES, GLASS, setSurface, setGlass, surfaceNow, glassNow };
