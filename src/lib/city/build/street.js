import {
	DoubleSide,
	Group,
	IcosahedronGeometry,
	Mesh,
	MeshStandardMaterial,
	PlaneGeometry,
	SphereGeometry
} from '../core/three.js';
import { C } from '../core/env.js';
import { SANS, labelTex, plaque } from '../core/labels.js';

// Street furniture and the people and trees along it. Each builder takes the build context and
// options and returns a group standing on y = 0; the caller places it. The defaults are the
// city's own, and where the city picks at random (coat, skin, leaves) leaving the option out
// still does, from the context's stream.

const COATS = [
	'#3c4a6b',
	'#7a3b32',
	'#c98a3c',
	'#4f6b5c',
	'#2f3346',
	'#8c5d8a',
	'#b0463c',
	'#d6cbb6',
	'#3d7f95'
];
const SKINS = ['#e8c4a0', '#c69072', '#8d5a3c', '#5c3a26', '#f0d2b4'];
const person = (ctx, { coat = ctx.pick(COATS), skin = ctx.pick(SKINS) } = {}) => {
	const g = new Group();
	ctx.cyl(0.04, 0.055, 0.19, ctx.mat(coat), 0, 0, 0, g, 8);
	const hd = new Mesh(new SphereGeometry(0.045, 10, 8), ctx.mat(skin));
	hd.position.y = 0.24;
	hd.castShadow = true;
	g.add(hd);
	return g;
};

const LEAVES = ['#6f9a78', '#7fa985', '#5f8b6c'];
const tree = (ctx, { scale = 1, leaves = ctx.pick(LEAVES) } = {}) => {
	const g = new Group();
	ctx.cyl(0.05 * scale, 0.07 * scale, 0.4 * scale, ctx.mat('#6b5240'), 0, 0, 0, g, 6);
	const crown = new Mesh(new IcosahedronGeometry(0.42 * scale, 2), ctx.mat(leaves));
	crown.position.y = 0.72 * scale;
	crown.castShadow = true;
	g.add(crown);
	ctx.sceneryMats.add(crown.material);
	return g;
};

// The street lamps share one glowing material, so the dev panel's Look section dims them together.
const lampMat = (ctx) => ctx.once('lamp', (c) => c.glowMat('#ffd79a', 1.6));
const streetLamp = (ctx, { bulb = lampMat(ctx) } = {}) => {
	const g = new Group();
	ctx.cyl(0.025, 0.035, 0.9, ctx.mat('#2f3346'), 0, 0, 0, g, 6);
	const b = new Mesh(new SphereGeometry(0.09, 10, 8), bulb);
	b.position.y = 0.96;
	g.add(b);
	return g;
};

// A lamp post carrying a banner in a district's color, the way Chicago marks its neighborhoods.
const banner = (ctx, { color = '#6f9a78', bulb = lampMat(ctx) } = {}) => {
	const g = new Group(),
		pole = ctx.mat('#2f3346');
	ctx.cyl(0.025, 0.035, 1.1, pole, 0, 0, 0, g, 6);
	const b = new Mesh(new SphereGeometry(0.09, 10, 8), bulb);
	b.position.y = 1.2;
	g.add(b);
	ctx.box(0.2, 0.02, 0.02, pole, 0.09, 0.98, 0, g, 0.005);
	const cloth = new MeshStandardMaterial({ color: C(color), roughness: 0.85, side: DoubleSide });
	const flag = new Mesh(new PlaneGeometry(0.15, 0.34), cloth);
	flag.position.set(0.11, 0.8, 0);
	g.add(flag);
	const band = new Mesh(
		new PlaneGeometry(0.15, 0.04),
		new MeshStandardMaterial({ color: C('#f4ede2'), roughness: 0.85, side: DoubleSide })
	);
	band.position.set(0.11, 0.9, 0.002);
	g.add(band);
	return g;
};

// A park bench: a wooden seat on two iron legs.
const bench = (ctx, { seat = '#6b4a34', legs = '#2f3346' } = {}) => {
	const g = new Group();
	ctx.box(0.5, 0.06, 0.16, ctx.mat(seat), 0, 0.13, 0, g, 0.02);
	[-0.2, 0.2].forEach((dx) => ctx.box(0.04, 0.16, 0.14, ctx.mat(legs), dx, 0, 0, g, 0.01));
	return g;
};

