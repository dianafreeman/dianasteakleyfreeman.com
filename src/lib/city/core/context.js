import { createStream } from './rng.js';
import { createTextures } from './textures.js';
import { createMaterials } from './materials.js';
import { box, cyl, rgeo } from './geometry.js';
import { cityEnv } from './scene.js';

// The build context: what every builder (build/) and assembler (world/) receives, in place of
// module globals. One context builds one city (src/lib/city/index.js); the Storybook stage makes
// its own for one model. It carries the textures, the material cache, the parts list (what goes
// into the scene), the geometry cache, the animators, and a random stream. The buildings come
// from the kit (build/buildings.js) and need none of it; the context places them like anything
// else.
//
// ctx.rng(name) is the same context drawing from its own named stream, so each module's picks
// are its own. ctx.own() is the same context with a material cache of its own, for a place that
// glows on its own or a room that is thrown away on leaving: its boxes share materials with each
// other, not with the rest of the city.
//
// Builders build at the origin, front to +z. ctx.place(group, { x, y, z, ry }) puts the group on
// the board. The city's own pieces come from the kits (build/buildings.js, build/scenery.js) and
// need none of the materials or textures; the context places them like anything else, and its
// boxes and materials are the rooms'.
class BuildContext {
	constructor(shared, stream, mats = null) {
		this.s = shared;
		this.stream = stream;
		this.mats = mats; // this context's own material cache, or null for the city's
	}
	get ownMats() {
		return !!this.mats;
	}
	rng(name) {
		return new BuildContext(this.s, createStream(name), this.mats);
	}
	own() {
		return new BuildContext(this.s, this.stream, new Map());
	}
	rnd() {
		return this.stream.rnd();
	}
	pick(a) {
		return this.stream.pick(a);
	}
	get env() {
		return this.s.env;
	}
	get tex() {
		return this.s.tex;
	}
	get parts() {
		return this.s.parts;
	}
	get geoCache() {
		return this.s.geoCache;
	}
	get glowMats() {
		return this.s.materials.glowMats;
	}
	get animators() {
		return this.s.animators;
	}
	mat(hex, o) {
		return this.s.materials.mat(hex, o, this.mats || undefined);
	}
	glowMat(hex, i) {
		return this.s.materials.glowMat(hex, i);
	}
	// One thing shared by every builder in this context (a material several builders use), made
	// the first time it is asked for.
	once(key, make) {
		if (!this.s.shared.has(key)) this.s.shared.set(key, make(this));
		return this.s.shared.get(key);
	}
	rgeo(w, h, d, r) {
		return rgeo(this.s.geoCache, w, h, d, r);
	}
	// A box standing on y in parent (see core/geometry.js).
	box(w, h, d, m, x, y, z, parent, r = 0.07) {
		return box(this.s.geoCache, w, h, d, m, x, y, z, parent, r);
	}
	cyl(rt, rb, h, m, x, y, z, parent, seg = 16) {
		return cyl(rt, rb, h, m, x, y, z, parent, seg);
	}
	place(g, { x = 0, y = 0, z = 0, ry = 0 } = {}) {
		g.position.set(x, y, z);
		g.rotation.y = ry;
		g.updateMatrixWorld(true);
		return g;
	}
	add(...objs) {
		this.s.parts.add(...objs);
		return this;
	}
	// Something that moves on its own: fn(dt, now) runs each frame with the world's clock.
	animate(fn) {
		this.s.animators.push(fn);
	}
	tick(dt, now) {
		this.s.animators.forEach((fn) => fn(dt, now));
	}
	dispose() {
		this.s.parts.list.forEach((p) =>
			p.traverse((o) => {
				o.geometry?.dispose?.();
				[].concat(o.material || []).forEach((m) => m.dispose?.());
			})
		);
		this.s.parts.list = [];
	}
}

// renderer and background (the sky) bake the environment map the shiny surfaces reflect.
const createContext = ({ renderer, background }) => {
	const shared = {
		env: cityEnv(renderer, background),
		tex: createTextures(createStream('textures').rnd),
		materials: null,
		parts: {
			list: [],
			add(...objs) {
				this.list.push(...objs);
				return this;
			}
		},
		geoCache: new Map(),
		shared: new Map(),
		animators: []
	};
	shared.materials = createMaterials(shared.tex);
	return new BuildContext(shared, createStream('city'));
};

export { createContext, BuildContext };
