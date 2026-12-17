import { THREE } from '../core/three.js';
import { C, V, hashAt, rnd } from '../core/env.js';
import { parts } from '../core/parts.js';

const canvasTex = (draw, size = 512, color = true) => {
	const c = document.createElement('canvas');
	c.width = c.height = size;
	draw(c.getContext('2d'), size);
	const t = new THREE.CanvasTexture(c);
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.anisotropy = 8;
	if (color) t.colorSpace = THREE.SRGBColorSpace;
	return t;
};
const speckle = (g, S, n, a) => {
	for (let i = 0; i < n; i++) {
		g.fillStyle = `rgba(0,0,0,${(rnd() * a).toFixed(3)})`;
		g.fillRect(rnd() * S, rnd() * S, 1.6, 1.6);
	}
};
const brickPair = () => {
	const draw = (bump) => (g, S) => {
		const rows = 16,
			bh = S / rows,
			bw = S / 6;
		g.fillStyle = bump ? '#000000' : '#ffffff';
		g.fillRect(0, 0, S, S);
		for (let r = 0; r < rows; r++) {
			const off = ((r % 2) * bw) / 2;
			for (let x = -bw; x < S + bw; x += bw) {
				const v = bump ? 255 : Math.round(168 + ((r * 7 + Math.round(x)) % 11) * 4 + rnd() * 18);
				g.fillStyle = bump
					? '#ffffff'
					: `rgb(${v},${Math.round(v * 0.97)},${Math.round(v * 0.95)})`;
				g.fillRect(x + off + 1.5, r * bh + 1.5, bw - 3, bh - 3);
			}
		}
		if (!bump) speckle(g, S, 2500, 0.08);
	};
	return {
		map: canvasTex(draw(false)),
		bump: canvasTex(draw(true), 512, false),
		rep: 0.9,
		bs: 0.012
	};
};
const stonePair = () => {
	const S = 512,
		rows = 6,
		bh = S / rows,
		layout = [];
	for (let r = 0; r < rows; r++) {
		const ws = [];
		let sum = 0;
		while (sum < S - 60) {
			const w = 90 + rnd() * 80;
			ws.push(Math.min(w, S - sum));
			sum += w;
		}
		if (sum < S) ws.push(S - sum);
		layout.push({ ws, off: rnd() * S, tone: ws.map(() => Math.round(225 + rnd() * 28)) });
	}
	const draw = (bump) => (g) => {
		g.fillStyle = bump ? '#000000' : '#d9d4cc';
		g.fillRect(0, 0, S, S);
		layout.forEach((row, r) => {
			let x = row.off;
			row.ws.forEach((w, i) => {
				[x, x - S].forEach((xx) => {
					g.fillStyle = bump
						? '#ffffff'
						: `rgb(${row.tone[i]},${row.tone[i] - 3},${row.tone[i] - 8})`;
					g.fillRect(xx + 2, r * bh + 2, w - 4, bh - 4);
				});
				x = (x + w) % S;
			});
		});
		if (!bump) speckle(g, S, 6000, 0.07);
	};
	return {
		map: canvasTex(draw(false)),
		bump: canvasTex(draw(true), 512, false),
		rep: 0.85,
		bs: 0.01
	};
};
const panelPair = () => {
	const draw = (bump) => (g, S) => {
		g.fillStyle = bump ? '#ffffff' : '#f4f4f6';
		g.fillRect(0, 0, S, S);
		g.fillStyle = bump ? '#000000' : '#c9cbd3';
		for (let i = 0; i < 10; i++) g.fillRect((i * S) / 10, 0, 3, S);
		for (let j = 0; j < 14; j++) g.fillRect(0, (j * S) / 14, S, 2);
		if (!bump) speckle(g, S, 1500, 0.05);
	};
	return {
		map: canvasTex(draw(false)),
		bump: canvasTex(draw(true), 512, false),
		rep: 0.6,
		bs: 0.006
	};
};
const pavingPair = () => {
	const draw = (bump) => (g, S) => {
		g.fillStyle = bump ? '#ffffff' : '#f2f0ee';
		g.fillRect(0, 0, S, S);
		if (!bump) speckle(g, S, 3000, 0.06);
		g.fillStyle = bump ? '#000000' : '#cfcbc6';
		for (let i = 0; i < 4; i++) {
			g.fillRect((i * S) / 4, 0, 3, S);
			g.fillRect(0, (i * S) / 4, S, 3);
		}
	};
	return {
		map: canvasTex(draw(false)),
		bump: canvasTex(draw(true), 512, false),
		rep: 0.5,
		bs: 0.006
	};
};
const asphaltPair = () => {
	const draw = () => (g, S) => {
		g.fillStyle = '#ffffff';
		g.fillRect(0, 0, S, S);
		speckle(g, S, 14000, 0.16);
		for (let i = 0; i < 30; i++) {
			g.strokeStyle = 'rgba(0,0,0,.06)';
			g.lineWidth = 1;
			g.beginPath();
			const x = rnd() * S,
				y = rnd() * S;
			g.moveTo(x, y);
			g.lineTo(x + rnd() * 60 - 30, y + rnd() * 60 - 30);
			g.stroke();
		}
	};
	return { map: canvasTex(draw()), bump: null, rep: 0.35, bs: 0 };
};
const TEX = {
	brick: brickPair(),
	stone: stonePair(),
	panel: panelPair(),
	paving: pavingPair(),
	asphalt: asphaltPair()
};
// Relief is drawn as a height picture (white high, black low) and turned into a normal map here.
// A normal map keeps the same depth at any zoom, which a bump map no longer does. bs is the depth
// of the relief in world units; texture coordinates are world position times rep (see worldUV).
const normalFromHeight = (height, bs, rep) => {
	const src = height.image,
		S = src.width,
		h = src.getContext('2d').getImageData(0, 0, S, S).data,
		at = (x, y) => h[(((y + S) % S) * S + ((x + S) % S)) * 4] / 255,
		slope = (bs * rep * S) / 2;
	return canvasTex(
		(g) => {
			const img = g.createImageData(S, S),
				d = img.data;
			for (let y = 0; y < S; y++)
				for (let x = 0; x < S; x++) {
					// The picture's rows run downward and the texture's v runs upward.
					const nx = -(at(x + 1, y) - at(x - 1, y)) * slope,
						ny = -(at(x, y - 1) - at(x, y + 1)) * slope,
						l = Math.hypot(nx, ny, 1),
						i = (y * S + x) * 4;
					d[i] = (nx / l / 2 + 0.5) * 255;
					d[i + 1] = (ny / l / 2 + 0.5) * 255;
					d[i + 2] = (1 / l / 2 + 0.5) * 255;
					d[i + 3] = 255;
				}
			g.putImageData(img, 0, 0);
		},
		S,
		false
	);
};
// Finishes a texture set ({ map, bump, rep, bs }) before it goes into TEX: sets how often it
// repeats and swaps its height picture for a normal map.
const finishTex = (t) => {
	t.map.repeat.set(t.rep, t.rep);
	if (!t.bump) return t;
	t.normal = normalFromHeight(t.bump, t.bs, t.rep);
	t.normal.repeat.set(t.rep, t.rep);
	t.bump.dispose();
	return t;
};
Object.values(TEX).forEach(finishTex);

