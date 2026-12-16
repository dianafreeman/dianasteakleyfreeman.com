import { THREE } from '../core/three.js';
import { C, V, rnd } from '../core/env.js';
import { scene } from '../core/renderer.js';
import { winDark, winGeo, winLit } from '../core/materials.js';
import { envTex } from '../city/terrain.js';

const instanced = (list, m, grow = 0, back = 0, colors = null) => {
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
	scene.add(im);
	return im;
};
const OFF = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
instanced(
	[...winLit, ...winDark].filter((w) => w.detail),
	new THREE.MeshStandardMaterial({
		color: C('#efe8de'),
		roughness: 0.8,
		polygonOffset: true,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -1
	}),
	0.05,
	0.012
);
// Lit windows: the clickable buildings' (detail) and everyone else's. Brightness is the material color.
const litDetailMat = new THREE.MeshBasicMaterial({
	color: new THREE.Color(0.9, 0.82, 0.68),
	...OFF
});
const litPlainMat = new THREE.MeshBasicMaterial({
	color: new THREE.Color(0.63, 0.59, 0.52),
	...OFF
});
instanced(
	winLit.filter((w) => w.detail),
	litDetailMat,
	0,
	0,
	['#ffcf87', '#ffd9a0', '#ffc070', '#f2b868', '#ffe2b4'].map(C)
);
instanced(
	winLit.filter((w) => !w.detail),
	litPlainMat,
	0,
	0,
	['#ffcf87', '#ffd9a0', '#e9d9bd', '#f0c890'].map(C)
);
const darkWinMat = new THREE.MeshStandardMaterial({
	color: C('#3a4260'),
	roughness: 0.2,
	metalness: 0.3,
	envMap: envTex,
	envMapIntensity: 0.8,
	...OFF
});
instanced(winDark, darkWinMat);

export { instanced, OFF, darkWinMat, litDetailMat, litPlainMat };
