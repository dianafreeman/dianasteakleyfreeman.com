import { THREE } from '../core/three.js';
import { pick } from '../core/env.js';
import { cyl, glowMat, mat, rbox, sceneryMats } from '../core/materials.js';
import { SANS, labelTex, plaque } from '../core/labels.js';

// Street furniture and the people and trees along it. Each builder takes options and returns a
// group standing on y = 0; the caller places it. The defaults are the city's own, and where the
// city picks at random (coat, skin, leaves) leaving the option out still does.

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
const person = ({ coat = pick(COATS), skin = pick(SKINS) } = {}) => {
	const g = new THREE.Group();
	cyl(0.04, 0.055, 0.19, mat(coat), 0, 0, 0, g, 8);
	const hd = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat(skin));
	hd.position.y = 0.24;
	hd.castShadow = true;
	g.add(hd);
	return g;
};

const LEAVES = ['#6f9a78', '#7fa985', '#5f8b6c'];
const tree = ({ scale = 1, leaves = pick(LEAVES) } = {}) => {
	const g = new THREE.Group();
	cyl(0.05 * scale, 0.07 * scale, 0.4 * scale, mat('#6b5240'), 0, 0, 0, g, 6);
	const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42 * scale, 2), mat(leaves));
	crown.position.y = 0.72 * scale;
	crown.castShadow = true;
	g.add(crown);
	sceneryMats.add(crown.material);
	return g;
};

// The street lamps share one glowing material, so the dev panel's Look section and the district lights dim them together.
const lampMat = glowMat('#ffd79a', 1.6);
const streetLamp = ({ bulb = lampMat } = {}) => {
	const g = new THREE.Group();
	cyl(0.025, 0.035, 0.9, mat('#2f3346'), 0, 0, 0, g, 6);
	const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), bulb);
	b.position.y = 0.96;
	g.add(b);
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
const streetSign = ({ ns = ['State St', '0 E'], ew = ['Randolph St', '150 N'] } = {}) => {
	const g = new THREE.Group();
	cyl(0.02, 0.025, 1.25, mat('#4a4f5c'), 0, 0, 0, g, 6);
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
		rbox(ry ? 0.02 : 0.64, 0.14, ry ? 0.64 : 0.02, mat('#1b6b47'), 0, y - 0.07, 0, g, 0.005);
	});
	return g;
};

export { COATS, SKINS, person, LEAVES, tree, lampMat, streetLamp, streetSign };
