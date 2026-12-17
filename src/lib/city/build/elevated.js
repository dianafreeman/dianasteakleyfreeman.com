import { BoxGeometry, Group, Mesh } from '../core/three.js';
import { V } from '../core/env.js';
import { SANS, labelTex, plaque } from '../core/labels.js';
import { L } from '../plan.js';

// The pieces of the L: the elevated track and its stations. world/elevated.js lays the track
// along the loop from these (girders and pillar pairs piece by piece, ties and ribs instanced);
// track(ctx, options) builds one straight length of it at the origin, running along x, for a
// look at it on its own. station(ctx, options) builds a station at the origin: a platform each
// side of the track with a canopy and name boards, and with entrance (-1 west, 1 east) a
// street-level entrance tower with the L sign on that side. The L is painted black, so its steel
// is not marked scenery (it keeps out of the tint that makes other scenery recede).
const W = 0.95, // the track's width between its girders
	TIE = [0.9, 0.05, 0.1],
	RIB = [0.05, 0.3, 0.05],
	TIE_STEP = 0.16,
	RIB_STEP = 0.42,
	PILLAR_STEP = 1.9;
const lMats = (ctx) =>
	ctx.once('L', (c) => ({
		steel: c.mat('#141518'),
		steelD: c.mat('#101114'),
		rail: c.mat('#2a2c31', { metalness: 0.6, roughness: 0.35 }),
		tie: c.mat('#121113'),
		plat: c.mat('#8c8780'),
		canopy: c.mat('#3e4943'),
		board: c.mat('#15171c'),
		post: c.mat('#2f3346')
	}));
// The girders and rails of one straight piece of track: piece is { mid, len, ang, n } (its
// center, length, direction as rotation.y, and sideways normal), as world/elevated.js cuts the
// loop into.
const girders = (ctx, parent, piece, deckY) => {
	const m = lMats(ctx),
		gy = deckY - 0.3;
	const beam = (o, w, h, y, mat, r) => {
		const p = piece.mid.clone().addScaledVector(piece.n, o);
		ctx.box(piece.len + 0.02, h, w, mat, p.x, y, p.z, parent, r).rotation.y = piece.ang;
	};
	[-W / 2, W / 2].forEach((o) => beam(o, 0.07, 0.32, gy, m.steel, 0.015));
	[-0.22, 0.22].forEach((o) => beam(o, 0.05, 0.05, deckY + 0.05, m.rail, 0.01));
};
// A pair of pillars with a cross beam and braces, at the origin, the track running along z.
const pillarPair = (ctx, deckY) => {
	const { steelD } = lMats(ctx),
		gy = deckY - 0.3,
		pg = new Group(),
		brace = new BoxGeometry(0.05, 1.0, 0.05);
	[-0.5, 0.5].forEach((o) => ctx.box(0.13, gy, 0.13, steelD, o, 0, 0, pg, 0.02));
	ctx.box(1.2, 0.14, 0.16, steelD, 0, gy - 0.14, 0, pg, 0.02);
	[1, -1].forEach((sg) => {
		const m = new Mesh(brace, steelD);
		m.position.set(0, gy * 0.55, 0);
		m.rotation.z = sg * 0.72;
		m.scale.y = 1.25;
		m.castShadow = true;
		pg.add(m);
	});
	return pg;
};
const track = (ctx, { len = 3.8, pillars = 2, deckY = L.deckY } = {}) => {
	const g = new Group(),
		m = lMats(ctx),
		gy = deckY - 0.3;
	girders(ctx, g, { mid: V(0, 0, 0), len, ang: 0, n: V(0, 0, 1) }, deckY);
	const tieGeo = new BoxGeometry(...TIE),
		ribGeo = new BoxGeometry(...RIB);
	for (let x = -len / 2 + 0.05; x < len / 2; x += TIE_STEP) {
		const t = new Mesh(tieGeo, m.tie);
		t.position.set(x, deckY + 0.025, 0);
		t.rotation.y = Math.PI / 2;
		t.castShadow = true;
		g.add(t);
	}
	for (let x = -len / 2 + 0.2; x < len / 2; x += RIB_STEP)
		[-1, 1].forEach((sd) => {
			const r = new Mesh(ribGeo, m.steelD);
			r.position.set(x, gy + 0.16, sd * (W / 2 + 0.045));
			r.castShadow = true;
			g.add(r);
		});
	for (let i = 0; i < pillars; i++) {
		const pg = pillarPair(ctx, deckY);
		pg.position.x = (i - (pillars - 1) / 2) * PILLAR_STEP;
		pg.rotation.y = Math.PI / 2;
		g.add(pg);
	}
	return g;
};
const station = (ctx, { name = 'State/Lake', entrance = -1, deckY = L.deckY } = {}) => {
	const g = new Group(),
		m = lMats(ctx);
	g.userData.base = 0.14; // the entrance tower stands on the board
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
	[0.75, -0.75].forEach((z) => {
		const out = z > 0 ? 1 : -1;
		ctx.box(2.8, 0.12, 0.55, m.plat, 0, deckY - 0.06, z, g, 0.03, true);
		[-1.1, 0, 1.1].forEach((x) =>
			ctx.box(0.06, 0.72, 0.06, m.canopy, x, deckY + 0.06, z + out * 0.18, g, 0.01, true)
		);
		const roof = ctx.box(2.9, 0.06, 0.62, m.canopy, 0, deckY + 0.78, z, g, 0.02, true);
		roof.rotation.x = -out * 0.12;
		ctx.box(2.8, 0.22, 0.03, ctx.mat('#8a8f9f'), 0, deckY + 0.06, z + out * 0.27, g, 0.01, true);
		[-0.62, 0.62].forEach((x) => {
			ctx.box(0.74, 0.17, 0.03, m.board, x, deckY + 0.5, z, g, 0.01);
			[1, -1].forEach((sd) =>
				plaque(g, tex, 0.7, 0.152, x, deckY + 0.585, z + sd * 0.017, 1.0, sd > 0 ? 0 : Math.PI)
			);
			[-0.3, 0.3].forEach((dx) =>
				ctx.box(0.015, 0.13, 0.015, m.post, x + dx, deckY + 0.66, z, g, 0.005)
			);
		});
	});
	if (!entrance) return g;
	const ex = entrance * 1.85,
		ez = -0.85;
	ctx.box(0.7, deckY + 0.6, 0.7, ctx.mat('#4f5c55'), ex, 0.14, ez, g, 0.04, true);
	ctx.box(0.5, 0.42, 0.04, ctx.glowMat('#ffe8c4', 0.35), ex, 0.3, ez + 0.36, g, 0.01);
	ctx.box(0.08, 0.5, 0.36, m.board, ex + entrance * 0.4, 1.1, ez + 0.25, g, 0.02);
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
			g,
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
	return g;
};

export { W, TIE, RIB, TIE_STEP, RIB_STEP, PILLAR_STEP, lMats, girders, pillarPair, track, station };
