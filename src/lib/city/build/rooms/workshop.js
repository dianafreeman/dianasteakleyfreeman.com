import { BoxGeometry, ConeGeometry, DoubleSide, Mesh } from '../../core/three.js';
import { glowPlane, screenTex, skylineTex } from './textures.js';
import { itemGroup, lampLight, shell } from './kit.js';

const workshopRoom = (ctx, g, entries) => {
	shell(ctx, g, '#9a9aa2', 'paving', '#b7695a', 'brick');
	ctx.box(5.4, 2.1, 0.08, ctx.mat('#2f3346'), 0.6, 0.65, -2.95, g, 0.03);
	glowPlane(5.2, 1.9, skylineTex(), g, 0.6, 1.7, -2.9);
	for (let i = 1; i < 6; i++)
		ctx.box(0.05, 1.9, 0.05, ctx.mat('#2f3346'), 0.6 - 2.6 + (i * 5.2) / 6, 0.75, -2.88, g, 0.01);
	ctx.box(5.2, 0.05, 0.05, ctx.mat('#2f3346'), 0.6, 1.65, -2.88, g, 0.01);
	ctx.box(0.08, 1.4, 2.4, ctx.mat('#d9c4a6'), -3.93, 1.0, 0.6, g, 0.02);
	for (let i = 0; i < 9; i++)
		ctx.box(
			0.08,
			0.12 + ctx.rnd() * 0.3,
			0.06 + ctx.rnd() * 0.12,
			ctx.mat(ctx.pick(['#c9583e', '#3c6fb4', '#2f3346', '#e8b04d'])),
			-3.86,
			1.2 + (i % 3) * 0.4,
			-0.3 + Math.floor(i / 3) * 0.7 + ctx.rnd() * 0.2,
			g,
			0.02
		);
	ctx.box(0.7, 2.1, 0.7, ctx.mat('#2a2d38'), -3.45, 0, -2.45, g, 0.05);
	for (let i = 0; i < 7; i++) {
		const led = new Mesh(
			new BoxGeometry(0.05, 0.03, 0.02),
			ctx.glowMat(i % 3 ? '#7fd1c7' : '#ffcf87', 2)
		);
		led.position.set(-3.6 + (i % 2) * 0.2, 0.4 + i * 0.24, -2.09);
		g.add(led);
		g.userData.leds = (g.userData.leds || []).concat(led);
	}
	const list = entries.slice(0, 6),
		cols = [-1.9, 0.6, 3.1],
		rows = [-1.3, 1.5];
	list.forEach((e, i) => {
		const ig = itemGroup(g, e),
			x = cols[i % 3],
			z = rows[Math.floor(i / 3)];
		ctx.box(2.0, 0.08, 0.9, ctx.mat('#a07a56', { tex: 'planks' }), x, 0.85, z, ig, 0.03);
		[
			[-0.9, -0.38],
			[0.9, -0.38],
			[-0.9, 0.38],
			[0.9, 0.38]
		].forEach(([dx, dz]) =>
			ctx.box(0.06, 0.85, 0.06, ctx.mat('#2f3346'), x + dx, 0, z + dz, ig, 0.01)
		);
		ctx.box(0.82, 0.52, 0.06, ctx.mat('#1f2333'), x, 1.05, z - 0.25, ig, 0.03);
		ctx.box(0.08, 0.14, 0.08, ctx.mat('#1f2333'), x, 0.93, z - 0.25, ig, 0.02);
		ig.userData.screen = glowPlane(0.74, 0.45, screenTex(e.title, i), ig, x, 1.31, z - 0.215);
		ig.userData.color = ['#7fd1c7', '#ffcf87', '#9fb3ff', '#f2a7b8', '#b5e08c', '#ffd9a0'][i % 6];
		ctx.box(0.55, 0.03, 0.2, ctx.mat('#d9d4cc'), x, 0.93, z + 0.12, ig, 0.01);
		ctx.cyl(
			0.05,
			0.05,
			0.12,
			ctx.mat(ctx.pick(['#c9583e', '#f4ede2', '#3c6fb4'])),
			x + 0.7,
			0.93,
			z + 0.1,
			ig,
			12
		);
		ctx.box(0.45, 0.45, 0.45, ctx.mat('#3a3e4c'), x, 0, z + 0.75, ig, 0.08);
		ctx.cyl(0.01, 0.01, 0.9, ctx.mat('#2f3346'), x, 2.6, z, ig, 4);
		const shd = new Mesh(new ConeGeometry(0.22, 0.22, 18, 1, true), ctx.glowMat('#ffe2b0', 0.7));
		shd.material.side = DoubleSide;
		shd.position.set(x, 2.5, z);
		ig.add(shd);
	});
	lampLight(g, -0.5, 2.3, -0.5, 1.0, 7);
	lampLight(g, 2.5, 2.3, 1.2, 0.8, 7);
};

export { workshopRoom };
