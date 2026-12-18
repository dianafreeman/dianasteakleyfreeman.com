// The finished toy buildings, from the city-buildings handoff: the six places, the ordinary
// buildings, Sears Tower and Hancock. Their shapes, sizes and colors are the approved design;
// world/places.js and world/blocks.js place them, and the stories show them on their own.
//
//   const kit = await createBuildingKit();
//   const theatre = kit.place('theatre');
//   scene.add(theatre);
//
// Every building stands on y = 0, is centered on x and z, and has its front door facing +z, with
// a door 2.1 units tall (the city scales them, BUILDING_SCALE in plan.js). Parts that share a
// material are merged (build/parts.js), so each building is only a handful of draw calls. Added
// for the city: a place's door panel hangs on its own group, named 'door', so the city can swing it open; the
// theatre's bulbs cycle through three materials so they can chase, and its blade's material is
// named 'blade' so it can flicker (userData.flash); the signs' words are the kit's labels option;
// and each place's group says where its door is and how high its name tag goes (userData.door,
// userData.top).

import * as THREE from 'three';
import { colors, paint, places } from '../theme.js';
import {
	assemble,
	ball,
	box,
	canvasTexture,
	cylinder,
	emissivePaint,
	panel,
	paneMaterial,
	paneTexture,
	part,
	placeAt,
	prepareText,
	signTexture
} from './parts.js';

const SIDE = Math.PI / 2; // turns a front-facing part to face +x
const CORNERS = [
	[-1, -1],
	[1, -1],
	[1, 1],
	[-1, 1]
];

const accents = {
	navy: '#30486f',
	brass: '#B98432',
	terracotta: '#A34E34',
	brick: '#70362e',
	signCream: '#efe3cb',
	barrel: '#7c5940'
};

/* ---------- Shapes of the buildings' own ---------- */

const archShape = (w, h) => {
	const shape = new THREE.Shape();
	shape.moveTo(-w / 2, 0);
	shape.lineTo(w / 2, 0);
	shape.lineTo(w / 2, h - w / 2);
	shape.absarc(0, h - w / 2, w / 2, 0, Math.PI, false);
	shape.lineTo(-w / 2, 0);
	return shape;
};

const extrude = (shape, depth, bevel) =>
	new THREE.ExtrudeGeometry(shape, {
		depth,
		bevelEnabled: true,
		bevelSize: bevel,
		bevelThickness: bevel,
		bevelSegments: 4,
		curveSegments: 28
	});

/* ---------- Textures and glowing materials ---------- */

const haloTexture = () =>
	canvasTexture(
		128,
		128,
		(ctx) => {
			const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
			[
				[0, 1],
				[0.25, 0.62],
				[0.5, 0.27],
				[0.75, 0.07],
				[1, 0]
			].forEach(([at, a]) => gradient.addColorStop(at, `rgba(255,255,255,${a})`));
			ctx.fillStyle = gradient;
			ctx.fillRect(0, 0, 128, 128);
		},
		THREE.NoColorSpace
	);

const bladeTexture = (background, font, word) =>
	canvasTexture(160, 900, (ctx) => {
		ctx.fillStyle = background;
		ctx.fillRect(0, 0, 160, 900);
		prepareText(ctx, 118, font).fillStyle = accents.signCream;
		const step = Math.min(126, 780 / word.length);
		const top = 75 + (756 - step * (word.length - 1)) / 2;
		[...word].forEach((letter, i) => ctx.fillText(letter, 80, top + i * step));
	});

const haloMaterial = (map, opacity) =>
	new THREE.MeshBasicMaterial({
		map,
		color: '#ff8f2e',
		opacity,
		transparent: true,
		blending: THREE.AdditiveBlending,
		depthWrite: false
	});

/* ---------- Shared architecture ---------- */