// A grain for flat surfaces with relief (ctx.relief), like the painted card or plaster of an
// architect's model: broad mottling about a quarter of a unit across, finer mottling under it,
// and a speckle for close views. One small texture shared by every material that uses it, read
// once per pixel, with no normal map. Drawn from a fixed hash rather than rnd(), and only when
// first asked for, so it can't shift the city's layout. Values are linear, 0.8 to 1.
const grainTex = () =>
	canvasTex(
		(g, S) => {
			const hash = (x, y) => {
				const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
				return v - Math.floor(v);
			};
			// Smooth noise on a grid of cells (wrapping, so the tile repeats without a seam).
			const smooth = (x, y, CELL) => {
				const N = S / CELL,
					gx = x / CELL,
					gy = y / CELL,
					x0 = Math.floor(gx),
					y0 = Math.floor(gy),
					fx = gx - x0,
					fy = gy - y0,
					// Offset by the cell size, so each scale gets its own pattern.
					at = (i, j) => hash(((((x0 + i) % N) + N) % N) + CELL * 7.3, (((y0 + j) % N) + N) % N),
					sx = fx * fx * (3 - 2 * fx),
					sy = fy * fy * (3 - 2 * fy);
				const a = at(0, 0) + (at(1, 0) - at(0, 0)) * sx,
					b = at(0, 1) + (at(1, 1) - at(0, 1)) * sx;
				return a + (b - a) * sy;
			};
			const img = g.createImageData(S, S),
				d = img.data;
			for (let y = 0; y < S; y++)
				for (let x = 0; x < S; x++) {
					const v =
							0.8 +
							smooth(x, y, 64) * 0.1 +
							smooth(x, y, 16) * 0.06 +
							hash(x + 0.5, y + 0.5) * 0.04,
						i = (y * S + x) * 4;
					d[i] = d[i + 1] = d[i + 2] = Math.round(v * 255);
					d[i + 3] = 255;
				}
			g.putImageData(img, 0, 0);
		},
		256,
		false
	);
