import { BoxGeometry, CylinderGeometry, DoubleSide, Mesh } from '../../core/three.js';
import { V } from '../../core/env.js';
import { basicPlane, coverTex } from './textures.js';
import { itemGroup, lampLight, shell, windowOnLeft } from './kit.js';

const libraryRoom = (ctx, g, entries) => {
	shell(ctx, g, '#8a6448', 'planks', '#5f7a6a', 'plaster');
	windowOnLeft(ctx, g, 1.6, 1.4, 1.6, 1.1);
	const case_ = ctx.mat('#6b4a34', { tex: 'planks' }),
		slots = [];
	[-2.7, 0, 2.7].forEach((cx) => {
		ctx.box(2.5, 2.9, 0.5, case_, cx, 0, -2.7, g, 0.05);
		[0.15, 0.85, 1.55, 2.25].forEach((sy) => {
			ctx.box(2.3, 0.05, 0.42, ctx.mat('#4a3324'), cx, sy, -2.62, g, 0.01);
			for (let x = cx - 1.08; x < cx + 1.05; ) {
				const w = 0.05 + ctx.rnd() * 0.06,
					h = 0.4 + ctx.rnd() * 0.18;
				if (ctx.rnd() < 0.1) {
					slots.push(V(x + 0.17, sy + 0.05, -2.45));
					x += 0.38;
					continue;
				}
				ctx.box(
					w,
					h,
					0.3,
					ctx.mat(
						ctx.pick(['#7a3b32', '#2f4f6a', '#4f6b5c', '#8a6f4a', '#5a3e5c', '#b08d57', '#2f3346'])
					),
					x + w / 2,
					sy + 0.05,
					-2.62,
					g,
					0.01
				);
				x += w + 0.008;
			}
		});
	});
	entries.slice(0, 6).forEach((e, i) => {
		const ig = itemGroup(g, e),
			s = slots.length ? slots[(i * 3 + 1) % slots.length] : V(-2.7 + i * 0.5, 0.9, -2.45);
		const hue = e.kind === 'essay' ? '#c9583e' : e.kind === 'poem' ? '#8c5d8a' : '#3c6fb4';
		ctx.box(0.3, 0.42, 0.04, ctx.mat(hue), s.x, s.y, s.z, ig, 0.015);
		basicPlane(0.28, 0.4, coverTex(e.title, hue), ig, s.x, s.y + 0.21, s.z + 0.035);
		const rib = new Mesh(new BoxGeometry(0.03, 0.14, 0.01), ctx.glowMat('#ffcf87', 1.5));
		rib.position.set(s.x + 0.08, s.y - 0.02, s.z + 0.045);
		ig.add(rib);
	});
	ctx.box(2.0, 0.07, 1.1, ctx.mat('#6b4a34', { tex: 'planks' }), 0.8, 0.78, 1.0, g, 0.03);
	[
		[-0.9, -0.45],
		[0.9, -0.45],
		[-0.9, 0.45],
		[0.9, 0.45]
	].forEach(([dx, dz]) =>
		ctx.box(0.07, 0.78, 0.07, ctx.mat('#4a3324'), 0.8 + dx, 0, 1.0 + dz, g, 0.02)
	);
	ctx.cyl(0.02, 0.06, 0.4, ctx.mat('#b08d57'), 1.4, 0.85, 0.8, g, 8);
	const bl = new Mesh(
		new CylinderGeometry(0.06, 0.2, 0.12, 16, 1, true),
		ctx.glowMat('#3f8a5c', 0.6)
	);
	bl.material.side = DoubleSide;
	bl.position.set(1.4, 1.28, 0.8);
	g.add(bl);
	lampLight(g, 1.4, 1.2, 0.9, 1.0, 5);
	[-1, 1].forEach((sgn) => {
		const pg = new Mesh(new BoxGeometry(0.36, 0.015, 0.48), ctx.mat('#f6f1e8'));
		pg.position.set(0.6 + sgn * 0.18, 0.86, 1.05);
		pg.rotation.z = sgn * -0.08;
		g.add(pg);
	});
	[-0.25, 0.25].forEach((dx) => {
		const rail = ctx.box(0.05, 2.9, 0.05, ctx.mat('#4a3324'), 1.3 + dx, 0, -2.2, g, 0.01);
		rail.rotation.x = -0.18;
	});
	ctx.box(1.0, 0.45, 0.95, ctx.mat('#7a3b32'), -3.2, 0, -0.4, g, 0.12);
	ctx.box(0.25, 0.9, 0.95, ctx.mat('#7a3b32'), -3.6, 0, -0.4, g, 0.08);
	ctx.box(2.4, 0.03, 1.8, ctx.mat('#7a3b32'), 0.6, 0, 1.0, g, 0.02);
};

export { libraryRoom };