const roof = (w, h, d, trim, floor) => [
	box(w + 0.5, 0.4, d + 0.5, trim, 0, h - 0.4, 0, 0.16),
	[1, -1].map((s) => box(w + 0.3, 0.85, 0.5, trim, 0, h - 0.1, s * (d / 2 - 0.1), 0.17)),
	[1, -1].map((s) => box(0.5, 0.85, d + 0.3, trim, s * (w / 2 - 0.1), h - 0.1, 0, 0.17)),
	box(w - 0.4, 0.12, d - 0.4, floor, 0, h, 0, 0.05)
];

const shell = ({ w, h, d }, wall, base, radius = 0.28) => [
	box(w, h, d, wall, 0, 0, 0, radius),
	box(w + 0.3, 0.7, d + 0.3, base, 0, -0.1, 0, 0.14)
];

const framedWindow = (m, [x, y, z, ry], w, h, lit) =>
	placeAt(
		[
			box(w, h, 0.08, lit ? m.pane : m.unlit, 0, 0, 0.02, 0.03),
			lit ? panel(w * 2.9, h * 2.5, m.halo, 0, h / 2, 0.05) : [],
			[-1, 1].map((s) => box(0.2, h + 0.2, 0.34, m.cream, (s * w) / 2, -0.1, 0.12, 0.07)),
			box(w + 0.2, 0.2, 0.34, m.cream, 0, h - 0.1, 0.12, 0.07),
			box(w + 0.52, 0.24, 0.56, m.cream, 0, -0.2, 0.2, 0.08), // deep sill
			box(0.1, h, 0.16, m.cream, 0, 0, 0.08, 0.03),
			box(w, 0.1, 0.16, m.cream, 0, h * 0.5, 0.08, 0.03)
		].flat(Infinity),
		x,
		y,
		z,
		ry
	);

const door = (m, x, z, color) => [
	box(1.25, 2.1, 0.3, m.cream, x, 0, z, 0.1),
	Object.assign(box(0.9, 1.8, 0.36, paint(color), x, 0, z + 0.03, 0.08), { hinge: true }),
	box(1.8, 0.25, 1, m.cream, x, -0.14, z + 0.5, 0.08)
];

const sign = (m, text, w, h, x, y, z, background, color) => {
	const pixels = Math.round((1000 * h) / w);
	const size = Math.min(((1000 * h) / w) * 0.7, 1500 / text.length);
	return panel(
		w,
		h,
		m.sign({ text, w: 1000, h: pixels, size, spacing: 4, background, color }),
		x,
		y,
		z
	);
};

// Left (-x) and back (-z) walls. The mockup camera never showed these, so they're
// plain repeats of each building's own windows. Rows are [position, y, width, height, lit].
const leftWindows = (m, w, rows) =>
	rows.map(([z, y, ww, hh, lit]) => framedWindow(m, [-w / 2, y, z, -SIDE], ww, hh, lit));
const backWindows = (m, d, rows) =>
	rows.map(([x, y, ww, hh, lit]) => framedWindow(m, [x, y, -d / 2, Math.PI], ww, hh, lit));

/* ---------- The six places ---------- */

