import { THREE } from '../core/three.js';
import { C, V, hashAt } from '../core/env.js';
import { winGeo } from '../core/materials.js';

// Draws listed windows (see addWindows in core/materials.js) as instanced meshes: frames around
// the clickable buildings' windows, their lit panes, everyone else's lit panes, and the dark ones.
// env is what the dark panes reflect (cityEnv in core/scene.js). The glass is frosted: dark panes
// reflect softly, and lit ones glow brightest in the middle, softer toward the frame.
const OFF = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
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
const windowMats = (env, frost = frostTex()) => ({
	frame: new THREE.MeshStandardMaterial({
		color: C('#efe8de'),
		roughness: 0.8,
		polygonOffset: true,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -1
	}),
	// The quiet border round an office's or tower's windows with relief: a soft stone grey.
	quietFrame: new THREE.MeshStandardMaterial({ color: C('#bdb6ac'), roughness: 0.85 }),
	// Lit panes: brightness is the material color.
	litDetail: new THREE.MeshBasicMaterial({
		color: new THREE.Color(0.9, 0.82, 0.68),
		map: frost,
		...OFF
	}),
	litPlain: new THREE.MeshBasicMaterial({
		color: new THREE.Color(0.63, 0.59, 0.52),
		map: frost,
		...OFF
	}),
	dark: new THREE.MeshStandardMaterial({
		color: C('#3a4260'),
		roughness: 0.62,
		metalness: 0,
		envMap: env,
		envMapIntensity: 0.5,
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
		const b = back + (w.relief ? RECESS : 0),
			p = w.p.clone().add(V(-Math.sin(w.ry) * b, 0, -Math.cos(w.ry) * b));
		mtx.compose(p, q, V(w.sx + grow, w.sy + grow * 1.2, 1));
		im.setMatrixAt(i, mtx);
		if (colors) im.setColorAt(i, colors[Math.floor(hashAt(w.p, 1) * colors.length)]);
	});
	im.count = list.length;
	if (im.instanceColor) im.instanceColor.needsUpdate = true;
	return im;
};
// With relief (ctx.relief in core/materials.js), a window's pane is pushed back toward the wall
// (RECESS) and framed, so it looks set into the wall. A window's relief is 'ledge' (a deep sill
// under it, a thin lintel over it and a jamb each side, so the sill is what stands out) or 'frame'
// (a quiet border all round and no sill, for offices and towers). Each piece is [x, y, width,
// height, depth] beside the pane's center as listed, sized from the pane; it stands on the wall,
// which is 0.03 behind that center. Each kind is one instanced mesh, made only when some window
// has it, so the city's draw count is unchanged without relief.
const ledgeGeo = new THREE.BoxGeometry(1, 1, 1);
const PIECES = {
	ledge: [
		(w) => [0, -(w.sy / 2 + 0.02), w.sx + 0.1, 0.04, 0.09],
		(w) => [0, w.sy / 2 + 0.02, w.sx + 0.06, 0.04, 0.03],
		(w) => [-(w.sx / 2 + 0.015), 0, 0.03, w.sy, 0.03],
		(w) => [w.sx / 2 + 0.015, 0, 0.03, w.sy, 0.03]
	],
	frame: [
		(w) => [0, -(w.sy / 2 + 0.01), w.sx + 0.04, 0.02, 0.015],
		(w) => [0, w.sy / 2 + 0.01, w.sx + 0.04, 0.02, 0.015],
		(w) => [-(w.sx / 2 + 0.01), 0, 0.02, w.sy, 0.015],
		(w) => [w.sx / 2 + 0.01, 0, 0.02, w.sy, 0.015]
	]
};
// How far a pane with relief moves back: its face ends up 0.008 in front of the wall, behind its
// border (0.03 out for a ledge, 0.015 for a frame).
const RECESS = 0.022;
const ledgeMesh = (list, m, pieces) => {
	const im = new THREE.InstancedMesh(ledgeGeo, m, list.length * pieces.length);
	const q = new THREE.Quaternion(),
		e = new THREE.Euler(),
		mtx = new THREE.Matrix4();
	let i = 0;
	list.forEach((w) => {
		q.setFromEuler(e.set(0, w.ry, 0));
		pieces.forEach((piece) => {
			const [x, y, sx, sy, sz] = piece(w);
			const p = V(x, y, sz / 2 - 0.03)
				.applyQuaternion(q)
				.add(w.p);
			mtx.compose(p, q, V(sx, sy, sz));
			im.setMatrixAt(i++, mtx);
		});
	});
	im.castShadow = im.receiveShadow = true;
	return im;
};
const windowMeshes = (lit, dark, mats) => [
	// The light frame round a clickable building's windows, unless relief frames them instead.
	windowMesh(
		[...lit, ...dark].filter((w) => w.detail && !w.relief),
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
	windowMesh(dark, mats.dark),
	...Object.keys(PIECES).flatMap((kind) => {
		const list = [...lit, ...dark].filter((w) => w.relief === kind);
		return list.length
			? [ledgeMesh(list, kind === 'frame' ? mats.quietFrame : mats.frame, PIECES[kind])]
			: [];
	})
];

export { OFF, windowMats, windowMesh, windowMeshes };
