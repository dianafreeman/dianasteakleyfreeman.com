import { SpotLight } from '../../core/three.js';
import { C } from '../../core/env.js';
import { basicPlane, glowPlane, slideTex } from './textures.js';
import { itemGroup, lampLight, shell } from './kit.js';

const hallRoom = (ctx, g, entries) => {
	shell(ctx, g, '#5c3b3b', null, '#4a2f3f', 'plaster');
	ctx.box(7.8, 0.45, 2.0, ctx.mat('#6b4a34', { tex: 'planks' }), 0, 0, -1.9, g, 0.06);
	ctx.box(
		7.8,
		0.12,
		0.1,
		ctx.mat('#ffcf87', { emissive: C('#ffcf87'), emissiveIntensity: 0.6 }),
		0,
		0.33,
		-0.88,
		g,
		0.02
	);
	[-3.7, 3.7].forEach((x) => ctx.box(0.5, 3.2, 0.3, ctx.mat('#8c2f36'), x, 0, -2.8, g, 0.08));
	const main = entries[0];
	if (main) {
		const ig = itemGroup(g, main);
		ctx.box(3.6, 2.1, 0.08, ctx.mat('#1f2333'), 0.2, 0.85, -2.93, ig, 0.03);
		glowPlane(3.4, 1.9, slideTex(main.title, main.label), ig, 0.2, 1.9, -2.88);
		ctx.box(0.55, 1.05, 0.45, ctx.mat('#6b4a34', { tex: 'planks' }), 2.4, 0.45, -1.7, ig, 0.05);
		ctx.cyl(0.01, 0.01, 0.25, ctx.mat('#2f3346'), 2.35, 1.5, -1.6, ig, 4);
	}
	entries.slice(1, 6).forEach((e, i) => {
		const ig = itemGroup(g, e),
			z = -1.6 + i * 1.15;
		ctx.box(0.07, 1.1, 0.8, ctx.mat('#1f2333'), -3.93, 1.0, z, ig, 0.02);
		basicPlane(0.72, 1.0, slideTex(e.title, e.label), ig, -3.885, 1.55, z, Math.PI / 2);
	});
	const seat = ctx.mat('#b0463c');
	for (let r = 0; r < 3; r++) {
		const z = 0.6 + r * 0.85;
		if (r) ctx.box(5.9, 0.08 * r, 0.8, ctx.mat('#4a2a2a'), 0.3, 0, z, g, 0.02);
		for (let c = 0; c < 7; c++) {
			const x = -2.7 + c * 0.85 + 0.3;
			ctx.box(0.62, 0.38, 0.55, seat, x, 0.08 * r, z, g, 0.08);
			ctx.box(0.62, 0.5, 0.12, seat, x, 0.08 * r + 0.3, z + 0.24, g, 0.05);
		}
	}
	const sp = new SpotLight(C('#fff1d6'), 38, 16, 0.42, 0.6, 1.5);
	sp.position.set(1.5, 4.8, 3);
	sp.target.position.set(0.6, 0.6, -1.9);
	g.add(sp, sp.target);
	lampLight(g, 0, 2.5, -1.5, 0.6, 6);
};

export { hallRoom };