const theatre = (m, { marquee, blade }) => {
	const [w, h, d] = [7.4, 6.6, 5.8];
	const marqueeZ = d / 2 + 1;
	const [bladeX, bladeZ] = [w / 2 + 0.12, d / 2 + 0.85];
	const ink = paint(colors.ink);
	const archFrame = archShape(3, 3.35);
	archFrame.holes.push(new THREE.Path(archShape(2.4, 3).getPoints(32)));
	const bulbs = (count, at) => Array.from({ length: count }, (_, i) => at(i));

	return {
		height: h,
		taper: 0.035,
		door: [0, d / 2 + 0.14],
		top: 9.5,
		parts: [
			box(w, h, d, paint(places.theatre.wall), 0, 0, 0, 0.28),
			box(w + 0.35, 0.9, d + 0.35, m.cream, 0, -0.1, 0, 0.16),
			[
				[-1, 1],
				[1, 1],
				[1, -1]
			].map(([a, b]) =>
				box(0.85, h, 0.85, m.cream, a * (w / 2 - 0.28), 0, b * (d / 2 - 0.28), 0.18)
			),
			roof(w, h, d, m.cream, paint('#85605c')),
			// stepped pediment with a lit globe
			box(3.8, 1, 0.7, m.cream, 0, h + 0.25, d / 2 - 0.05, 0.2),
			box(2.1, 0.75, 0.7, m.cream, 0, h + 1.05, d / 2 - 0.05, 0.2),
			ball(0.34, m.globe, 0, h + 2.05, d / 2 - 0.05),
			// big arched window
			part(extrude(archFrame, 0.32, 0.06), m.cream, { y: 3.02, z: d / 2 }),
			part(extrude(archShape(2.4, 3), 0.03, 0.06), m.archPane, { y: 3.05, z: d / 2 }),
			panel(6, 6, m.halo, 0, 4.6, d / 2 + 0.07),
			[-0.6, 0, 0.6].map((x) => box(0.11, 2.75, 0.16, m.cream, x, 3.1, d / 2 + 0.12, 0.04)),
			box(2.4, 0.12, 0.16, m.cream, 0, 4.6, d / 2 + 0.12, 0.04),
			// windows
			framedWindow(m, [-2.42, 3.6, d / 2, 0], 0.78, 1.5, true),
			framedWindow(m, [2.35, 3.6, d / 2, 0], 0.7, 1.5, false),
			[
				[-1.6, false],
				[0.2, true],
				[1.8, true]
			].map(([z, lit]) => [
				framedWindow(m, [w / 2, 3.5, z, SIDE], 0.95, 1.5, lit),
				framedWindow(m, [w / 2, 1.15, z, SIDE], 0.95, 1.2, !lit)
			]),
			leftWindows(m, w, [
				[-1.6, 3.5, 0.95, 1.5, true],
				[0.2, 3.5, 0.95, 1.5, false],
				[1.8, 3.5, 0.95, 1.5, true]
			]),
			backWindows(m, d, [
				[-2, 3.5, 0.95, 1.5, false],
				[0, 3.5, 0.95, 1.5, true],
				[2, 3.5, 0.95, 1.5, false]
			]),
			// marquee
			box(6.5, 1.25, 2.2, ink, 0, 1.95, marqueeZ, 0.2),
			panel(
				5.5,
				0.86,
				m.sign({
					text: marquee,
					w: 1100,
					h: 172,
					size: 70,
					spacing: 3,
					background: accents.signCream,
					color: colors.ink,
					tint: '#c9c4bd'
				}),
				0,
				2.575,
				marqueeZ + 1.112
			),
			bulbs(13, (i) =>
				[3.18, 1.97].map((y) => ball(0.105, m.bulb[i % 3], -3 + i * 0.5, y, marqueeZ + 1.02))
			),
			bulbs(4, (i) => ball(0.105, m.bulb[i % 3], 3.2, 3.14, marqueeZ + 0.57 - i * 0.45)),
			// entrance
			box(3.2, 1.75, 0.2, m.pane, 0, 0.1, d / 2, 0.05),
			[-1.6, -0.55, 0.55, 1.6].map((x) =>
				box(0.22, 1.85, 0.36, m.cream, x, 0.05, d / 2 + 0.1, 0.07)
			),
			Object.assign(box(0.95, 1.6, 0.2, ink, 0, 0.1, d / 2 + 0.14, 0.06), { hinge: true }),
			Object.assign(ball(0.07, paint(accents.brass, 'gloss'), 0.3, 0.85, d / 2 + 0.28), {
				hinge: true
			}),
			box(4.1, 0.22, 1.3, m.cream, 0, -0.16, d / 2 + 0.6, 0.08),
			// blade sign, facing +x
			box(0.75, 5.9, 1.25, ink, bladeX, 3.05, bladeZ, 0.22),
			box(0.5, 0.35, 1, m.cream, bladeX, 8.9, bladeZ, 0.12),
			panel(0.92, 5.2, m.blade(blade), bladeX + 0.382, 6, bladeZ, SIDE),
			bulbs(12, (i) =>
				[-0.55, 0.55].map((s) =>
					ball(0.075, m.bulb[i % 3], bladeX + 0.36, 3.35 + i * 0.48, bladeZ + s)
				)
			),
			box(1, 0.2, 0.2, ink, bladeX - 0.1, 5, bladeZ - 0.75, 0.05)
		]
	};
};

