// Everything around the buildings, from the city-buildings handoff (its cityScenery.js): ground,
// water, bridges, trees, lamps, people, vehicles, the L and the sky. Import these; don't rebuild
// them from the description.
//
//   const scenery = await createSceneryKit();
//   const tree = scenery.tree();
//   tree.position.set(x, heights.sidewalk, z);
//   scene.add(tree);
//
// The street surface is y = 0. Ground pieces (slab, river, lake, block, bridge...) already sit at
// the right height, so only set their x and z. Everything else stands on its own y = 0: use
// `heights`. Cars, boats and trains face +x. For repeats, call .clone(): clones share geometry
// and materials. The stories (stories/lib/city/build/scenery.stories.js) show each piece and the
// handoff's sets of them.

import * as THREE from 'three';
import { colors, paint } from '../theme.js';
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
	signTexture
} from './parts.js';

export const heights = {
	street: 0,
	sidewalk: 0.35,
	lawn: 0.45,
	river: -1,
	lake: -0.9,
	platform: 3.76,
	track: 3.4,
	train: 3.65
};

const brass = '#B98432';
const steel = '#a9adae';
const signDark = '#1d1f25';
const clothes = ['#30486f', '#A34E34', '#6a8f92', '#B98432', '#3a3034'];
const skins = ['#c79c7e', '#8a5a3f', '#e0b797', '#5d3d2e'];

const range = (n) => Array.from({ length: n }, (_, i) => i);
const pairs = (a, b) => [
	[-a, b],
	[a, b],
	[-a, -b],
	[a, -b]
];

const createMaterials = () => {
	const custom = (color, roughness, clearcoat, extra = {}) =>
		new THREE.MeshPhysicalMaterial({
			color,
			roughness,
			clearcoat,
			clearcoatRoughness: 0.5,
			...extra
		});
	return {
		trees: colors.trees.map((color) => custom(color, 0.65, 0.15)),
		trunk: paint('#5a4030'),
		glass: custom(colors.unlit, 0.12, 1),
		rail: custom(steel, 0.25, 0.3, { metalness: 0.4 }),
		lamp: emissivePaint('#ffdf9e', 1.15),
		headlight: emissivePaint('#fff0c0', 2.5),
		taillight: emissivePaint('#ff4a3a', 1.5),
		taxiSign: emissivePaint('#fff0c0', 1.2),
		cabin: paneMaterial(1.35, paneTexture())
	};
};

/* ---------- Ground and water ---------- */

// The walnut board under everything. Make it about 1.6 larger than the city each way.
const base = ({ w, d }) => [box(w, 2, d, paint(colors.walnut), 0, -3.8, 0, 0.8)];

// Street-level ground. Use one on each side of the river.
const slab = ({ w, d }) => [box(w, 2, d, paint(colors.road, 'matte'), 0, -2, 0, 0.3)];

// Water fills a gap between slabs. Overlap each slab by about 0.2 so no seam shows.
const river = ({ w, d }) => [box(w, 1.1, d, paint(colors.water, 'water'), 0, -2, 0, 0.1)];
const lake = ({ w, d }) => [box(w, 1.2, d, paint(colors.water, 'water'), 0, -2, 0, 0.3)];

// Raised stone edge. Runs along z. Use w 0.6 beside the river, 1.8 for the beach.
const curb = ({ w = 0.6, d }) => [box(w, 0.4, d, paint(colors.walk), 0, 0, 0, 0.15)];

// A raised sidewalk with a lawn inside. surface: null leaves it as plain sidewalk.
const block = ({ w, d, surface = colors.lawn }) => [
	box(w, 0.35, d, paint(colors.walk), 0, 0, 0, 0.14),
	surface ? box(w - 1.3, 0.28, d - 1.3, paint(surface), 0, 0.22, 0, 0.14) : []
];

const plaza = ({ w, d }) => [box(w, 0.16, d, paint('#bfb2a0'), 0, 0.42, 0, 0.06)];
const pier = ({ length = 10 }) => [box(length, 0.45, 1.5, paint(colors.walk), 0, -0.35, 0, 0.14)];

