import { Euler, Quaternion } from '../core/three.js';
import { createStream, hashAt } from './rng.js';
import { createTextures } from './textures.js';
import { createMaterials } from './materials.js';
import { box, cyl, rgeo } from './geometry.js';
import { cityEnv } from './scene.js';

// The build context: what every builder (build/) and assembler (world/) receives, in place of
// module globals. One context builds one city (src/lib/city/index.js); the Storybook stage makes
// its own for one model. It carries the textures, the material cache, the window list, the parts
// list (what goes into the scene), the geometry cache, the animators, and a random stream.
//
// ctx.rng(name) is the same context drawing from its own named stream, so each module's picks
// are its own. ctx.own() is the same context with a material cache of its own, for a place that
// glows on its own or a room that is thrown away on leaving: its boxes share materials with each
// other, not with the rest of the city. Its windows are marked detail, and get the light frames.
//
// Builders build at the origin, front to +z, and list windows on their group in its own
// coordinates. ctx.place(group, { x, y, z, ry }) puts the group on the board and moves its windows
// into the city-wide list, lit or dark by where they ended up. A placed group goes into a parent
// with no transform of its own (every world/ group is at the origin), or the windows would be off.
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
	get windows() {
		return this.s.windows;
	}
	get geoCache() {
		return this.s.geoCache;
	}
	get glowMats() {
		return this.s.materials.glowMats;
	}
	get sceneryMats() {
		return this.s.materials.sceneryMats;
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
	// A box standing on y in parent (see core/geometry.js); scenery marks its material as a
	// background block's, to be tinted toward the evening blue (tintScenery).
	box(w, h, d, m, x, y, z, parent, r = 0.07, scenery = false) {
		const mesh = box(this.s.geoCache, w, h, d, m, x, y, z, parent, r);
		if (scenery) this.s.materials.sceneryMats.add(m);
		return mesh;
	}
	cyl(rt, rb, h, m, x, y, z, parent, seg = 16) {
		return cyl(rt, rb, h, m, x, y, z, parent, seg);
	}
	// Lists a window on g, in g's coordinates: { p, ry, sx, sy, litP, plain, noLedges }.
	window(g, w) {
		(g.userData.windows ??= []).push({ detail: this.ownMats, ...w });
	}
	place(g, { x = 0, y = 0, z = 0, ry = 0 } = {}) {
		g.position.set(x, y, z);
		g.rotation.y = ry;
		g.updateMatrixWorld(true);
		const q = new Quaternion(),
			e = new Euler();
		g.traverse((o) => {
			const listed = o.userData.windows;
			if (!listed) return;
			delete o.userData.windows;
			const turn = e.setFromQuaternion(o.getWorldQuaternion(q), 'YXZ').y;
			listed.forEach(({ litP = 0.55, ...w }) => {
				const p = w.p.clone().applyMatrix4(o.matrixWorld),
					win = { ...w, p, ry: (w.ry || 0) + turn };
				if (!win.plain) win.relief = win.noLedges ? 'frame' : 'ledge';
				(hashAt(p) < litP ? this.s.windows.lit : this.s.windows.dark).push(win);
			});
		});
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
	tintScenery() {
		this.s.materials.sceneryMats.forEach(this.s.materials.tintScenery);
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
		windows: { lit: [], dark: [] },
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