const workshop = (m, label) => {
	const [w, h, d] = [6.6, 6, 5.8];
	const ink = paint(colors.ink);
	const tower = placeAt(
		[
			CORNERS.map(([a, b]) => box(0.2, 1.1, 0.2, ink, a * 0.7, 0, b * 0.7, 0.05)),
			cylinder(1.15, 1.22, 1.9, paint(accents.barrel), 0, 1.05, 0),
			[1.4, 2.5].map((y) => cylinder(1.24, 1.26, 0.14, ink, 0, y, 0)),
			part(new THREE.ConeGeometry(1.45, 1.1, 32), paint(accents.brass), { y: 3.5 })
		].flat(Infinity),
		-1,
		h + 0.1,
		-0.8
	);

	return {
		height: h,
		taper: 0.035,
		door: [0, d / 2],
		top: h + 4.4,
		parts: [
			shell({ w, h, d }, paint(places.workshop.wall), paint(places.workshop.base)),
			roof(w, h, d, m.cream, paint('#8f6453')),
			sign(m, label, 5.4, 1, 0, 4.95, d / 2 + 0.02, places.workshop.wall, accents.signCream),
			[-2, 0, 2].map((x) => framedWindow(m, [x, 2.8, d / 2, 0], 1.2, 1.3, x !== 0)),
			[-1.5, 1.5].map((z) => framedWindow(m, [w / 2, 2.8, z, SIDE], 1.4, 1.6, z < 0)),
			leftWindows(m, w, [
				[-1.5, 2.8, 1.4, 1.6, false],
				[1.5, 2.8, 1.4, 1.6, true]
			]),
			backWindows(m, d, [
				[-2, 2.8, 1.2, 1.3, true],
				[0, 2.8, 1.2, 1.3, false],
				[2, 2.8, 1.2, 1.3, false]
			]),
			door(m, 0, d / 2, colors.ink),
			tower
		]
	};
};

const archedWindow = (m, x, y, z, w, h) => {
	const frame = archShape(w + 0.5, h + 0.25);
	frame.holes.push(new THREE.Path(archShape(w, h).getPoints(24)));
	return placeAt(
		[
			part(extrude(frame, 0.28, 0.05), m.cream),
			part(extrude(archShape(w, h), 0.04, 0.05), m.archPane),
			panel(w * 2.6, h * 1.9, m.halo, 0, h / 2, 0.07),
			box(0.1, h - 0.1, 0.14, m.cream, 0, 0, 0.12, 0.03)
		],
		x,
		y,
		z
	);
};

const library = (m) => {
	const [w, h, d] = [7.4, 5.2, 5.6];
	const copper = paint(colors.copper);
	const hippedRoof = new THREE.ConeGeometry(1, 2.7, 4).rotateY(Math.PI / 4);

	return {
		height: h,
		door: [0, d / 2 + 0.15],
		top: h + 3.3,
		parts: [
			box(w, h, d, paint(places.library.wall), 0, 0, 0, 0.25),
			box(w + 0.35, 1.3, d + 0.35, m.cream, 0, -0.1, 0, 0.16),
			box(w + 0.7, 0.6, d + 0.7, m.cream, 0, h - 0.3, 0, 0.18),
			part(hippedRoof, m.copperRoof, {
				y: h + 1.6,
				scale: [(w + 0.5) * 0.707, 1, (d + 0.5) * 0.707]
			}),
			CORNERS.map(([a, b]) => [
				box(0.6, 0.5, 0.6, copper, (a * w) / 2, h + 0.2, (b * d) / 2, 0.1),
				ball(0.36, copper, (a * w) / 2, h + 0.95, (b * d) / 2)
			]),
			[-2.3, 0, 2.3].map((x) => archedWindow(m, x, x ? 1.55 : 2.15, d / 2, 1.35, x ? 2.9 : 2.3)),
			[-1.4, 1.4].map((z) => framedWindow(m, [w / 2, 1.9, z, SIDE], 1.3, 2, true)),
			leftWindows(m, w, [
				[-1.4, 1.9, 1.3, 2, true],
				[1.4, 1.9, 1.3, 2, true]
			]),
			backWindows(m, d, [
				[-2.3, 1.9, 1.3, 2, false],
				[0, 1.9, 1.3, 2, true],
				[2.3, 1.9, 1.3, 2, true]
			]),
			door(m, 0, d / 2 + 0.15, colors.copper)
		]
	};
};