// Runs along x, stripes side by side. Set `reach` to the street's width.
const crosswalk = ({ stripes = 6, reach = 2.2 }) =>
	range(stripes).map((i) =>
		box(0.42, 0.08, reach, paint('#d9cfbc'), (i - (stripes - 1) / 2) * 0.78, 0, 0, 0.04)
	);

// For the driving view only. Runs along x.
const laneMarkings = ({ length }) => {
	const count = Math.floor(length / 2.3);
	return range(count).map((i) =>
		box(1.2, 0.06, 0.16, paint(colors.cream), (i - (count - 1) / 2) * 2.3, 0, 0, 0.03)
	);
};

const railYard = ({ w = 11, d = 9.6 }) => {
	const trim = paint(colors.ordinaryTrim);
	const cars = [colors.trackTie, colors.ordinary[3], colors.lawn];
	return [
		block({ w, d, surface: '#50505a' }),
		range(3).map((i) => {
			const x = (i - 1) * 2.3 - 0.6;
			return [
				[-0.5, 0.5].map((s) => box(0.18, 0.1, d - 1.2, trim, x + s, 0.5, 0, 0.04)),
				box(1.4, 1.1, 3.4, paint(cars[i]), x, 0.62, -1.4 + i * 1.7, 0.16)
			];
		})
	];
};

/* ---------- Street furniture and people ---------- */

const tree = (m, { shade = 0 }) => {
	const leaves = m.trees[shade % m.trees.length];
	return [
		cylinder(0.17, 0.24, 1, m.trunk, 0, 0, 0),
		[
			[0.95, 0, 1.75, 0],
			[0.68, 0.6, 1.45, 0.3],
			[0.68, -0.55, 1.5, 0.35],
			[0.62, 0.05, 1.45, -0.65],
			[0.62, 0.1, 2.4, 0.05]
		].map(([r, x, y, z]) => ball(r, leaves, x, y, z))
	];
};

const streetLamp = (m) => {
	const ink = paint(colors.ink);
	return [
		cylinder(0.26, 0.32, 0.25, ink, 0, 0, 0),
		cylinder(0.09, 0.11, 2.9, ink, 0, 0, 0),
		cylinder(0.24, 0.14, 0.16, ink, 0, 2.85, 0),
		{ ...ball(0.36, m.lamp, 0, 3.3, 0), solid: false }
	];
};

const bench = () => {
	const [ink, wood] = [paint(colors.ink), paint(colors.trackTie)];
	return [
		[-0.7, 0.7].map((x) => box(0.16, 0.45, 0.6, ink, x, 0, 0, 0.05)),
		[-0.18, 0.14].map((z) => box(1.9, 0.14, 0.27, wood, 0, 0.45, z, 0.05)),
		box(1.9, 0.36, 0.13, wood, 0, 0.72, -0.3, 0.05)
	];
};

const fountain = () => {
	const cream = paint(colors.cream);
	return [
		cylinder(1.35, 1.45, 0.5, cream, 0, 0, 0),
		cylinder(1.1, 1.1, 0.08, paint(colors.water, 'water'), 0, 0.45, 0),
		cylinder(0.2, 0.3, 0.9, cream, 0, 0.4, 0),
		ball(0.28, paint(brass), 0, 1.5, 0)
	];
};

// A peg person. The same seed always gives the same person.
const person = ({ seed = 0 }) => {
	const coat = paint(clothes[seed % clothes.length]);
	return [
		cylinder(0.16, 0.28, 0.62, coat, 0, 0, 0),
		ball(0.16, coat, 0, 0.62, 0),
		ball(0.22, paint(skins[seed % skins.length]), 0, 0.92, 0),
		part(new THREE.SphereGeometry(0.235, 24, 16), paint(colors.ink), {
			y: 1,
			z: -0.03,
			scale: [1, 0.85, 1]
		})
	];
};

/* ---------- Things that move. All face +x. ---------- */

