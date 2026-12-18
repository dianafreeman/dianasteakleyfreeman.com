// The small shapes the buildings and the scenery are made from (the handoff's toyParts.js): plain
// parts, placed by a matrix, that assemble merges into one mesh per material. Added for the city:
// a part marked hinge is kept out of the merge and hung on its own group named 'door', so the
// city can swing a place's door open.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ---------- Parts: plain data, merged into meshes at the end ---------- */

export const part = (
	geometry,
	material,
	{
		x = 0,
		y = 0,
		z = 0,
		rx = 0,
		ry = 0,
		rz = 0,
		scale = [1, 1, 1],
		solid = true,
		hinge = false
	} = {}
) => {
	const matrix = new THREE.Matrix4().compose(
		new THREE.Vector3(x, y, z),
		new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
		new THREE.Vector3(...scale)
	);
	const flat = geometry.index ? geometry.toNonIndexed() : geometry;
	return { geometry: flat.applyMatrix4(matrix), material, solid, hinge };
};

export const placeAt = (parts, x = 0, y = 0, z = 0, ry = 0) => {
	const matrix = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
	parts.forEach(({ geometry }) => geometry.applyMatrix4(matrix));
	return parts;
};

// Detail by size. The handoff drew every rounded box with 4 segments on each rounded edge (972
// triangles: the geometry doubles the count inside), every cylinder with 28 sides and every ball
// with 24 by 16, down to window frames, bulbs and knobs a few pixels across, which put ten times
// the triangles of the old city on screen. On the board a kit unit is some fifteen pixels, so a
// rounding under a pixel is a plain box (12 triangles), a small one gets one segment and the rest
// two; a small cylinder or ball gets fewer sides. Shapes and sizes are the handoff's.
const boxGeometry = (w, h, d, r) =>
	r < 0.06 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, r < 0.14 ? 1 : 2, r);
const sides = (r) => (r < 0.08 ? 8 : r < 0.25 ? 12 : r < 0.8 ? 16 : 24);
export const sphereGeometry = (radius) => {
	const s = sides(radius);
	return new THREE.SphereGeometry(radius, s, Math.max(6, Math.round((s * 2) / 3)));
};
export const cylinderGeometry = (top, bottom, h) =>
	new THREE.CylinderGeometry(top, bottom, h, sides(Math.max(top, bottom)));

// For box and cylinder, y is the UNDERSIDE. For ball, y is the center.
export const box = (w, h, d, material, x = 0, y = 0, z = 0, radius = 0.14, rz = 0) => {
	const r = Math.min(radius, Math.min(w, h, d) * 0.48);
	return part(boxGeometry(w, h, d, r), material, {
		x,
		y: y + h / 2,
		z,
		rz
	});
};

export const cylinder = (top, bottom, h, material, x, y, z) =>
	part(cylinderGeometry(top, bottom, h), material, { x, y: y + h / 2, z });

export const ball = (radius, material, x, y, z) =>
	part(sphereGeometry(radius), material, { x, y, z });

export const panel = (w, h, material, x, y, z, ry = 0) =>
	part(new THREE.PlaneGeometry(w, h), material, { x, y, z, ry, solid: false });

const taperParts = (parts, height, amount) =>
	parts.forEach(({ geometry }) => {
		const { position } = geometry.attributes;
		for (let i = 0; i < position.count; i += 1) {
			const k = 1 - (amount * Math.max(0, position.getY(i))) / height;
			position.setX(i, position.getX(i) * k);
			position.setZ(i, position.getZ(i) * k);
		}
	});

// The door: the parts marked hinge, each its own mesh, on a group at the door's left edge, so
// turning the group swings the door open.
const hang = (parts) => {
	const door = new THREE.Group();
	door.name = 'door';
	const bounds = new THREE.Box3();
	parts.forEach(({ geometry }) => {
		geometry.computeBoundingBox();
		bounds.union(geometry.boundingBox);
	});
	door.position.set(bounds.min.x, 0, (bounds.min.z + bounds.max.z) / 2);
	parts.forEach(({ geometry, material }) => {
		const mesh = new THREE.Mesh(
			geometry.translate(-door.position.x, 0, -door.position.z),
			material
		);
		mesh.castShadow = true;
		mesh.receiveShadow = true;
		door.add(mesh);
	});
	return door;
};

export const assemble = (nested, { name, height = 1, taper = 0, isHalo = () => false }) => {
	const all = nested.flat(Infinity);
	if (taper) taperParts(all, height, taper);
	const parts = all.filter((p) => !p.hinge);

	const batches = parts.reduce((map, { geometry, material, solid }) => {
		const key = `${material.uuid}:${solid}`;
		const batch = map.get(key) ?? { material, solid, geometries: [] };
		batch.geometries.push(geometry);
		return map.set(key, batch);
	}, new Map());

	const group = new THREE.Group();
	group.name = name;
	batches.forEach(({ material, solid, geometries }) => {
		const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
		const halo = isHalo(material);
		mesh.castShadow = solid;
		mesh.receiveShadow = !halo;
		mesh.userData.isHalo = halo;
		group.add(mesh);
		geometries.forEach((geometry) => geometry.dispose());
	});
	const hinged = all.filter((p) => p.hinge);
	if (hinged.length) group.add(hang(hinged));
	return group;
};

/* ---------- Textures and glowing paint ---------- */

export const canvasTexture = (w, h, draw, colorSpace = THREE.SRGBColorSpace) => {
	const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
	draw(canvas.getContext('2d'));
	return Object.assign(new THREE.CanvasTexture(canvas), { colorSpace, anisotropy: 8 });
};

export const prepareText = (ctx, size, font) =>
	Object.assign(ctx, {
		font: `800 ${size}px ${font}`,
		textAlign: 'center',
		textBaseline: 'middle'
	});

export const signTexture = ({ text, w, h, size, spacing, background, color, font }) =>
	canvasTexture(w, h, (ctx) => {
		ctx.fillStyle = background;
		ctx.fillRect(0, 0, w, h);
		prepareText(ctx, size, font).letterSpacing = `${spacing}px`;
		ctx.fillStyle = color;
		ctx.fillText(text, w / 2 + spacing / 2, h / 2 + size * 0.05);
	});

export const emissivePaint = (color, intensity) =>
	new THREE.MeshPhysicalMaterial({
		color,
		emissive: color,
		emissiveIntensity: intensity,
		roughness: 0.4,
		clearcoat: 0.3,
		clearcoatRoughness: 0.5
	});

// The amber of a lit window
export const paneTexture = () =>
	canvasTexture(128, 128, (ctx) => {
		const gradient = ctx.createRadialGradient(64, 78, 4, 64, 70, 86);
		[
			[0, '#ffe09a'],
			[0.4, '#ffb548'],
			[1, '#e8731c']
		].forEach(([at, c]) => gradient.addColorStop(at, c));
		ctx.fillStyle = gradient;
		ctx.fillRect(0, 0, 128, 128);
	});

export const paneMaterial = (intensity, map = null) =>
	new THREE.MeshStandardMaterial({
		color: '#5a3210',
		emissive: map ? '#ffffff' : '#ffab3d',
		emissiveMap: map,
		emissiveIntensity: intensity,
		roughness: 0.5
	});