const cityHall = (m, label) => {
	const [w, h, d] = [6.6, 5, 5.2];
	return {
		height: h,
		door: [0, d / 2 + 0.1],
		top: h + 1.4,
		parts: [
			box(w, h, d, paint(places.cityHall.wall), 0, 0, 0, 0.2),
			box(w + 1, 0.5, d + 2.2, m.cream, 0, -0.1, 0.5, 0.14),
			box(w - 0.6, 3.2, 0.1, paint('#5c5450'), 0, 0.6, d / 2, 0.04), // shadowed porch wall
			[-2.6, -1.3, 1.3, 2.6].map((x) => cylinder(0.3, 0.36, 3.6, m.cream, x, 0.4, d / 2 + 0.8)),
			door(m, 0, d / 2 + 0.1, accents.navy),
			[-1.95, 1.95].map((x) => box(0.75, 2, 0.2, m.pane, x, 1.1, d / 2 + 0.02, 0.05)),
			box(w + 0.5, 0.75, d + 1.8, m.cream, 0, h - 1, 0.5, 0.18),
			roof(w, h, d, m.cream, paint('#d6bfae')),
			sign(m, label, 3.6, 0.5, 0, h - 0.62, d / 2 + 1.415, accents.signCream, colors.ink),
			box(2, 0.7, 1.6, m.cream, -0.8, h, -0.4, 0.16),
			[-1.2, 1.2].map((z) => framedWindow(m, [w / 2, 1.8, z, SIDE], 1.2, 1.7, z < 0)),
			leftWindows(m, w, [
				[-1.2, 1.8, 1.2, 1.7, false],
				[1.2, 1.8, 1.2, 1.7, true]
			]),
			backWindows(m, d, [
				[-2, 1.8, 1.2, 1.7, true],
				[0, 1.8, 1.2, 1.7, false],
				[2, 1.8, 1.2, 1.7, true]
			])
		]
	};
};

const communityCenter = (m, label) => {
	const [w, h, d] = [6, 4.4, 5];
	return {
		height: h,
		taper: 0.03,
		door: [0, d / 2],
		top: h + 1.2,
		parts: [
			shell({ w, h, d }, paint(places.communityCenter.wall), paint(places.communityCenter.base)),
			roof(w, h, d, m.cream, paint('#a58a5e')),
			[-1.9, 1.9].map((x) => framedWindow(m, [x, 1, d / 2, 0], 1.3, 1.4, true)),
			framedWindow(m, [w / 2, 1.6, 0, SIDE], 2.4, 1.6, true),
			leftWindows(m, w, [[0, 1.6, 2.4, 1.6, true]]),
			backWindows(m, d, [
				[-1.5, 1.6, 1.3, 1.4, false],
				[1.5, 1.6, 1.3, 1.4, true]
			]),
			door(m, 0, d / 2, accents.navy),
			box(5.4, 0.9, 1.3, paint(accents.navy), 0, 2.85, d / 2 + 0.55, 0.18),
			sign(m, label, 4.9, 0.62, 0, 3.3, d / 2 + 1.21, accents.navy, accents.signCream)
		]
	};
};