const car = (m, { color = colors.copper, taxi = false }) => {
	const body = paint(taxi ? brass : color, 'gloss');
	const wheel = (radius, depth, material, x, z) =>
		part(new THREE.CylinderGeometry(radius, radius, depth, 28), material, {
			x,
			y: 0.33,
			z,
			rx: Math.PI / 2
		});
	return [
		box(2.5, 0.62, 1.25, body, 0, 0.28, 0, 0.24),
		box(1.35, 0.62, 1.08, taxi ? body : paint(colors.cream, 'gloss'), -0.1, 0.8, 0, 0.22),
		box(1.42, 0.34, 0.9, m.glass, -0.1, 0.9, 0, 0.1),
		box(1, 0.34, 1.12, m.glass, -0.1, 0.9, 0, 0.1),
		box(2.56, 0.12, 1, paint(colors.cream), 0, 0.3, 0, 0.05),
		pairs(0.75, 0.58).map(([x, z]) => [
			wheel(0.33, 0.26, paint('#262238'), x, z),
			wheel(0.15, 0.29, paint(colors.cream), x, z)
		]),
		[-0.36, 0.36].map((z) => [
			ball(0.12, m.headlight, 1.22, 0.62, z),
			ball(0.1, m.taillight, -1.22, 0.62, z)
		]),
		taxi ? box(0.5, 0.22, 0.35, m.taxiSign, -0.1, 1.4, 0, 0.08) : []
	];
};

const waterTaxi = () => [
	box(3.2, 0.7, 1.5, paint(brass, 'gloss'), 0, 0, 0, 0.3),
	box(1.9, 0.7, 1.1, paint(colors.cream), -0.2, 0.6, 0, 0.16),
	box(2.1, 0.15, 1.3, paint(brass), -0.2, 1.28, 0, 0.06)
];

const sailboat = () => {
	const sail = new THREE.Shape(
		[
			[0, 0],
			[1.4, 0],
			[0, 2.4]
		].map(([x, y]) => new THREE.Vector2(x, y))
	);
	const cream = paint(colors.cream);
	return [
		box(2.2, 0.5, 1, paint(colors.trackTie), 0, 0, 0, 0.2),
		cylinder(0.06, 0.06, 3, cream, 0, 0.4, 0),
		part(
			new THREE.ExtrudeGeometry(sail, { depth: 0.06, bevelSize: 0.03, bevelThickness: 0.03 }),
			cream,
			{ x: 0.1, y: 0.8 }
		)
	];
};

// front: true adds the windshield and headlights. Space coaches 5 apart along the track.
const trainCar = (m, { front = false }) => [
	box(4.7, 1.75, 1.75, paint('#b9bfc0', 'gloss'), 0, 0.32, 0, 0.32),
	box(4.76, 0.3, 1.81, paint('#A34E34', 'gloss'), 0, 0.62, 0, 0.1),
	box(4.5, 0.2, 1.4, paint('#8f929b'), 0, 2, 0, 0.09),
	box(1.2, 0.25, 0.8, paint('#6f737f'), 0, 2.15, 0, 0.08),
	box(4.3, 0.3, 1.3, paint(colors.ink), 0, 0.05, 0, 0.1),
	[-1.6, -0.55, 0.55, 1.6].map((x) =>
		[1, -1].map((s) => box(0.78, 0.66, 0.08, m.cabin, x, 1.08, s * 0.87, 0.04))
	),
	front
		? [
				box(0.08, 0.62, 1.2, m.glass, 2.35, 1.12, 0, 0.04),
				[-0.5, 0.5].map((z) => ball(0.13, m.headlight, 2.36, 0.5, z))
			]
		: []
];

/* ---------- The L ---------- */

