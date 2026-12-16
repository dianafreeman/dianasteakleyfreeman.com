import { THREE } from '../core/three.js';
import { C, V, rnd } from '../core/env.js';
import { winGeo } from '../core/materials.js';

// Draws listed windows (see addWindows in core/materials.js) as instanced meshes: frames around
// the clickable buildings' windows, their lit panes, everyone else's lit panes, and the dark ones.
// env is what the dark panes reflect (cityEnv in core/scene.js).
const OFF = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
const windowMats = (env) => ({
	frame: new THREE.MeshStandardMaterial({
		color: C('#efe8de'),
		roughness: 0.8,
		polygonOffset: true,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -1
	}),
	// Lit panes: brightness is the material color.
	litDetail: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.11, 1.01, 0.84), ...OFF }),
	litPlain: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.77, 0.73, 0.64), ...OFF }),
	dark: new THREE.MeshStandardMaterial({
		color: C('#3a4260'),
		roughness: 0.2,
		metalness: 0.3,
		envMap: env,
		envMapIntensity: 0.8,
		...OFF
	})
});
const windowMesh = (list, m, grow = 0, back = 0, colors = null) => {
	const im = new THREE.InstancedMesh(winGeo, m, Math.max(1, list.length));
	const q = new THREE.Quaternion(),
		e = new THREE.Euler(),
		mtx = new THREE.Matrix4();
	list.forEach((w, i) => {
		q.setFromEuler(e.set(0, w.ry, 0));
		const p = w.p.clone().add(V(-Math.sin(w.ry) * back, 0, -Math.cos(w.ry) * back));
		mtx.compose(p, q, V(w.sx + grow, w.sy + grow * 1.2, 1));
		im.setMatrixAt(i, mtx);
		if (colors) im.setColorAt(i, colors[Math.floor(rnd() * colors.length)]);
	});
	im.count = list.length;
	if (im.instanceColor) im.instanceColor.needsUpdate = true;
	return im;
};
const windowMeshes = (lit, dark, mats) => [
	windowMesh(
		[...lit, ...dark].filter((w) => w.detail),
		mats.frame,
		0.05,
		0.012
	),
	windowMesh(
		lit.filter((w) => w.detail),
		mats.litDetail,
		0,
		0,
		['#ffcf87', '#ffd9a0', '#ffc070', '#f2b868', '#ffe2b4'].map(C)
	),
	windowMesh(
		lit.filter((w) => !w.detail),
		mats.litPlain,
		0,
		0,
		['#ffcf87', '#ffd9a0', '#e9d9bd', '#f0c890'].map(C)
	),
	windowMesh(dark, mats.dark)
];

export { OFF, windowMats, windowMesh, windowMeshes };