const home = (m) => {
	const [w, h, d] = [4.4, 5.2, 4.8];
	return {
		height: h,
		door: [-1, d / 2],
		top: h + 1.6,
		parts: [
			shell({ w, h, d }, paint(places.home.wall), paint(places.home.base), 0.26),
			roof(w, h, d, m.cream, paint('#84706a')),
			[-1.1, 1.1].map((x) => framedWindow(m, [x, 3, d / 2, 0], 1.1, 1.4, x < 0)),
			framedWindow(m, [1.1, 0.8, d / 2, 0], 1.2, 1.3, true),
			door(m, -1, d / 2, colors.copper),
			[-1.1, 1.1].map((z) => framedWindow(m, [w / 2, 2.9, z, SIDE], 1.1, 1.4, z > 0)),
			leftWindows(m, w, [
				[-1.1, 2.9, 1.1, 1.4, false],
				[1.1, 2.9, 1.1, 1.4, true]
			]),
			backWindows(m, d, [
				[-1.1, 3, 1.1, 1.4, true],
				[1.1, 3, 1.1, 1.4, false]
			]),
			box(0.8, 1.3, 0.8, paint(accents.brick), 1.2, h, -1, 0.12)
		]
	};
};

const placeBuilders = { home, cityHall, workshop, library, theatre, communityCenter };
export const placeNames = Object.keys(placeBuilders);

/* ---------- Everything that isn't clickable ---------- */

// `seed` picks the wall color and which windows are lit. Same seed, same building, every visit.
const ordinary = (m, { w = 4, h = 7, d = 4, seed = 0 }) => {
	const columns = Math.max(1, Math.round(w / 1.7));
	const sideColumns = Math.max(1, Math.round(d / 1.9));
	const floors = Math.max(1, Math.floor((h - 1) / 2));
	let pattern = seed * 3;
	const isLit = (step) => {
		pattern += step;
		return pattern % 7 < 2;
	};
	const isLitBehind = (floor, i) => (seed * 5 + floor * 3 + i * 4 + 1) % 7 < 2;
	const range = (n) => Array.from({ length: n }, (_, i) => i);

	return {
		height: h,
		taper: 0.03,
		parts: [
			box(w, h, d, paint(colors.ordinary[seed % colors.ordinary.length]), 0, 0, 0, 0.26),
			roof(w, h, d, paint(colors.ordinaryTrim), paint(colors.ordinaryRoof)),
			range(floors).map((floor) => {
				const y = 1 + floor * ((h - 1) / floors);
				const front = range(columns).map((i) => {
					const [lit, x] = [isLit(3), (i - (columns - 1) / 2) * (w / columns)];
					return [
						box(0.8, 1.1, 0.1, lit ? m.pane : m.unlit, x, y, d / 2, 0.04),
						lit ? panel(2.5, 3, m.halo, x, y + 0.55, d / 2 + 0.035) : []
					];
				});
				const side = range(sideColumns).map((i) => {
					const [lit, z] = [isLit(5), (i - (sideColumns - 1) / 2) * (d / sideColumns)];
					return [
						box(0.1, 1.1, 0.8, lit ? m.pane : m.unlit, w / 2, y, z, 0.04),
						lit ? panel(2.5, 3, m.halo, w / 2 + 0.035, y + 0.55, z, SIDE) : []
					];
				});
				const back = range(columns).map((i) => {
					const [lit, x] = [isLitBehind(floor, i), (i - (columns - 1) / 2) * (w / columns)];
					return [
						box(0.8, 1.1, 0.1, lit ? m.pane : m.unlit, x, y, -d / 2, 0.04),
						lit ? panel(2.5, 3, m.halo, x, y + 0.55, -d / 2 - 0.035, Math.PI) : []
					];
				});
				const left = range(sideColumns).map((i) => {
					const [lit, z] = [
						isLitBehind(floor, i + 2),
						(i - (sideColumns - 1) / 2) * (d / sideColumns)
					];
					return [
						box(0.1, 1.1, 0.8, lit ? m.pane : m.unlit, -w / 2, y, z, 0.04),
						lit ? panel(2.5, 3, m.halo, -w / 2 - 0.035, y + 0.55, z, -SIDE) : []
					];
				});
				return [front, side, back, left];
			})
		]
	};
};