// Corner points for a rounded rectangular loop. Distance increases clockwise, seen from above.
export const loopPoints = ({ left, right, back, front, radius = 3.4 }) => {
	const line = ([x0, z0], [x1, z1]) => {
		const steps = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5);
		return range(steps).map((i) => [x0 + ((x1 - x0) * i) / steps, z0 + ((z1 - z0) * i) / steps]);
	};
	const corner = (x, z, start) =>
		range(18).map((i) => {
			const angle = ((start + i * 5) * Math.PI) / 180;
			return [x + radius * Math.cos(angle), z + radius * Math.sin(angle)];
		});
	return [
		line([left + radius, back], [right - radius, back]),
		corner(right - radius, back + radius, -90),
		line([right, back + radius], [right, front - radius]),
		corner(right - radius, front - radius, 0),
		line([right - radius, front], [left + radius, front]),
		corner(left + radius, front - radius, 90),
		line([left, front - radius], [left, back + radius]),
		corner(left + radius, back + radius, 180)
	].flat();
};

// points: [[x, z], ...] along the center of the track, in scene coordinates.
// canStand(x, z): return false to leave out a support, for example over water or a street.
const track = (m, { points, closed = true, canStand = () => true }) => {
	const curve = new THREE.CatmullRomCurve3(
		points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
		closed
	);
	const length = curve.getLength();
	const at = (distance) => {
		const u = closed
			? THREE.MathUtils.euclideanModulo(distance / length, 1)
			: THREE.MathUtils.clamp(distance / length, 0, 1);
		const [point, tangent] = [curve.getPointAt(u), curve.getTangentAt(u)];
		return { x: point.x, z: point.z, angle: Math.atan2(-tangent.z, tangent.x) };
	};
	const along = (spacing, make) =>
		range(Math.floor(length / spacing)).map((i) => {
			const { x, z, angle } = at((i + 0.5) * (length / Math.floor(length / spacing)));
			return placeAt(make(x, z).flat(Infinity), x, heights.track, z, angle);
		});
	// Straight-edged on purpose: these are long thin runs, so rounding would only cost triangles.
	const strip = (h, d, material, y, z) =>
		part(new THREE.BoxGeometry(0.62, h, d), material, { y: y + h / 2, z });
	const iron = paint(colors.trackSteel);

	const parts = [
		along(0.5, () => [
			[-1.15, 1.15].map((z) => strip(0.6, 0.26, iron, -0.62, z)),
			[-0.62, 0.62].map((z) => strip(0.16, 0.13, m.rail, 0.18, z))
		]),
		along(1.15, () => [box(0.62, 0.2, 2.75, paint(colors.trackTie), 0, 0, 0, 0.07)]),
		along(5.1, (x, z) =>
			canStand(x, z)
				? [
						[-1.05, 1.05].map((s) => [
							box(0.42, heights.track - 0.75, 0.42, iron, 0, -heights.track, s, 0.1),
							box(0.75, 0.3, 0.75, paint(colors.cream), 0, -heights.track, s, 0.08)
						]),
						box(0.5, 0.42, 3, iron, 0, -1, 0, 0.1)
					]
				: []
		)
	];
	return {
		parts,
		data: {
			curve,
			length,
			// Put a train car on the track. Add to `distance` each frame to move it.
			place: (object, distance) => {
				const { x, z, angle } = at(distance);
				object.position.set(x, heights.train, z);
				object.rotation.y = angle;
			}
		}
	};
};