const mats = new Map();
// ownMats: a room is being built, so its materials are its own (see app/experience.js).
// relief: build with an architect's model's relief (see relief in buildings/kit.js), the city's
// look; rooms are still built without it, in the earlier clay look (see inClay).
const ctx = { ownMats: false, relief: true };
// Builds without relief, in the clay look the city had before (rooms, and stories comparing).
const inClay = (build) => {
	const was = ctx.relief;
	ctx.relief = false;
	try {
		return build();
	} finally {
		ctx.relief = was;
	}
};
const makeMat = (hex, o) => {
	const { tex, ...rest } = o;
	const p = { color: C(hex), roughness: 0.82, metalness: 0, ...rest };
	if (tex === 'grain') {
		TEX.grain ??= { map: grainTex() };
		p.map = TEX.grain.map;
	} else if (tex && TEX[tex]) {
		p.map = TEX[tex].map;
		if (TEX[tex].normal) p.normalMap = TEX[tex].normal;
	}
	return new THREE.MeshStandardMaterial(p);
};
const mat = (hex, o = {}) => {
	if (ctx.relief && !o.tex) o = { ...o, tex: 'grain' };
	if (ctx.ownMats) return makeMat(hex, o);
	// Textures in the options are keyed by id; serialising one whole would read back its pixels.
	const key =
		hex +
		Object.keys(o)
			.map((k) => k + ':' + (o[k]?.uuid ?? JSON.stringify(o[k])))
			.join('|');
	if (!mats.has(key)) mats.set(key, makeMat(hex, o));
	return mats.get(key);
};
// Self-lit parts (lamps, bulbs, panes). Each keeps its base intensity so the dev panel's Look section can scale them all.
const glowMats = new Set();
const glowMat = (hex, i = 1) => {
	const m = new THREE.MeshStandardMaterial({
		color: C(hex),
		emissive: C(hex),
		emissiveIntensity: i * 4.8,
		roughness: 0.6
	});
	m.userData.glow = i * 4.8;
	glowMats.add(m);
	return m;
};
// Materials of the background blocks. Once the city is built they are all pulled toward the
// evening blue by tintScenery, so the places that can be clicked stand out.
const sceneryMats = new Set();
const tintScenery = (m) => m.color.lerp(C('#5a6382'), 0.3);
const geoCache = new Map();
const worldUV = (geo) => {
	const p = geo.attributes.position,
		n = geo.attributes.normal,
		uv = geo.attributes.uv;
	if (!uv || !n) return geo;
	for (let i = 0; i < p.count; i++) {
		const ax = Math.abs(n.getX(i)),
			ay = Math.abs(n.getY(i)),
			az = Math.abs(n.getZ(i));
		if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i));
		else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i));
		else uv.setXY(i, p.getX(i), p.getY(i));
	}
	uv.needsUpdate = true;
	return geo;
};
// Corners are softened a little past what each call asks for, so no edge reads as hard; thin parts stay capped by their size.
const soften = (r) => Math.max(r * 1.5, 0.025);
// Small pieces get a single bevel instead of a two-step curve: a third of the triangles, and at
// their size on screen the difference doesn't show.
const cornerSteps = (w, h, d) => (Math.min(w, h, d) >= 0.5 ? 2 : 1);
// With relief (ctx.relief), edges are only slightly softened, as on a cut and sanded model: half
// the radius each call asks for, between 0.012 and 0.03, against the clay look's 1.5 times.
// Pieces thinner than 0.06 (piers, courses, thin trim) are plain boxes: rounding can't be seen at
// that size, and a box is a fraction of the triangles.
const rgeo = (w, h, d, r) => {
	const crisp = ctx.relief,
		k = (crisp ? 'crisp|' : '') + [w, h, d, r].map((n) => n.toFixed(2)).join('|');
	if (!geoCache.has(k))
		geoCache.set(
			k,
			worldUV(
				crisp && Math.min(w, h, d) < 0.06
					? new THREE.BoxGeometry(w, h, d)
					: THREE.RoundedBoxGeometry
						? new THREE.RoundedBoxGeometry(
								w,
								h,
								d,
								cornerSteps(w, h, d),
								Math.min(
									crisp ? Math.min(Math.max(r * 0.5, 0.012), 0.03) : soften(r),
									w / 2.2,
									h / 2.2,
									d / 2.2
								)
							)
						: new THREE.BoxGeometry(w, h, d)
			)
		);
	return geoCache.get(k);
};
const rbox = (w, h, d, m, x, y, z, parent = parts, r = 0.07, scenery = false) => {
	const mesh = new THREE.Mesh(rgeo(w, h, d, r), m);
	mesh.position.set(x, y + h / 2, z);
	mesh.castShadow = mesh.receiveShadow = true;
	parent.add(mesh);
	if (scenery) sceneryMats.add(m);
	return mesh;
};
const cyl = (rt, rb, h, m, x, y, z, parent = parts, seg = 16) => {
	const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
	mesh.position.set(x, y + h / 2, z);
	mesh.castShadow = mesh.receiveShadow = true;
	parent.add(mesh);
	return mesh;
};

