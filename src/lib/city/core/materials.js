import { MeshStandardMaterial } from '../core/three.js';
import { SCENERY_TINT, STONE_HUES } from '../look.js';
import { C } from '../core/env.js';
import { grainTex } from './textures.js';

// The city's materials, made once per build context (core/context.js). mat(hex, o) is cached by
// its arguments, so every box of the same color and finish shares one material and the merge
// pass (core/merge.js) can fold them. A place or a room that must own its materials passes its
// own cache (ctx.own(), core/context.js). glowMat makes self-lit parts. sceneryMats are the background
// blocks' materials, pulled toward the evening blue once the city is built so the places that
// can be clicked stand out.
const createMaterials = (tex) => {
	const mats = new Map();
	const make = (hex, o) => {
		const { tex: name, ...rest } = o;
		const p = { color: C(hex), roughness: 0.82, metalness: 0, ...rest };
		if (name === 'grain') {
			tex.grain ??= { map: grainTex() };
			p.map = tex.grain.map;
		} else if (name && tex[name]) {
			p.map = tex[name].map;
			if (tex[name].normal) p.normalMap = tex[name].normal;
		}
		return new MeshStandardMaterial(p);
	};
	const mat = (hex, o = {}, cache = mats) => {
		if (!o.tex) o = { ...o, tex: 'grain' };
		// Textures in the options are keyed by id; serialising one whole would read back its pixels.
		const key =
			hex +
			Object.keys(o)
				.map((k) => k + ':' + (o[k]?.uuid ?? JSON.stringify(o[k])))
				.join('|');
		if (!cache.has(key)) cache.set(key, make(hex, o));
		return cache.get(key);
	};
	// Self-lit parts (lamps, bulbs, panes). Each keeps its base intensity so the dev panel's Look
	// section can scale them all.
	const glowMats = new Set();
	const glowMat = (hex, i = 1) => {
		const m = new MeshStandardMaterial({
			color: C(hex),
			emissive: C(hex),
			emissiveIntensity: i * 4.8,
			roughness: 0.6
		});
		m.userData.glow = i * 4.8;
		glowMats.add(m);
		return m;
	};
	const sceneryMats = new Set();
	const tintScenery = (m) => m.color.lerp(C(SCENERY_TINT.color), SCENERY_TINT.amount);
	return { mats, make, mat, glowMat, glowMats, sceneryMats, tintScenery };
};
// Stone hues get the stone texture; the rest get brick.
const texFor = (hex) => (STONE_HUES.includes(hex) ? 'stone' : 'brick');

export { createMaterials, texFor };