// The track runs along the platform's +z side. Center the platform 2.75 from the track's center line.
const station = (m, { name, length = 8, font }) => {
	const [w, ink, iron] = [length, paint(signDark), paint(colors.trackSteel)];
	const board = signTexture({
		text: name,
		w: 900,
		h: 220,
		size: 120,
		spacing: 2,
		background: signDark,
		color: '#ffffff',
		font
	});
	const face = new THREE.MeshStandardMaterial({
		map: board,
		emissiveMap: board,
		emissive: '#ffffff',
		emissiveIntensity: 0.2,
		roughness: 0.6
	});
	return placeAt(
		[
			box(w, 0.35, 2.5, paint(colors.walk), 0, 0.02, 0, 0.12),
			box(w - 0.1, 0.06, 0.28, paint(brass), 0, 0.36, 1.08, 0.03),
			[-1, 1]
				.map((s) => s * (w / 2 - 0.8))
				.map((x) => [
					box(0.34, heights.track, 0.34, iron, x, -heights.track, -0.3, 0.08),
					box(0.22, 2.9, 0.22, iron, x, 0.36, -0.35, 0.07)
				]),
			box(w + 0.5, 0.28, 2.7, paint(colors.copper), 0, 3.2, 0, 0.13),
			[-w / 4, w / 4].map((x) => ({ ...ball(0.2, m.lamp, x, 3.02, 0), solid: false })),
			box(3.6, 1.05, 0.18, ink, 0, 1.68, -0.35, 0.08),
			box(3.5, 0.14, 0.22, paint('#a8203a'), 0, 2.62, -0.35, 0.04),
			panel(3.3, 0.8, face, 0, 2.2, -0.25),
			panel(3.3, 0.8, face, 0, 2.2, -0.45, Math.PI),
			box(2, 0.14, 0.5, paint(colors.trackTie), -w / 2 + 1.9, 0.85, -0.5, 0.05)
		].flat(Infinity),
		0,
		heights.track,
		0
	);
};

/* ---------- The train's front window ---------- */

const roundedRect = (w, h, r, y0 = 0) => {
	const [x, y] = [-w / 2, y0 - h / 2];
	const shape = new THREE.Shape();
	shape.moveTo(x + r, y);
	shape.lineTo(x + w - r, y);
	shape.quadraticCurveTo(x + w, y, x + w, y + r);
	shape.lineTo(x + w, y + h - r);
	shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	shape.lineTo(x + r, y + h);
	shape.quadraticCurveTo(x, y + h, x, y + h - r);
	shape.lineTo(x, y + r);
	shape.quadraticCurveTo(x, y, x + r, y);
	return shape;
};

const cabParts = () => {
	const frame = roundedRect(4.4, 3.2, 0.1);
	frame.holes.push(new THREE.Path(roundedRect(2.5, 1.32, 0.2, 0.12).getPoints(20)));
	const frameGeometry = new THREE.ExtrudeGeometry(frame, {
		depth: 0.1,
		bevelEnabled: true,
		bevelSize: 0.035,
		bevelThickness: 0.035,
		bevelSegments: 5,
		curveSegments: 20
	});
	const button = (x, color) =>
		part(new THREE.SphereGeometry(0.045, 24, 16), emissivePaint(color, 0.5), {
			x,
			y: -0.65,
			z: 0.2,
			scale: [1, 0.55, 1]
		});
	return [
		part(frameGeometry, paint('#59627a')),
		box(3.2, 0.34, 0.5, paint('#3a4258'), 0, -0.98, 0.1, 0.1),
		button(-0.62, '#a8203a'),
		button(-0.46, brass),
		button(-0.3, colors.copper),
		box(0.045, 0.22, 0.045, paint(colors.cream), 0.5, -0.68, 0.2, 0.02, -0.3),
		ball(0.07, paint('#A34E34', 'gloss'), 0.57, -0.45, 0.2)
	]
		.flat(Infinity)
		.map((item) => ({ ...item, solid: false }));
};

/* ---------- Sky ---------- */

const gradientSky = (stops) =>
	canvasTexture(16, 512, (ctx) => {
		const gradient = ctx.createLinearGradient(0, 0, 0, 512);
		stops.forEach(([at, color]) => gradient.addColorStop(at, color));
		ctx.fillStyle = gradient;
		ctx.fillRect(0, 0, 16, 512);
	});

// Use as scene.background. These values already allow for tone mapping.
export const createNightSky = () =>
	gradientSky([
		[0, '#30333d'],
		[1, '#4c546b']
	]);
export const createSunsetSky = () =>
	gradientSky([
		[0, '#1b2440'],
		[0.3, '#36426a'],
		[0.45, '#6d6684'],
		[0.55, '#c08f7c'],
		[1, '#4a4c68']
	]);