const winGeo = new THREE.BoxGeometry(1, 1, 0.03);
// Windows aren't meshes of their own: builders list them, lit or dark, and city/windows.js draws
// each list as one instanced mesh (see core/windowmesh.js). windowsInto collects the windows a
// builder lists somewhere else instead, for a model shown on its own.
const winLit = [],
	winDark = [];
let winTo = { lit: winLit, dark: winDark };
// With relief, a window sits back in the wall behind a sill, lintel and jambs, or with noLedges
// behind a quiet frame (core/windowmesh.js); a plain window gets neither.
const addWindow = (lit, w) =>
	(lit ? winTo.lit : winTo.dark).push(
		ctx.relief && !w.plain ? { ...w, relief: w.noLedges ? 'frame' : 'ledge' } : w
	);
const windowsInto = (to, build) => {
	const was = winTo;
	winTo = to;
	try {
		return build();
	} finally {
		winTo = was;
	}
};
// Builders work in world coordinates with the front to the south (+z). turned(x, z, ry, groups,
// build) builds and then turns the result by ry about the point (x, z): ry = Math.PI faces north,
// Math.PI / 2 east. The groups build fills turn through their own transforms; the windows it
// lists live in the city-wide list, so they are turned by hand on their way there. Which windows
// are lit still depends on where they were built (hashAt), so turning doesn't change it.
const UP = new THREE.Vector3(0, 1, 0);
const turnPoint = (p, x, z, ry) => {
	p.x -= x;
	p.z -= z;
	p.applyAxisAngle(UP, ry);
	p.x += x;
	p.z += z;
	return p;
};
const turned = (x, z, ry, groups, build) => {
	if (!ry) return build();
	const to = { lit: [], dark: [] },
		out = windowsInto(to, build);
	['lit', 'dark'].forEach((k) =>
		winTo[k].push(
			...to[k].map((w) => ({ ...w, p: turnPoint(w.p.clone(), x, z, ry), ry: (w.ry || 0) + ry }))
		)
	);
	groups.forEach((o) => {
		o.rotation.y = ry;
		o.position.copy(turnPoint(o.position.set(0, 0, 0), x, z, ry));
	});
	return out;
};
// A building's window grid: pane size (sx, sy), spacing (gx, gy) and the wall left above the top
// row. With relief (ctx.relief) it is caricatured, as a model maker would: fewer, bigger windows,
// further apart, on fewer and taller storeys, unless o.plain keeps the windows as they are (the
// skyscrapers, where the caricature looks wrong). relief in buildings/kit.js lays its piers and
// string courses on the same grid.
const windowGrid = (o = {}) => {
	const g = {
		sx: o.sx || 0.18,
		sy: o.sy || 0.26,
		gx: o.gx || 0.42,
		gy: o.gy || 0.55,
		top: o.top ?? 0.3
	};
	if (!ctx.relief || o.plain) return g;
	return { sx: g.sx * 1.4, sy: g.sy * 1.3, gx: g.gx * 1.6, gy: g.gy * 1.45, top: g.top };
};
const addWindows = (cx, cz, w, d, y0, h, o = {}) => {
	const { sx, sy, gx, gy, top } = windowGrid(o),
		litP = o.litP ?? 0.55;
	const faces = [
		{ len: w, pos: (a) => V(cx - w / 2 + a, 0, cz + d / 2 + 0.03), ry: 0 },
		{ len: w, pos: (a) => V(cx + w / 2 - a, 0, cz - d / 2 - 0.03), ry: Math.PI },
		{ len: d, pos: (a) => V(cx + w / 2 + 0.03, 0, cz + d / 2 - a), ry: Math.PI / 2 },
		{ len: d, pos: (a) => V(cx - w / 2 - 0.03, 0, cz - d / 2 + a), ry: -Math.PI / 2 }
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
				addWindow(hashAt(p) < litP, {
					p,
					ry: f.ry,
					sx,
					sy,
					detail: ctx.ownMats,
					plain: o.plain,
					noLedges: o.noLedges
				});
			}
		}
	});
};