const towerWindows = (m, w, d, y0, y1, x, z, seed) => {
	const result = [];
	let pattern = seed;
	for (let y = y0; y < y1; y += 1.7) {
		for (let i = -1; i <= 1; i += 1) {
			pattern += 3;
			if (pattern % 5 < 2) {
				result.push(
					...[1, -1].map((s) =>
						box(w / 5, 0.7, 0.1, m.pane, x + (s * i * w) / 3.6, y, z + (s * d) / 2, 0.04)
					)
				);
			}
			pattern += 4;
			if (pattern % 5 < 2) {
				result.push(
					...[1, -1].map((s) =>
						box(0.1, 0.7, d / 5, m.pane, x + (s * w) / 2, y, z + (s * i * d) / 3.6, 0.04)
					)
				);
			}
		}
	}
	return result;
};

const antennas = (m, xs, y, z, [top, bottom, length], tip) =>
	xs.map((x) => [
		cylinder(top, bottom, length, m.cream, x, y, z),
		ball(tip, m.beacon, x, y + length, z)
	]);

const sears = (m) => ({
	height: 24,
	parts: [
		[
			[-1.25, -1.25, 24],
			[1.25, -1.25, 20],
			[-1.25, 1.25, 16],
			[1.25, 1.25, 11.5]
		].map(([x, z, h], i) => [
			box(2.5, h, 2.5, paint(colors.skyline), x, 0, z, 0.2),
			towerWindows(m, 2.5, 2.5, 1.2, h - 1, x, z, i),
			box(2.2, 0.2, 2.2, paint(colors.ordinaryTrim), x, h - 0.03, z, 0.08)
		]),
		antennas(m, [-1.7, -0.8], 24, -1.25, [0.09, 0.14, 5], 0.2)
	]
});

const hancock = (m) => {
	const h = 19;
	const trim = paint(colors.ordinaryTrim);
	const brace = (x0, y0, x1, y1) =>
		[2.28, -2.28].map((z) =>
			box(
				Math.hypot(x1 - x0, y1 - y0),
				0.22,
				0.16,
				trim,
				(x0 + x1) / 2,
				(y0 + y1) / 2 - 0.11,
				z,
				0.05,
				Math.atan2(y1 - y0, x1 - x0)
			)
		);
	return {
		height: h,
		taper: 0.3,
		parts: [
			box(5, h, 4.4, paint(colors.skyline), 0, 0, 0, 0.2),
			towerWindows(m, 4.4, 3.8, 1.2, h - 1, 0, 0, 2),
			[0, 1, 2].map((i) => [
				brace(-2.3, i * 6.2 + 0.2, 2.3, i * 6.2 + 6.4),
				brace(2.3, i * 6.2 + 0.2, -2.3, i * 6.2 + 6.4)
			]),
			box(4.6, 0.4, 4, trim, 0, h - 0.05, 0, 0.1),
			antennas(m, [-0.9, 0.9], h, 0, [0.12, 0.18, 4.6], 0.24)
		]
	};
};

/* ---------- The kit ---------- */

const LIT = new THREE.Color('#5a3210');
const UNLIT = new THREE.Color(colors.unlit);

// The words on the signs, by place; labels replaces any of them.
const LABELS = {
	theatre: { marquee: 'TALKS & PRESENTATIONS', blade: 'THEATRE' },
	workshop: 'WORKSHOP',
	cityHall: 'CITY HALL',
	communityCenter: 'COMMUNITY CENTER'
};

