import { Group, IcosahedronGeometry, Mesh, PointLight } from '../../core/three.js';
import { C } from '../../core/env.js';
import { glowPlane, skylineTex } from './textures.js';

// Shared pieces of every room. A room builder is (ctx, g, entries): it builds into g at the
// origin, with the open front to +z, from a context whose materials are its own (ctx.own()), and
// lists what can be clicked with itemGroup.
const shell = (ctx, g, floorHex, floorTex, wallHex, wallTex) => {
	ctx.box(
		8.4,
		0.35,
		6.4,
		ctx.mat(floorHex, floorTex ? { tex: floorTex } : {}),
		0,
		-0.35,
		0,
		g,
		0.12
	);
	ctx.box(8.6, 0.25, 6.6, ctx.mat('#3a3442'), 0, -0.6, 0, g, 0.1);
	ctx.box(8.4, 3.3, 0.24, ctx.mat(wallHex, wallTex ? { tex: wallTex } : {}), 0, 0, -3.08, g, 0.08);
	ctx.box(0.24, 3.3, 6.4, ctx.mat(wallHex, wallTex ? { tex: wallTex } : {}), -4.08, 0, 0, g, 0.08);
	ctx.box(8.2, 0.14, 0.06, ctx.mat('#f1ebe2'), 0, 0, -2.94, g, 0.02);
	ctx.box(0.06, 0.14, 6.2, ctx.mat('#f1ebe2'), -3.94, 0, 0, g, 0.02);
};
const windowOnLeft = (ctx, g, z, w = 1.6, h = 1.5, y = 1.0) => {
	ctx.box(0.1, h + 0.16, w + 0.16, ctx.mat('#f1ebe2'), -3.93, y - 0.08, z, g, 0.03);
	glowPlane(w, h, skylineTex(), g, -3.87, y + h / 2, z, Math.PI / 2);
	ctx.box(0.05, h, 0.05, ctx.mat('#f1ebe2'), -3.85, y, z, g, 0.01);
	ctx.box(0.05, 0.05, w, ctx.mat('#f1ebe2'), -3.85, y + h / 2, z, g, 0.01);
};
const plant = (ctx, g, x, z, s = 1) => {
	ctx.cyl(0.18 * s, 0.14 * s, 0.32 * s, ctx.mat('#c9583e'), x, 0, z, g, 16);
	const leaf = ctx.mat('#5f8b6c');
	[
		[0, 0.7, 0, 0.32],
		[0.14, 0.55, 0.1, 0.24],
		[-0.12, 0.6, -0.08, 0.22]
	].forEach(([dx, dy, dz, r]) => {
		const b = new Mesh(new IcosahedronGeometry(r * s, 1), leaf);
		b.position.set(x + dx * s, dy * s, z + dz * s);
		b.castShadow = true;
		g.add(b);
	});
};
// i is how bright the lamp looks for its reach; the light's own intensity (candela) grows with the
// square of the reach, so a lamp that reaches further isn't dimmer over its range.
const lampLight = (g, x, y, z, i = 0.9, dist = 6) => {
	const l = new PointLight(C('#ffcf8f'), i * dist * dist * 0.155, dist, 2);
	l.position.set(x, y, z);
	g.add(l);
	return l;
};
// An item that can be clicked, built into its own group under the room's g and listed in
// g.userData.items as { data, g }.
const itemGroup = (g, data) => {
	const ig = new Group();
	ig.userData.item = data;
	g.add(ig);
	(g.userData.items ??= []).push({ data, g: ig });
	return ig;
};

export { shell, windowOnLeft, plant, lampLight, itemGroup };