// A fountain: a square stone basin with a still pool of water.
const fountain = (ctx, { water = '#2e6c84', stone = '#cfc6ba' } = {}) => {
	const g = new Group();
	ctx.box(1.1, 0.12, 1.1, ctx.mat(stone, { tex: 'stone' }), 0, 0, 0, g, 0.04);
	ctx.cyl(0.42, 0.42, 0.04, ctx.mat(water, { roughness: 0.15, metalness: 0.2 }), 0, 0.11, 0, g, 24);
	return g;
};

// The flag of Chicago on a pole: two light blue stripes for the river's branches and the lake,
// and four red six-pointed stars. The flag itself is g.userData.flag; the city waves it
// (run/frame.js) and keeps it a rigid piece of its own in the merge pass.
const chicagoFlag = (ctx, { pole = '#d6d2cc' } = {}) => {
	const g = new Group();
	ctx.cyl(0.015, 0.015, 1.3, ctx.mat(pole), 0, 0, 0, g, 6);
	const flag = new Mesh(
		new PlaneGeometry(0.42, 0.26),
		new MeshStandardMaterial({
			map: labelTex(210, 130, (g2, W, H) => {
				g2.fillStyle = '#fff';
				g2.fillRect(0, 0, W, H);
				g2.fillStyle = '#41b6e6';
				g2.fillRect(0, 22, W, 22);
				g2.fillRect(0, H - 44, W, 22);
				g2.fillStyle = '#e4002b';
				for (let i = 0; i < 4; i++) {
					g2.beginPath();
					const cx = 36 + i * 46,
						cy = H / 2;
					for (let k = 0; k < 12; k++) {
						const r = k % 2 ? 6 : 15,
							a = (k * Math.PI) / 6;
						g2.lineTo(cx + Math.sin(a) * r, cy - Math.cos(a) * r);
					}
					g2.fill();
				}
			}),
			side: DoubleSide,
			roughness: 0.9
		})
	);
	flag.position.set(0.21, 1.12, 0);
	g.add(flag);
	g.userData.flag = flag;
	return g;
};

// A Chicago street sign: green blades with the street's name and its grid number, one blade for
// the north-south street (ns) and one for the east-west street (ew), each [name, number] or null.
const bladeTex = new Map();
const blade = (name, num) => {
	const k = name + '|' + num;
	if (!bladeTex.has(k))
		bladeTex.set(
			k,
			labelTex(512, 110, (g2, W, H) => {
				g2.fillStyle = '#1b6b47';
				g2.fillRect(0, 0, W, H);
				g2.strokeStyle = '#ffffff';
				g2.lineWidth = 6;
				g2.strokeRect(9, 9, W - 18, H - 18);
				g2.fillStyle = '#fff';
				g2.textBaseline = 'middle';
				g2.font = `600 26px ${SANS}`;
				g2.textAlign = 'left';
				g2.fillText(num, 28, H / 2 + 2);
				g2.font = `700 58px ${SANS}`;
				g2.textAlign = 'center';
				g2.fillText(name, W / 2 + 40, H / 2 + 3);
			})
		);
	return bladeTex.get(k);
};
const streetSign = (ctx, { ns = ['State St', '0 E'], ew = ['Randolph St', '150 N'] } = {}) => {
	const g = new Group();
	ctx.cyl(0.02, 0.025, 1.25, ctx.mat('#4a4f5c'), 0, 0, 0, g, 6);
	[
		[ns, 1.18, Math.PI / 2],
		[ew, 1.04, 0]
	].forEach(([street, y, ry]) => {
		if (!street) return;
		const tex = blade(...street);
		[1, -1].forEach((sd) =>
			plaque(
				g,
				tex,
				0.62,
				0.133,
				ry ? sd * 0.012 : 0,
				y,
				ry ? 0 : sd * 0.012,
				0.95,
				ry ? (sd > 0 ? Math.PI / 2 : -Math.PI / 2) : sd > 0 ? 0 : Math.PI
			)
		);
		ctx.box(ry ? 0.02 : 0.64, 0.14, ry ? 0.64 : 0.02, ctx.mat('#1b6b47'), 0, y - 0.07, 0, g, 0.005);
	});
	return g;
};

export {
	COATS,
	SKINS,
	person,
	LEAVES,
	tree,
	lampMat,
	streetLamp,
	banner,
	bench,
	fountain,
	chicagoFlag,
	streetSign
};
