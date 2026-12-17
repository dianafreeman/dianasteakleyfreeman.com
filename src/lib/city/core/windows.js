import {
	BoxGeometry,
	CanvasTexture,
	Color,
	Euler,
	InstancedMesh,
	Matrix4,
	MeshBasicMaterial,
	MeshStandardMaterial,
	Quaternion
} from '../core/three.js';
import { WINDOWS } from '../look.js';
import { C, V, hashAt } from '../core/env.js';

// Windows aren't meshes of their own. A builder lists them on its group (ctx.window, in the
// group's own coordinates); when the group is placed on the board (ctx.place) they go into the
// context's city-wide list in world coordinates, lit or dark by position (hashAt); and
// drawWindows draws each list as one instanced mesh: frames around the clickable buildings'
// windows, their lit panes, everyone else's lit panes, and the dark ones. The glass is frosted:
// dark panes reflect the environment softly, and lit ones glow brightest in the middle.

// A building's window grid: pane size (sx, sy), spacing (gx, gy) and the wall left above the top
// row. It is caricatured, as a model maker would: fewer, bigger windows, further apart, on fewer
// and taller storeys, unless o.plain keeps the windows as they are (the skyscrapers, where the
// caricature looks wrong). relief in build/kit.js lays its piers and string courses on the same
// grid.
const windowGrid = (o = {}) => {
	const g = {
		sx: o.sx || 0.18,
		sy: o.sy || 0.26,
		gx: o.gx || 0.42,
		gy: o.gy || 0.55,
		top: o.top ?? 0.3
	};
	if (o.plain) return g;
	return { sx: g.sx * 1.4, sy: g.sy * 1.3, gx: g.gx * 1.6, gy: g.gy * 1.45, top: g.top };
};
// Lists the windows of a w × d block standing on y0, h tall, centered on the group's origin with
// its front to +z, on all four faces. litP is each window's chance of being lit; skipFront leaves
// out the windows over the front door (skipAt from the middle, skipW wide, skipH high).
const listWindows = (ctx, g, o) => {
	const { w, d, y0 = 0.14, h } = o,
		{ sx, sy, gx, gy, top } = windowGrid(o),
		litP = o.litP ?? 0.55;
	const faces = [
		{ len: w, pos: (a) => V(-w / 2 + a, 0, d / 2 + 0.03), ry: 0 },
		{ len: w, pos: (a) => V(w / 2 - a, 0, -d / 2 - 0.03), ry: Math.PI },
		{ len: d, pos: (a) => V(w / 2 + 0.03, 0, d / 2 - a), ry: Math.PI / 2 },
		{ len: d, pos: (a) => V(-w / 2 - 0.03, 0, -d / 2 + a), ry: -Math.PI / 2 }
	];
	faces.forEach((f) => {
		const n = Math.max(1, Math.floor((f.len - 0.2) / gx)),
			off = (f.len - (n - 1) * gx) / 2;
		for (let y = y0 + 0.35; y + sy < y0 + h - top; y += gy) {
			for (let i = 0; i < n; i++) {
				if (
					o.skipFront &&
					f.ry === 0 &&
					Math.abs(off + i * gx - w / 2 - (o.skipAt || 0)) < (o.skipW ?? 0.45) &&
					y < y0 + (o.skipH || 1.0)
				)
					continue;
				const p = f.pos(off + i * gx);
				p.y = y + sy / 2;
				ctx.window(g, { p, ry: f.ry, sx, sy, litP, plain: o.plain, noLedges: o.noLedges });
			}
		}
	});
};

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
	return new CanvasTexture(c);
};
// env is what the dark panes reflect (cityEnv in core/scene.js).
const windowMats = (env, frost = frostTex()) => ({
	frame: new MeshStandardMaterial({
		color: C(WINDOWS.frame),
		roughness: 0.8,
		polygonOffset: true,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -1
	}),
	// The quiet border round an office's or tower's windows: a soft stone grey.
	quietFrame: new MeshStandardMaterial({ color: C(WINDOWS.quietFrame), roughness: 0.85 }),
	// Lit panes: brightness is the material color.
	litDetail: new MeshBasicMaterial({
		color: new Color(...WINDOWS.litDetail),
		map: frost,
		...OFF
	}),
	litPlain: new MeshBasicMaterial({
		color: new Color(...WINDOWS.litPlain),
		map: frost,
		...OFF
	}),
	dark: new MeshStandardMaterial({
		color: C(WINDOWS.dark),
		roughness: 0.62,
		metalness: 0,
		envMap: env,
		envMapIntensity: 0.5,
		...OFF
	})
});
// How far a pane with relief moves back: its face ends up 0.008 in front of the wall, behind its
// border (0.03 out for a ledge, 0.015 for a frame).
const RECESS = 0.022;
const windowMesh = (geo, list, m, grow = 0, back = 0, colors = null) => {
	const im = new InstancedMesh(geo, m, Math.max(1, list.length));
	const q = new Quaternion(),
		e = new Euler(),
		mtx = new Matrix4();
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
// Unless it is plain, a window's pane is pushed back toward the wall (RECESS) and framed, so it
// looks set into the wall. Its relief is 'ledge' (a deep sill under it, a thin lintel over it and
// a jamb each side, so the sill is what stands out) or 'frame' (a quiet border all round and no
// sill, for offices and towers). Each piece is [x, y, width, height, depth] beside the pane's
// center as listed, sized from the pane; it stands on the wall, which is 0.03 behind that center.
// Each kind is one instanced mesh, made only when some window has it.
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
const ledgeMesh = (geo, list, m, pieces) => {
	const im = new InstancedMesh(geo, m, list.length * pieces.length);
	const q = new Quaternion(),
		e = new Euler(),
		mtx = new Matrix4();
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
// The meshes that draw two lists of placed windows with the given materials.
const windowMeshes = (lit, dark, mats) => {
	const pane = new BoxGeometry(1, 1, 0.03),
		piece = new BoxGeometry(1, 1, 1);
	return [
		// The light frame round a clickable building's windows, unless relief frames them instead.
		windowMesh(
			pane,
			[...lit, ...dark].filter((w) => w.detail && !w.relief),
			mats.frame,
			0.05,
			0.012
		),
		windowMesh(
			pane,
			lit.filter((w) => w.detail),
			mats.litDetail,
			0,
			0,
			WINDOWS.litDetailColors.map(C)
		),
		windowMesh(
			pane,
			lit.filter((w) => !w.detail),
			mats.litPlain,
			0,
			0,
			WINDOWS.litPlainColors.map(C)
		),
		windowMesh(pane, dark, mats.dark),
		...Object.keys(PIECES).flatMap((kind) => {
			const list = [...lit, ...dark].filter((w) => w.relief === kind);
			return list.length
				? [ledgeMesh(piece, list, kind === 'frame' ? mats.quietFrame : mats.frame, PIECES[kind])]
				: [];
		})
	];
};
// Draws every window placed so far into the context's parts and returns the materials, which the
// highlight (night brightens the lit panes) and the dev panel reach for.
const drawWindows = (ctx) => {
	const mats = windowMats(ctx.env);
	ctx.add(...windowMeshes(ctx.windows.lit, ctx.windows.dark, mats));
	return mats;
};

export { windowGrid, listWindows, windowMats, windowMeshes, drawWindows };
