import { createStream } from './rng.js';

// The build context: what every builder (build/) and assembler (world/) receives, in place of
// module globals. One context builds one city (src/lib/city/index.js); the Storybook stage makes
// its own for one model. It carries the parts list (what goes into the scene), the animators,
// and a random stream. The city's pieces come from the kits (build/buildings.js,
// build/scenery.js); the context places them.
//
// ctx.rng(name) is the same context drawing from its own named stream, so each module's picks
// are its own. Builders build at the origin, front to +z. ctx.place(group, { x, y, z, ry }) puts
// the group on the board.
class BuildContext {
	constructor(shared, stream) {
		this.s = shared;
		this.stream = stream;
	}
	rng(name) {
		return new BuildContext(this.s, createStream(name));
	}
	rnd() {
		return this.stream.rnd();
	}
	pick(a) {
		return this.stream.pick(a);
	}
	get parts() {
		return this.s.parts;
	}
	get animators() {
		return this.s.animators;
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

const createContext = () =>
	new BuildContext(
		{
			parts: {
				list: [],
				add(...objs) {
					this.list.push(...objs);
					return this;
				}
			},
			animators: []
		},
		createStream('city')
	);

export { createContext, BuildContext };
