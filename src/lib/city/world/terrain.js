import {
	BoxGeometry,
	CanvasTexture,
	DodecahedronGeometry,
	Group,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	PlaneGeometry,
	RepeatWrapping,
	SphereGeometry,
	Vector2
} from '../core/three.js';
import { C } from '../core/env.js';
import { BLOCK_COLUMNS, BRANCH, LAND, RIVER, STREETS, WEST_LOOP } from '../plan.js';

// The board: the land and the lake beside it, the river and its South Branch with their walls,
// the lakefront, the pier, the blocks (pads) the buildings stand on, and the road markings. The
// water moves: the lake's surface ripples and its normal maps drift (an animator). Returns the
// pads for the blocks (world/blocks.js) and the ride (run/rides/drive.js), and the lake for the merge
// pass to leave alone.
const terrain = (ctx) => {
	const base = new Group();
	ctx.add(base);
	const LZ0 = LAND.z0 + 0.1,
		LZ1 = LAND.z1 - 0.1,
		LMID = (LZ0 + LZ1) / 2,
		LLEN = LZ1 - LZ0;
	ctx.box(
		LAND.x1 - LAND.x0,
		1.2,
		LAND.z1 - LAND.z0,
		ctx.mat('#4e5266'),
		(LAND.x0 + LAND.x1) / 2,
		-1.2,
		(LAND.z0 + LAND.z1) / 2,
		base,
		0.35
	);
	ctx.box(
		12.7 - LAND.x0 + 0.6,
		0.5,
		LAND.z1 - LAND.z0 + 0.6,
		ctx.mat('#3f4255'),
		(12.7 + LAND.x0) / 2,
		-1.55,
		(LAND.z0 + LAND.z1) / 2,
		base,
		0.3
	);
	const waterNormal = () => {
		const S = 256,
			c = document.createElement('canvas');
		c.width = c.height = S;
		const g = c.getContext('2d'),
			img = g.createImageData(S, S);
		const W = [
			[3, 1, 0.6, 0.3],
			[1, 4, 0.5, 1.1],
			[5, -2, 0.35, 2.0],
			[-2, 6, 0.25, 0.7],
			[7, 3, 0.18, 2.6],
			[9, -5, 0.12, 1.4],
			[13, 7, 0.07, 0.4]
		];
		for (let y = 0; y < S; y++)
			for (let x = 0; x < S; x++) {
				let dx = 0,
					dy = 0;
				for (const [kx, ky, a, ph] of W) {
					const t = (2 * Math.PI * (kx * x + ky * y)) / S + ph,
						cc = Math.cos(t) * a * 0.9;
					dx += cc * kx * 0.18;
					dy += cc * ky * 0.18;
				}
				const l = Math.hypot(dx, dy, 1),
					i = (y * S + x) * 4;
				img.data[i] = ((-dx / l) * 0.5 + 0.5) * 255;
				img.data[i + 1] = ((-dy / l) * 0.5 + 0.5) * 255;
				img.data[i + 2] = ((1 / l) * 0.5 + 0.5) * 255;
				img.data[i + 3] = 255;
			}
		g.putImageData(img, 0, 0);
		const t = new CanvasTexture(c);
		t.wrapS = t.wrapT = RepeatWrapping;
		return t;
	};
	const waterMat = (nt) =>
		new MeshStandardMaterial({
			color: C('#2e6c84'),
			roughness: 0.14,
			metalness: 0.25,
			normalMap: nt,
			normalScale: new Vector2(0.45, 0.45),
			envMap: ctx.env,
			envMapIntensity: 1.0,
			transparent: true,
			opacity: 0.93
		});
	const lakeN = waterNormal();
	lakeN.repeat.set(2.2, 10);
	const riverN = waterNormal();
	riverN.repeat.set(8, 0.5);
	// The lake: a block of resin with the water's surface on it, and rocks on the bed.
	const resin = new Mesh(
		ctx.rgeo(5.4, 1.15, LLEN + 0.2, 0.3),
		new MeshStandardMaterial({
			color: C('#245d72'),
			roughness: 0.1,
			metalness: 0.1,
			transparent: true,
			opacity: 0.62,
			envMap: ctx.env,
			envMapIntensity: 0.6
		})
	);
	resin.position.set(10.0, -1.2 + 0.575, LMID);
	base.add(resin);
	ctx.box(5.2, 0.05, LLEN, ctx.mat('#6e7a6c'), 10.0, -1.15, LMID, base, 0.05);
	for (let i = 0; i < 26; i++) {
		const r = new Mesh(new DodecahedronGeometry(0.15 + ctx.rnd() * 0.2, 0), ctx.mat('#8a8a86'));
		r.position.set(7.8 + ctx.rnd() * 4.5, -1.08, -12 + ctx.rnd() * 24);
		r.rotation.set(ctx.rnd() * 3, ctx.rnd() * 3, 0);
		base.add(r);
	}
	const lakeGeo = new PlaneGeometry(5.3, LLEN, 30, 180);
	lakeGeo.rotateX(-Math.PI / 2);
	const lakeBase = lakeGeo.attributes.position.array.slice();
	const lake = new Mesh(lakeGeo, waterMat(lakeN));
	lake.position.set(10.0, 0.0, LMID);
	lake.receiveShadow = true;
	base.add(lake);
	// The river's main stem and its walls.
	const river = new Mesh(new PlaneGeometry(20.55, 1.1).rotateX(-Math.PI / 2), waterMat(riverN));
	river.position.set(-2.775, 0.03, RIVER.z);
	base.add(river);
	[RIVER.z0, RIVER.z1].forEach((z) =>
		ctx.box(20.05, 0.1, 0.08, ctx.mat('#cfc8d2'), -3.025, 0, z, base, 0.02)
	);
	// The South Branch runs the length of the board and sets the West Loop apart; three streets
	// cross it (bridges in world/bridges.js).
	const branchStreets = [STREETS.lake, STREETS.randolph, STREETS.cermak];
	const branch = new Mesh(new PlaneGeometry(1.1, LLEN).rotateX(-Math.PI / 2), waterMat(riverN));
	branch.position.set(BRANCH.x, 0.03, LMID);
	base.add(branch);
	ctx.box(0.08, 0.1, LLEN, ctx.mat('#cfc8d2'), BRANCH.x - BRANCH.half, 0, LMID, base, 0.02);
	[
		[LZ0, RIVER.z0],
		[RIVER.z1, LZ1]
	].forEach(([a, b]) =>
		ctx.box(
			0.08,
			0.1,
			b - a,
			ctx.mat('#cfc8d2'),
			BRANCH.x + BRANCH.half,
			0,
			(a + b) / 2,
			base,
			0.02
		)
	);
	// The lakefront: a stepped stone revetment north of the river, a beach south of it.
	{
		const stone = ctx.mat('#ddd5c6');
		for (let z = -12.4; z < -2.6; z += 0.62) {
			if (z + 0.3 > -4.85 && z + 0.3 < -3.15) continue;
			ctx.box(0.45, 0.14, 0.58, stone, 6.95, -0.02, z + 0.3, base, 0.03);
			ctx.box(0.4, 0.07, 0.58, stone, 7.38, -0.06, z + 0.3, base, 0.03);
		}
		ctx.box(0.85, 0.1, LZ1 + 2.5, ctx.mat('#e3d2b2'), 7.05, -0.03, (LZ1 - 2.5) / 2, base, 0.05);
	}
	const foam = new Mesh(
		new BoxGeometry(0.12, 0.01, LLEN),
		new MeshBasicMaterial({ color: C('#e9f4f6'), transparent: true, opacity: 0.55 })
	);
	foam.position.set(7.62, 0.035, LMID);
	base.add(foam);
	// The pier, with its lamps.
	{
		const pier = ctx.mat('#d6cfc2');
		ctx.box(4.4, 0.16, 0.7, pier, 9.7, 0.02, 6.2, base, 0.05);
		for (let x = 7.8; x < 11.9; x += 0.7)
			[-0.3, 0.3].forEach((dz) =>
				ctx.box(0.08, 0.5, 0.08, ctx.mat('#4b4f5e'), x, -0.48, 6.2 + dz, base, 0.02)
			);
		ctx.box(0.9, 0.5, 0.5, ctx.mat('#e9e2d6'), 11.3, 0.18, 6.2, base, 0.05);
		for (let x = 8.1; x < 11; x += 0.9) {
			ctx.cyl(0.015, 0.015, 0.35, ctx.mat('#2f3346'), x, 0.18, 6.5, base, 5);
			const b = new Mesh(new SphereGeometry(0.04, 8, 6), ctx.glowMat('#ffd79a', 1.6));
			b.position.set(x, 0.55, 6.5);
			base.add(b);
		}
	}

	// The blocks: a raised pad each, paved or green by kind ('walk', 'park', 'campus', 'yard',
	// 'loft'). The buildings stand on them (world/blocks.js) and a driven car can't cross them.
	const pads = [];
	const pad = (x0, x1, z0, z1, kind = 'walk') => {
		const m = ['park', 'campus', 'yard'].includes(kind) ? ctx.mat('#8fae8a') : ctx.mat('#cfc8d2');
		ctx.box(x1 - x0, 0.14, z1 - z0, m, (x0 + x1) / 2, 0, (z0 + z1) / 2, base, 0.08);
		if (kind.startsWith('walk'))
			ctx.box(
				x1 - x0 - 0.5,
				0.02,
				z1 - z0 - 0.5,
				ctx.mat('#9fb594'),
				(x0 + x1) / 2,
				0.14,
				(z0 + z1) / 2,
				base,
				0.05
			);
		pads.push({ x0, x1, z0, z1, kind });
	};
	BLOCK_COLUMNS.forEach(([a, b], i) => {
		pad(a, b, -1.6, 2.9, i === 2 ? 'park' : 'walk');
		pad(a, b, 4.1, 11.3, i === 2 ? 'park' : i === 1 ? 'campus' : 'walk');
		pad(a, b, -12.4, -4.7, i === 2 ? 'park' : 'walk');
	});
	// Across the South Branch: the West Loop (Systems) to the north, and to the south Home and two
	// two-flats on a lawn.
	pad(...WEST_LOOP, -12.4, -2.8, 'loft');
	pad(...WEST_LOOP, -1.6, 2.9, 'loft');
	pad(...WEST_LOOP, 4.1, 11.3, 'yard');
	ctx.box(17.4, 0.12, 0.6, ctx.mat('#cfc8d2'), -3.4, 0, -3.1, base, 0.05);
	// Lane dashes along the streets, except where they cross the water.
	{
		const stripe = ctx.mat('#e8e4ee');
		const dashes = new Group();
		base.add(dashes);
		for (let z = -11.5; z < 12; z += 0.9) {
			[STREETS.state, STREETS.michigan, STREETS.lakeShore, STREETS.westLoop].forEach((x) => {
				if (x === STREETS.state || x === STREETS.westLoop || Math.abs(z - RIVER.z) > 0.9)
					ctx.box(0.06, 0.01, 0.4, stripe, x, 0, z, dashes, 0.005);
			});
		}
		for (let x = -21.2; x < 5.2; x += 0.9) {
			if (Math.abs(x - BRANCH.x) < 0.9) continue;
			branchStreets.forEach((z) => ctx.box(0.4, 0.01, 0.06, stripe, x, 0, z, dashes, 0.005));
		}
	}

	// The water moves: slow waves reshape the lake's surface every other frame, the normal maps
	// drift, and the foam along the shore comes and goes.
	let lakeFrame = 0;
	ctx.animate((dt, now) => {
		const t = now * 0.001;
		if (dt && (lakeFrame = (lakeFrame + 1) % 2) === 0) {
			const pa = lakeGeo.attributes.position,
				arr = pa.array;
			for (let i = 0; i < arr.length; i += 3) {
				const x = lakeBase[i],
					z = lakeBase[i + 2];
				arr[i + 1] =
					Math.sin(x * 2.3 + t * 1.3) * 0.012 +
					Math.sin(z * 1.4 - t * 0.9) * 0.016 +
					Math.sin((x + z) * 3.1 + t * 2.1) * 0.006;
			}
			pa.needsUpdate = true;
			lakeGeo.computeVertexNormals();
		}
		lakeN.offset.x += dt * 0.012;
		lakeN.offset.y += dt * 0.007;
		riverN.offset.x -= dt * 0.04;
		foam.material.opacity = 0.4 + Math.sin(t * 1.7) * 0.18;
	});

	return { base, pads, lake };
};

export { terrain };