const STONE_HUES = ['#e3d8c6', '#c9c1b6', '#efe5d3', '#d9d2c4'];
const texFor = (hex) => (STONE_HUES.includes(hex) ? 'stone' : 'brick');
const PAL = {
	brick: '#c47a68',
	brick2: '#b3675a',
	lime: '#e3d8c6',
	grey: '#c9c1b6',
	cream: '#efe5d3',
	rose: '#d99a8c',
	sage: '#a9b8a0',
	blue: '#9fb3c9',
	lav: '#b9aecb',
	butter: '#e8d3a4',
	trim: '#f4ede2',
	roof: '#8a7f7a',
	steel: '#7b8a86',
	dark: '#3a3e4c'
};

export {
	glowMats,
	canvasTex,
	speckle,
	brickPair,
	stonePair,
	panelPair,
	pavingPair,
	asphaltPair,
	TEX,
	finishTex,
	mats,
	ctx,
	makeMat,
	mat,
	glowMat,
	sceneryMats,
	tintScenery,
	geoCache,
	worldUV,
	windowGrid,
	inClay,
	rgeo,
	rbox,
	cyl,
	winGeo,
	winLit,
	winDark,
	addWindow,
	windowsInto,
	turned,
	turnPoint,
	addWindows,
	STONE_HUES,
	texFor,
	PAL
};
