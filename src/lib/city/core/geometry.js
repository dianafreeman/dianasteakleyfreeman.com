import { BoxGeometry, CylinderGeometry, Mesh, RoundedBoxGeometry } from '../core/three.js';

// Box and cylinder meshes, the pieces everything in the city is built from. A context
// (core/context.js) wraps these with its own geometry cache; builders call ctx.box and ctx.cyl.

// Texture coordinates from world position (times the texture's repeat), on whichever face the
// normal points along, so a texture keeps its scale on a box of any size.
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
// Small pieces get a single bevel instead of a two-step curve: a third of the triangles, and at
// their size on screen the difference doesn't show.
const cornerSteps = (w, h, d) => (Math.min(w, h, d) >= 0.5 ? 2 : 1);
// Edges are only slightly softened, as on a cut and sanded architect's model: half the radius
// each call asks for, between 0.012 and 0.03. Pieces thinner than 0.06 (piers, courses, thin
// trim) are plain boxes: rounding can't be seen at that size, and a box is a fraction of the
// triangles. Geometries are cached by size, so equal boxes share one.
const rgeo = (cache, w, h, d, r) => {
	const k = [w, h, d, r].map((n) => n.toFixed(2)).join('|');
	if (!cache.has(k))
		cache.set(
			k,
			worldUV(
				Math.min(w, h, d) < 0.06
					? new BoxGeometry(w, h, d)
					: new RoundedBoxGeometry(
							w,
							h,
							d,
							cornerSteps(w, h, d),
							Math.min(Math.min(Math.max(r * 0.5, 0.012), 0.03), w / 2.2, h / 2.2, d / 2.2)
						)
			)
		);
	return cache.get(k);
};
// A box w × h × d of material m standing on y (its bottom), centered on x and z, in parent.
const box = (cache, w, h, d, m, x, y, z, parent, r = 0.07) => {
	const mesh = new Mesh(rgeo(cache, w, h, d, r), m);
	mesh.position.set(x, y + h / 2, z);
	mesh.castShadow = mesh.receiveShadow = true;
	parent.add(mesh);
	return mesh;
};
// A cylinder, radius rt at the top and rb at the bottom, standing on y.
const cyl = (rt, rb, h, m, x, y, z, parent, seg = 16) => {
	const mesh = new Mesh(new CylinderGeometry(rt, rb, h, seg), m);
	mesh.position.set(x, y + h / 2, z);
	mesh.castShadow = mesh.receiveShadow = true;
	parent.add(mesh);
	return mesh;
};

export { worldUV, rgeo, box, cyl };