// Catches the city's shadow on the sky behind it, so the base looks like it's resting on something.
export const createTableShadow = () => {
	const plane = new THREE.Mesh(
		new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2),
		new THREE.ShadowMaterial({ color: '#07070b', opacity: 0.55 })
	);
	plane.position.y = -3.1;
	plane.receiveShadow = true;
	return plane;
};

/* ---------- The kit ---------- */

export const createSceneryKit = async ({ font = 'Poppins, sans-serif' } = {}) => {
	await document.fonts.load(`800 70px ${font}`);
	const m = createMaterials();
	const make =
		(name, build) =>
		(options = {}) =>
			assemble([build(options)], { name });

	// Two leaves that lift like a real Chicago bascule bridge. Runs along x, level with the street.
	// length: the gap between the banks, plus 0.6 at each end. d: the street's width.
	const bridge = ({ length = 5.2, d = 2.6 } = {}) => {
		const iron = paint(colors.trackSteel);
		const group = new THREE.Group();
		group.name = 'bridge';
		const leaves = [1, -1].map((s) => {
			const leaf = assemble(
				[
					box(length / 2, 0.5, d, iron, (s * length) / 4, -0.44, 0, 0.06),
					[-1, 1].map((k) => [
						box(length / 2, 0.16, 0.2, iron, (s * length) / 4, 0.5, k * (d / 2 - 0.1), 0.07),
						range(4).map((i) =>
							box(
								0.16,
								0.6,
								0.16,
								iron,
								s * (0.25 + (i * (length / 2 - 0.5)) / 3),
								0,
								k * (d / 2 - 0.1),
								0.05
							)
						)
					])
				],
				{ name: 'leaf' }
			);
			leaf.position.x = (-s * length) / 2;
			group.add(leaf);
			return { leaf, s };
		});
		// 0 is closed, 1 is fully raised.
		group.userData.setOpen = (amount) =>
			leaves.forEach(({ leaf, s }) => {
				leaf.rotation.z = s * amount * 1.2;
			});
		return group;
	};

	return {
		base: make('base', base),
		slab: make('slab', slab),
		river: make('river', river),
		lake: make('lake', lake),
		curb: make('curb', curb),
		block: make('block', block),
		plaza: make('plaza', plaza),
		pier: make('pier', pier),
		crosswalk: make('crosswalk', crosswalk),
		laneMarkings: make('laneMarkings', laneMarkings),
		railYard: make('railYard', railYard),
		bridge,
		tree: make('tree', (options) => tree(m, options)),
		streetLamp: make('streetLamp', () => streetLamp(m)),
		bench: make('bench', bench),
		fountain: make('fountain', fountain),
		person: (options) => {
			const group = make('person', person)(options);
			group.scale.setScalar(1.15);
			return group;
		},
		car: make('car', (options) => car(m, options)),
		waterTaxi: make('waterTaxi', waterTaxi),
		sailboat: make('sailboat', sailboat),
		trainCar: make('trainCar', (options) => trainCar(m, options)),
		station: ({ light = true, ...options }) => {
			const group = make('station', (all) => station(m, { ...all, font }))(options);
			if (light) {
				const glow = new THREE.PointLight('#ffb456', 10, 7, 1.6);
				glow.position.set(0, heights.track + 2.6, 0.6);
				group.add(glow);
			}
			return group;
		},
		track: (options) => {
			const { parts, data } = track(m, options);
			const group = assemble(parts, { name: 'track' });
			Object.assign(group.userData, data);
			return group;
		},
		// Add to the camera, and add the camera to the scene. Made for a field of view near 58 and a wide screen.
		trainCab: () => {
			const group = assemble(cabParts(), { name: 'trainCab' });
			const light = new THREE.PointLight('#ffc98a', 0.9, 4, 1.5);
			light.position.set(0, 0.5, 1.2);
			group.add(light);
			group.position.z = -1.5;
			return group;
		},
		// Street lamps and station lamps together: 1 is on, 0 is off.
		setLampGlow: (level) => {
			m.lamp.emissiveIntensity = 1.15 * level;
		}
	};
};
