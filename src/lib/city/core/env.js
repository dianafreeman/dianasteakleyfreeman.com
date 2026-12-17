import { THREE } from '../core/three.js';
import { reduce } from './motion.js';

const $ = (id) => document.getElementById(id);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (hex) => new THREE.Color(hex);
let seed = 7;
const rnd = () => {
	seed = (seed * 16807) % 2147483647;
	return (seed - 1) / 2147483646;
};
const pick = (a) => a[Math.floor(rnd() * a.length)];
// A number in [0, 1) fixed by a position (salt gives the same spot other numbers). For choices
// that should stay put when the rest of the city changes: rnd() is one sequence, so adding or
// removing a call anywhere moves every pick after it. Windows use this for being lit and for
// their color, so a building can gain or lose windows without reshuffling the city.
const hashAt = (p, salt = 0) => {
	const v = Math.sin(p.x * 12.9898 + p.y * 78.233 + p.z * 37.719 + salt * 4.1414) * 43758.5453;
	return v - Math.floor(v);
};
// Whether a key press is going into a form field, so the city's keys leave it alone.
const typing = (e) => !!e.target.closest?.('input, select, textarea');
// Fills {name} slots in a line of copy.
const say = (t, vars = {}) => t.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

export { reduce, $, V, C, seed, rnd, pick, hashAt, typing, say };