// Wait for the sign font first: a canvas silently falls back if it isn't loaded.
export const createBuildingKit = async ({
	font = 'Poppins, sans-serif',
	placeHalo = 0.5,
	ordinaryHalo = 0.42,
	labels = {}
} = {}) => {
	await document.fonts.load(`800 70px ${font}`);
	const text = { ...LABELS, ...labels };

	const maps = { pane: paneTexture(), halo: haloTexture() };
	const common = {
		cream: paint(colors.cream),
		copperRoof: new THREE.MeshPhysicalMaterial({ color: colors.copper, roughness: 0.9 }),
		beacon: emissivePaint('#e0503f', 1.6)
	};
	const ordinaryMaterials = {
		...common,
		pane: paneMaterial(1.1, maps.pane),
		halo: haloMaterial(maps.halo, ordinaryHalo),
		unlit: new THREE.MeshPhysicalMaterial({
			color: colors.unlit,
			roughness: 0.3,
			clearcoat: 0.3,
			clearcoatRoughness: 0.5
		})
	};

	// Each place gets its own glowing materials, so one can be lit without the others.
	const createPlaceMaterials = () => {
		const signs = [];
		const keep = (material) => {
			signs.push(material);
			return material;
		};
		const materials = {
			...common,
			pane: paneMaterial(1.35, maps.pane),
			archPane: paneMaterial(1.15),
			halo: haloMaterial(maps.halo, placeHalo),
			bulb: [0, 1, 2].map(() => emissivePaint('#ffd595', 1.2)),
			globe: emissivePaint('#f0b45c', 1.3),
			unlit: new THREE.MeshPhysicalMaterial({
				color: colors.unlit,
				roughness: 0.12,
				clearcoat: 1,
				clearcoatRoughness: 0.5
			}),
			sign: ({ tint = '#d5d0c8', ...options }) => {
				const map = signTexture({ ...options, font });
				return keep(
					new THREE.MeshStandardMaterial({
						map,
						emissiveMap: map,
						emissive: '#ffffff',
						emissiveIntensity: 0.3,
						color: tint,
						roughness: 0.6
					})
				);
			},
			blade: (word) =>
				keep(
					Object.assign(
						new THREE.MeshStandardMaterial({
							map: bladeTexture('#a8243a', font, word),
							emissiveMap: bladeTexture('#651522', font, word),
							emissive: '#ffffff',
							emissiveIntensity: 0.6
						}),
						{ name: 'blade' }
					)
				)
		};
		return { materials, signs };
	};

	const build = (name, { parts, height, taper }, halo) =>
		assemble(parts, { name, height, taper, isHalo: (material) => material === halo });

	return {
		place: (name) => {
			const { materials, signs } = createPlaceMaterials();
			const built = placeBuilders[name](materials, text[name]);
			const group = build(name, built, materials.halo);
			group.userData.door = { x: built.door[0], z: built.door[1] };
			group.userData.top = built.top;
			const blade = signs.find((material) => material.name === 'blade');
			if (blade) group.userData.flash = { bulbs: materials.bulb, blade };
			const panes = [materials.pane, materials.archPane];
			const glowing = [...panes, ...materials.bulb, materials.globe, ...signs].map((material) => ({
				material,
				full: material.emissiveIntensity
			}));
			// 1 is fully lit, 0 is dark. Animate between them for the highlight.
			group.userData.setGlow = (level) => {
				glowing.forEach(({ material, full }) => {
					material.emissiveIntensity = full * level;
				});
				panes.forEach((material) => material.color.lerpColors(UNLIT, LIT, level));
				materials.halo.opacity = placeHalo * level;
			};
			return group;
		},
		ordinary: (options = {}) =>
			build('ordinary', ordinary(ordinaryMaterials, options), ordinaryMaterials.halo),
		sears: () => build('sears', sears(ordinaryMaterials), ordinaryMaterials.halo),
		hancock: () => build('hancock', hancock(ordinaryMaterials), ordinaryMaterials.halo),
		setOrdinaryGlow: (level) => {
			ordinaryMaterials.pane.emissiveIntensity = 1.1 * level;
			ordinaryMaterials.halo.opacity = ordinaryHalo * level;
		}
	};
};
