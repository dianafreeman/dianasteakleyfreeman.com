import { THREE } from '../core/three.js';
import { V } from '../core/env.js';
import { parts } from '../core/parts.js';
import { glowMat, mat, rbox, sceneryMats } from '../core/materials.js';
import { SANS, labelTex, plaque } from '../core/labels.js';
import { scenery } from '../city/scenery.js';

// The L runs as a closed loop: Lake St (beside the river), Michigan Av, Cermak Rd, and the edge road beside
// the South Branch, so it circles downtown and the blocks with City Hall and the Library. Corners are quarter curves so the cars can bend around them.
const DECK_Y = 1.7,
	LZ = -2.2,
	LOOP = { x0: -11.85, x1: 3.0, z0: LZ, z1: 11.85 },
	CURVE_R = 1.2;
const roundedLoop = ({ x0, x1, z0, z1 }, r, n = 12) => {
	const pts = [],
		arc = (cx, cz, a0) => {
			for (let i = 0; i <= n; i++) {
				const a = a0 + (i / n) * (Math.PI / 2);
				pts.push(V(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r));
			}
		};
	arc(x1 - r, z0 + r, -Math.PI / 2);
	arc(x1 - r, z1 - r, 0);
	arc(x0 + r, z1 - r, Math.PI / 2);
	arc(x0 + r, z0 + r, Math.PI);
	return pts;
};
const lpath = roundedLoop(LOOP, CURVE_R);
// One line leaves the loop's northwest corner and runs north along the branch, over the river, to the edge.
const spur = [V(LOOP.x0, 0, LOOP.z0 + CURVE_R), V(LOOP.x0, 0, -12.4)];
// The two stations sit on opposite sides of the loop and at opposite ends: State/Lake at the east
// end of Lake, Cermak at the west end of Cermak, each just short of the corner's curve (a platform
// is 2.9 long). entrance is the side of the platform its street-level entrance stands on (-1 west,
// 1 east), or 0 for none. Pillar spots are kept so a driven car can bump into them.
const END = CURVE_R + 1.6;
const STATIONS = [
	{ name: 'State/Lake', x: LOOP.x1 - END, z: LOOP.z0, entrance: -1 },
	{ name: 'Cermak', x: LOOP.x0 + END, z: LOOP.z1, entrance: 0 }
];
const pillars = [];
{
	const steel = mat('#141518'),
		steelD = mat('#101114'),
		rail = mat('#2a2c31', { metalness: 0.6, roughness: 0.35 }),
		tie = mat('#121113');
	const W = 0.95,
		gy = DECK_Y - 0.3;
	// Each piece of the loop, with its direction (ang, as used for rotation.y) and the sideways normal.
	const toPieces = (pts, closed) =>
		(closed ? pts : pts.slice(0, -1)).map((a, i) => {
			const b = pts[(i + 1) % pts.length],
				len = a.distanceTo(b),
				dx = (b.x - a.x) / len,
				dz = (b.z - a.z) / len;
			return { a, b, len, mid: a.clone().lerp(b, 0.5), ang: Math.atan2(-dz, dx), n: V(-dz, 0, dx) };
		});
	const tracks = [toPieces(lpath, true), toPieces(spur, false)],
		pieces = tracks.flat();
	const RIVER = { z0: -4.7, z1: -3.3 };
	const beam = (piece, o, w, h, y, m, r) => {
		const p = piece.mid.clone().addScaledVector(piece.n, o);
		rbox(piece.len + 0.02, h, w, m, p.x, y, p.z, scenery, r, true).rotation.y = piece.ang;
	};
	pieces.forEach((pc) => {
		[-W / 2, W / 2].forEach((o) => beam(pc, o, 0.07, 0.32, gy, steel, 0.015));
		[-0.22, 0.22].forEach((o) => beam(pc, o, 0.05, 0.05, DECK_Y + 0.05, rail, 0.01));
	});
	// Walk the loop at fixed spacing for ties and ribs.
	const along = (step, start, fn) =>
		tracks.forEach((pieces) => {
			let next = start,
				done = 0;
			pieces.forEach((pc) => {
				for (; next < done + pc.len; next += step)
					fn(pc, pc.a.clone().lerp(pc.b, (next - done) / pc.len));
				done += pc.len;
			});
		});
	const ribGeo = new THREE.BoxGeometry(0.05, 0.3, 0.05),
		tieGeo = new THREE.BoxGeometry(0.9, 0.05, 0.1),
		brace = new THREE.BoxGeometry(0.05, 1.0, 0.05);
	const ribs = [],
		ties = [];
	along(0.16, 0.05, (pc, p) =>
		ties.push({ p: V(p.x, DECK_Y + 0.025, p.z), ry: pc.ang + Math.PI / 2 })
	);
	along(0.42, 0.2, (pc, p) =>
		[-1, 1].forEach((sd) =>
			ribs.push(
				p
					.clone()
					.addScaledVector(pc.n, sd * (W / 2 + 0.045))
					.setY(gy + 0.16)
			)
		)
	);
	// Pillar pairs with a cross beam and braces, along the straight legs only.
	pieces
		.filter((pc) => pc.len > 0.5)
		.forEach((pc) => {
			for (let t = 0.6; t < pc.len - 0.3; t += 1.9) {
				const g = new THREE.Group(),
					p = pc.a.clone().lerp(pc.b, t / pc.len);
				if (p.z > RIVER.z0 && p.z < RIVER.z1) continue;
				g.position.set(p.x, 0, p.z);
				g.rotation.y = pc.ang + Math.PI / 2;
				scenery.add(g);
				[-0.5, 0.5].forEach((o) => {
					rbox(0.13, gy, 0.13, steelD, o, 0, 0, g, 0.02, true);
					pillars.push(p.clone().addScaledVector(pc.n, -o));
				});
				rbox(1.2, 0.14, 0.16, steelD, 0, gy - 0.14, 0, g, 0.02, true);
				[1, -1].forEach((sg) => {
					const m = new THREE.Mesh(brace, steelD);
					m.position.set(0, gy * 0.55, 0);
					m.rotation.z = sg * 0.72;
					m.scale.y = 1.25;
					m.castShadow = true;
					g.add(m);
				});
			}
		});
	const ribIM = new THREE.InstancedMesh(ribGeo, steelD, ribs.length),
		tieIM = new THREE.InstancedMesh(tieGeo, tie, ties.length),
		mtx = new THREE.Matrix4(),
		q = new THREE.Quaternion();
	ribs.forEach((p, k) => {
		mtx.makeTranslation(p.x, p.y, p.z);
		ribIM.setMatrixAt(k, mtx);
	});
	ties.forEach((t, k) => {
		q.setFromEuler(new THREE.Euler(0, t.ry, 0));
		mtx.compose(t.p, q, V(1, 1, 1));
		tieIM.setMatrixAt(k, mtx);
	});
	ribIM.castShadow = tieIM.castShadow = true;
	scenery.add(ribIM, tieIM);
	// The L is painted black: keep it out of the cool tint that makes other scenery recede.
	[steel, steelD, rail].forEach((m) => sceneryMats.delete(m));
	const plat = mat('#8c8780'),
		canopy = mat('#3e4943');
	const station = (SX, Z, name, entrance) => {
		const tex = labelTex(512, 112, (g2, W, H) => {
			g2.fillStyle = '#15171c';
			g2.fillRect(0, 0, W, H);
			['#c60c30', '#62361b', '#009b3a', '#f9461c', '#e27ea6', '#522398'].forEach((col, i) => {
				g2.fillStyle = col;
				g2.fillRect(20 + i * 30, 14, 24, 16);
			});
			g2.fillStyle = '#ffffff';
			g2.font = `700 52px ${SANS}`;
			g2.textBaseline = 'alphabetic';
			g2.textAlign = 'left';
			g2.fillText(name, 20, 90);
		});
		[Z + 0.75, Z - 0.75].forEach((z) => {
			const out = z > Z ? 1 : -1;
			rbox(2.8, 0.12, 0.55, plat, SX, DECK_Y - 0.06, z, scenery, 0.03, true);
			[SX - 1.1, SX, SX + 1.1].forEach((x) =>
				rbox(0.06, 0.72, 0.06, canopy, x, DECK_Y + 0.06, z + out * 0.18, scenery, 0.01, true)
			);
			const roof = rbox(2.9, 0.06, 0.62, canopy, SX, DECK_Y + 0.78, z, scenery, 0.02, true);
			roof.rotation.x = -out * 0.12;
			rbox(2.8, 0.22, 0.03, mat('#8a8f9f'), SX, DECK_Y + 0.06, z + out * 0.27, scenery, 0.01, true);
			[SX - 0.62, SX + 0.62].forEach((x) => {
				rbox(0.74, 0.17, 0.03, mat('#15171c'), x, DECK_Y + 0.5, z, scenery, 0.01);
				[1, -1].forEach((sd) =>
					plaque(
						parts,
						tex,
						0.7,
						0.152,
						x,
						DECK_Y + 0.585,
						z + sd * 0.017,
						1.0,
						sd > 0 ? 0 : Math.PI
					)
				);
				[-0.3, 0.3].forEach((dx) =>
					rbox(0.015, 0.13, 0.015, mat('#2f3346'), x + dx, DECK_Y + 0.66, z, parts, 0.005)
				);
			});
		});
		if (!entrance) return;
		// Street-level entrance tower with the L sign, beside the platform on the entrance's side.
		const ex = SX + entrance * 1.85,
			ez = Z - 0.85;
		rbox(0.7, DECK_Y + 0.6, 0.7, mat('#4f5c55'), ex, 0.14, ez, scenery, 0.04, true);
		rbox(0.5, 0.42, 0.04, glowMat('#ffe8c4', 0.35), ex, 0.3, ez + 0.36, scenery, 0.01);
		rbox(0.08, 0.5, 0.36, mat('#15171c'), ex + entrance * 0.4, 1.1, ez + 0.25, parts, 0.02);
		const lTex = labelTex(256, 360, (g2, W, H) => {
			g2.fillStyle = '#15171c';
			g2.fillRect(0, 0, W, H);
			g2.fillStyle = '#c60c30';
			g2.fillRect(0, 0, W, 40);
			g2.fillStyle = '#fff';
			g2.font = `800 150px ${SANS}`;
			g2.textAlign = 'center';
			g2.textBaseline = 'middle';
			g2.fillText('L', W / 2, 160);
			g2.font = `700 34px ${SANS}`;
			g2.fillText(name, W / 2, 300);
		});
		[1, -1].forEach((sd) =>
			plaque(
				parts,
				lTex,
				0.34,
				0.48,
				ex + entrance * 0.4 + sd * 0.042,
				1.35,
				ez + 0.25,
				1.0,
				(sd * Math.PI) / 2
			)
		);
	};
	STATIONS.forEach((st) => station(st.x, st.z, st.name, st.entrance));
}

export { DECK_Y, LZ, LOOP, lpath, STATIONS, pillars };
