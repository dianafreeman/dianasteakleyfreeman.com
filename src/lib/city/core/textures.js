import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from '../core/three.js';

// Procedural textures: brick, stone, panel, paving, asphalt for the city, planks and plaster for
// the rooms. createTextures(rnd) draws them all from the stream it is given (the context's
// 'textures' stream), so the speckles never shift the rest of the city. Each set is { map,
// normal, rep }: rep is how often it repeats per world unit (see worldUV in core/geometry.js).

const canvasTex = (draw, size = 512, color = true) => {
	const c = document.createElement('canvas');
	c.width = c.height = size;
	draw(c.getContext('2d'), size);
	const t = new CanvasTexture(c);
	t.wrapS = t.wrapT = RepeatWrapping;
	t.anisotropy = 8;
	if (color) t.colorSpace = SRGBColorSpace;
	return t;
};
const speckle = (rnd, g, S, n, a) => {
	for (let i = 0; i < n; i++) {
		g.fillStyle = `rgba(0,0,0,${(rnd() * a).toFixed(3)})`;
		g.fillRect(rnd() * S, rnd() * S, 1.6, 1.6);
	}
};
const brickPair = (rnd) => {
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
		if (!bump) speckle(rnd, g, S, 2500, 0.08);
	};
	return {
		map: canvasTex(draw(false)),
		bump: canvasTex(draw(true), 512, false),
		rep: 0.9,
		bs: 0.012
	};
};
const stonePair = (rnd) => {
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
		if (!bump) speckle(rnd, g, S, 6000, 0.07);
	};
	return {
		map: canvasTex(draw(false)),
		bump: canvasTex(draw(true), 512, false),
		rep: 0.85,
		bs: 0.01
	};
};
const panelPair = (rnd) => {
	const draw = (bump) => (g, S) => {
		g.fillStyle = bump ? '#ffffff' : '#f4f4f6';
		g.fillRect(0, 0, S, S);
		g.fillStyle = bump ? '#000000' : '#c9cbd3';
		for (let i = 0; i < 10; i++) g.fillRect((i * S) / 10, 0, 3, S);
		for (let j = 0; j < 14; j++) g.fillRect(0, (j * S) / 14, S, 2);
		if (!bump) speckle(rnd, g, S, 1500, 0.05);
	};
	return {
		map: canvasTex(draw(false)),
		bump: canvasTex(draw(true), 512, false),
		rep: 0.6,
		bs: 0.006
	};
};
const pavingPair = (rnd) => {
	const draw = (bump) => (g, S) => {
		g.fillStyle = bump ? '#ffffff' : '#f2f0ee';
		g.fillRect(0, 0, S, S);
		if (!bump) speckle(rnd, g, S, 3000, 0.06);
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
const asphaltPair = (rnd) => {
	const draw = () => (g, S) => {
		g.fillStyle = '#ffffff';
		g.fillRect(0, 0, S, S);
		speckle(rnd, g, S, 14000, 0.16);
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
// The rooms' floorboards and plaster walls.
const planksPair = (rnd) => {
	const draw = (bump) => (g2, S) => {
		g2.fillStyle = bump ? '#000' : '#ffffff';
		g2.fillRect(0, 0, S, S);
		const rows = 8,
			bh = S / rows;
		for (let r = 0; r < rows; r++) {
			const off = rnd() * S;
			for (let k = -1; k < 3; k++) {
				const x = off + k * (S / 2),
					v = bump ? 255 : Math.round(205 + rnd() * 40);
				g2.fillStyle = bump ? '#fff' : `rgb(${v},${Math.round(v * 0.96)},${Math.round(v * 0.92)})`;
				[x, x - S].forEach((xx) => g2.fillRect(xx + 2, r * bh + 2, S / 2 - 4, bh - 4));
				if (!bump) {
					g2.strokeStyle = 'rgba(90,60,30,.12)';
					for (let j = 0; j < 5; j++) {
						g2.beginPath();
						const yy = r * bh + 6 + rnd() * (bh - 12);
						g2.moveTo(0, yy);
						g2.bezierCurveTo(S * 0.3, yy + 3, S * 0.6, yy - 3, S, yy);
						g2.stroke();
					}
				}
			}
		}
	};
	return {
		map: canvasTex(draw(false)),
		bump: canvasTex(draw(true), 512, false),
		rep: 0.45,
		bs: 0.01
	};
};
const plasterPair = (rnd) => ({
	map: canvasTex((g2, S) => {
		g2.fillStyle = '#ffffff';
		g2.fillRect(0, 0, S, S);
		for (let i = 0; i < 60; i++) {
			const x = rnd() * S,
				y = rnd() * S,
				r = 30 + rnd() * 90,
				gr = g2.createRadialGradient(x, y, 0, x, y, r);
			gr.addColorStop(0, `rgba(0,0,0,${0.03 + rnd() * 0.03})`);
			gr.addColorStop(1, 'rgba(0,0,0,0)');
			g2.fillStyle = gr;
			g2.fillRect(0, 0, S, S);
		}
		speckle(rnd, g2, S, 3000, 0.04);
	}),
	bump: null,
	rep: 0.4,
	bs: 0
});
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
// Finishes a texture set ({ map, bump, rep, bs }): sets how often it repeats and swaps its height
// picture for a normal map.
const finishTex = (t) => {
	t.map.repeat.set(t.rep, t.rep);
	if (!t.bump) return t;
	t.normal = normalFromHeight(t.bump, t.bs, t.rep);
	t.normal.repeat.set(t.rep, t.rep);
	t.bump.dispose();
	return t;
};

// A grain for flat surfaces, like the painted card or plaster of an architect's model: broad
// mottling about a quarter of a unit across, finer mottling under it, and a speckle for close
// views. One small texture shared by every material that uses it, read once per pixel, with no
// normal map. Drawn from a fixed hash, so it needs no stream. Values are linear, 0.8 to 1.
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

// Every texture set the city uses, by the name materials ask for (mat(hex, { tex: 'brick' })).
// grain is added on first use (see core/materials.js).
const createTextures = (rnd) => {
	const tex = {
		brick: brickPair(rnd),
		stone: stonePair(rnd),
		panel: panelPair(rnd),
		paving: pavingPair(rnd),
		asphalt: asphaltPair(rnd),
		planks: planksPair(rnd),
		plaster: plasterPair(rnd)
	};
	Object.values(tex).forEach(finishTex);
	return tex;
};

export { canvasTex, speckle, finishTex, grainTex, createTextures };
