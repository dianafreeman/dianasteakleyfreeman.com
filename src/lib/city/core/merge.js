import { THREE } from '../core/three.js';
import { scene } from '../core/renderer.js';
import { lake } from '../city/terrain.js';
import { boats, clouds, movers } from '../city/traffic.js';
import { bridges } from '../city/bridges.js';
import { contentGroups } from '../buildings/build.js';
import { pins } from '../buildings/signs.js';

// The builders make one mesh per box, which is easy to write and far too many draw calls. Once
// the city is built, this folds meshes that share a material into one mesh. It must run after
// everything that adds to the scene and before anything animates it (see main.js).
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

const plain = (o) =>
	o.isMesh &&
	!o.isInstancedMesh &&
	!o.isSkinnedMesh &&
	!Array.isArray(o.material) &&
	!o.children.length &&
	!Object.keys(o.userData).length &&
	!o.geometry.morphAttributes.position &&
	o.matrixWorld.determinant() > 0;

// Geometries only merge when they carry the same attributes and agree on being indexed.
const shape = (g) => (g.index ? 'i' : 'n') + Object.keys(g.attributes).sort().join();

scene.updateMatrixWorld(true);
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
walk(scene, scene);

const inv = new THREE.Matrix4(),
	m4 = new THREE.Matrix4();
let before = 0,
	after = 0;
groups.forEach(({ root, meshes }) => {
	if (meshes.length < 2) return;
	inv.copy(root.matrixWorld).invert();
	const geo = THREE.mergeGeometries(
		meshes.map((m) => m.geometry.clone().applyMatrix4(m4.multiplyMatrices(inv, m.matrixWorld)))
	);
	if (!geo) return; // the utility has logged why
	const first = meshes[0],
		merged = new THREE.Mesh(geo, first.material);
	merged.castShadow = first.castShadow;
	merged.receiveShadow = first.receiveShadow;
	merged.renderOrder = first.renderOrder;
	merged.layers.mask = first.layers.mask;
	root.add(merged);
	meshes.forEach((m) => m.parent.remove(m));
	before += meshes.length;
	after++;
});

export const merged = { before, after };
