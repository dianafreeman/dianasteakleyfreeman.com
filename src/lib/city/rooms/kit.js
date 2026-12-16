import { THREE } from '../core/three.js';
import { C, rnd } from '../core/env.js';
import { TEX, canvasTex, cyl, finishTex, mat, rbox, speckle } from '../core/materials.js';
import { glowPlane, skylineTex } from '../rooms/textures.js';

const shell = (g, floorHex, floorTex, wallHex, wallTex) => {
	rbox(8.4, 0.35, 6.4, mat(floorHex, floorTex ? { tex: floorTex } : {}), 0, -0.35, 0, g, 0.12);
	rbox(8.6, 0.25, 6.6, mat('#3a3442'), 0, -0.6, 0, g, 0.1);
	rbox(8.4, 3.3, 0.24, mat(wallHex, wallTex ? { tex: wallTex } : {}), 0, 0, -3.08, g, 0.08);
	rbox(0.24, 3.3, 6.4, mat(wallHex, wallTex ? { tex: wallTex } : {}), -4.08, 0, 0, g, 0.08);
	rbox(8.2, 0.14, 0.06, mat('#f1ebe2'), 0, 0, -2.94, g, 0.02);
	rbox(0.06, 0.14, 6.2, mat('#f1ebe2'), -3.94, 0, 0, g, 0.02);
};
const windowOnLeft = (g, z, w = 1.6, h = 1.5, y = 1.0) => {
	rbox(0.1, h + 0.16, w + 0.16, mat('#f1ebe2'), -3.93, y - 0.08, z, g, 0.03);
	glowPlane(w, h, skylineTex, g, -3.87, y + h / 2, z, Math.PI / 2);
	rbox(0.05, h, 0.05, mat('#f1ebe2'), -3.85, y, z, g, 0.01);
	rbox(0.05, 0.05, w, mat('#f1ebe2'), -3.85, y + h / 2, z, g, 0.01);
};
const plant = (g, x, z, s = 1) => {
	cyl(0.18 * s, 0.14 * s, 0.32 * s, mat('#c9583e'), x, 0, z, g, 16);
	const leaf = mat('#5f8b6c');
	[
		[0, 0.7, 0, 0.32],
		[0.14, 0.55, 0.1, 0.24],
		[-0.12, 0.6, -0.08, 0.22]
	].forEach(([dx, dy, dz, r]) => {
		const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), leaf);
		b.position.set(x + dx * s, dy * s, z + dz * s);
		b.castShadow = true;
		g.add(b);
	});
};
// i is how bright the lamp looks for its reach; the light's own intensity (candela) grows with the
// square of the reach, so a lamp that reaches further isn't dimmer over its range.
const lampLight = (g, x, y, z, i = 0.9, dist = 6) => {
	const l = new THREE.PointLight(C('#ffcf8f'), i * dist * dist * 0.155, dist, 2);
	l.position.set(x, y, z);
	g.add(l);
	return l;
};
const roomCtx = { items: [] };
const itemGroup = (g, data) => {
	const ig = new THREE.Group();
	ig.userData.item = data;
	g.add(ig);
	roomCtx.items.push({ data, g: ig });
	return ig;
};
// Inside a room everything takes shadows, and everything but flat pictures casts them.
const roomShadows = (g) =>
	g.traverse((o) => {
		if (!o.isMesh) return;
		o.receiveShadow = true;
		if (o.geometry.type !== 'PlaneGeometry') o.castShadow = true;
	});

TEX.planks = (() => {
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
	return finishTex({
		map: canvasTex(draw(false)),
		bump: canvasTex(draw(true), 512, false),
		rep: 0.45,
		bs: 0.01
	});
})();
TEX.plaster = (() => {
	const t = {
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
			speckle(g2, S, 3000, 0.04);
		}),
		bump: null,
		rep: 0.4,
		bs: 0
	};
	return finishTex(t);
})();

export { shell, windowOnLeft, plant, lampLight, roomCtx, itemGroup, roomShadows };
