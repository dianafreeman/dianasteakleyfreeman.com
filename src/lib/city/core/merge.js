import { THREE } from '../core/three.js';
import { parts } from '../core/parts.js';
import { lake } from '../city/terrain.js';
import { boats, clouds, movers } from '../city/traffic.js';
import { bridges } from '../city/bridges.js';
import { contentGroups } from '../buildings/build.js';
import { pins } from '../buildings/signs.js';

// The builders make one mesh per box, which is easy to write and far too many draw calls. Once
// the city is built, this folds meshes that share a material into one mesh. It works on the
// builders' list (core/parts.js) before it is mounted, so it must run after every builder and
// before anything animates the city (see main.js).
//
// Whatever moves as one rigid piece (a car, a boat, a cloud, a bridge leaf, a door, a flag) merges
// inside itself, and so does each building that can be clicked, so moving, picking and hiding
// them still work. Left alone: the signs (their bulbs swap materials), the lake (its surface is
// animated vertex by vertex), instanced meshes, and anything hidden.

const skip = new Set([lake, ...pins.map((p) => p.pin)]);
const roots = new Set([
	...movers.map((m) => m.obj),
	...boats,
	...clouds,
	...bridges.flatMap((b) => b.pivots.map((p) => p.pv))
]);
contentGroups.forEach((k) => {
	[k.ring, k.lot].forEach((o) => o && skip.add(o));
	[k.g, k.hinge, k.g.userData.flag].forEach((o) => o && roots.add(o));
});

const own = (o) => Object.keys(o.userData).filter((k) => k !== 'noCast').length;
const plain = (o) =>
	o.isMesh &&
	!o.isInstancedMesh &&
	!o.isSkinnedMesh &&
	!Array.isArray(o.material) &&
	!o.children.length &&
	!own(o) &&
	!o.geometry.morphAttributes.position &&
	o.matrixWorld.determinant() > 0;

// Geometries only merge when they carry the same attributes and agree on being indexed.
const shape = (g) => (g.index ? 'i' : 'n') + Object.keys(g.attributes).sort().join();

parts.list.forEach((p) => p.updateMatrixWorld(true));

// Shadows from pieces lying flat (road dashes, plaques, paving) or too small to see (bulbs,
// knobs) cost a draw in the shadow pass and show nothing, so those stop casting. Merging still
// groups pieces by whether they cast to begin with, and a merged mesh stops casting only when
// every piece in it is flat or tiny: splitting groups further would cost more draws than it
// saves. Sizes are in world units; a building storey is about 1.
const FLAT = 0.04,
	TINY = 0.12;
const box = new THREE.Box3(),
	size = new THREE.Vector3();
let uncast = 0;
parts.list.forEach((p) =>
	p.traverse((o) => {
		if (!plain(o) || !o.castShadow) return;
		if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
		box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).getSize(size);
		if (size.y < FLAT || Math.max(size.x, size.y, size.z) < TINY) o.userData.noCast = true;
	})
);

const groups = new Map();
const walk = (o, root) => {
	if (skip.has(o) || !o.visible) return;
	if (roots.has(o)) root = o;
	if (plain(o)) {
		const key = [
			root.id,
			o.material.uuid,
			o.castShadow,
			o.receiveShadow,
			o.renderOrder,
			o.layers.mask,
			shape(o.geometry)
		].join('|');
		if (!groups.has(key)) groups.set(key, { root, meshes: [] });
		groups.get(key).meshes.push(o);
	}
	o.children.forEach((c) => walk(c, root));
};
// Pieces that belong to no root merge into one group, added to the list at the end. A piece
// that was itself on the list leaves the list when it merges.
const statics = new THREE.Group();
parts.list.forEach((p) => walk(p, statics));
// Drops the flag again and settles who casts: a merged mesh casts if any of its pieces would.
const settle = (meshes) => {
	const casts = meshes[0].castShadow && meshes.some((m) => !m.userData.noCast);
	meshes.forEach((m) => delete m.userData.noCast);
	if (meshes[0].castShadow && !casts) uncast += meshes.length;
	return casts;
};

const inv = new THREE.Matrix4(),
	m4 = new THREE.Matrix4();
const gone = new Set();
let before = 0,
	after = 0;
groups.forEach(({ root, meshes }) => {
	const casts = settle(meshes);
	if (meshes.length < 2) {
		meshes[0].castShadow = casts;
		return;
	}
	inv.copy(root.matrixWorld).invert();
	const geo = THREE.mergeGeometries(
		meshes.map((m) => m.geometry.clone().applyMatrix4(m4.multiplyMatrices(inv, m.matrixWorld)))
	);
	if (!geo) return; // the utility has logged why
	const first = meshes[0],
		merged = new THREE.Mesh(geo, first.material);
	merged.castShadow = casts;
	merged.receiveShadow = first.receiveShadow;
	merged.renderOrder = first.renderOrder;
	merged.layers.mask = first.layers.mask;
	root.add(merged);
	meshes.forEach((m) => (m.parent ? m.parent.remove(m) : gone.add(m)));
	before += meshes.length;
	after++;
});

parts.list = parts.list.filter((p) => !gone.has(p));
parts.add(statics);

export const merged = { before, after, uncast };
