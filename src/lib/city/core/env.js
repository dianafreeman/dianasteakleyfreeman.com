import { THREE } from '../core/three.js';

// ?reduce forces reduced motion, for checking it without changing the system setting.
const reduce =
	matchMedia('(prefers-reduced-motion: reduce)').matches ||
	new URLSearchParams(location.search).has('reduce');
const $ = (id) => document.getElementById(id);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (hex) => new THREE.Color(hex);
let seed = 7;
const rnd = () => {
	seed = (seed * 16807) % 2147483647;
	return (seed - 1) / 2147483646;
};
const pick = (a) => a[Math.floor(rnd() * a.length)];
// Whether a key press is going into a form field, so the city's keys leave it alone.
const typing = (e) => !!e.target.closest?.('input, select, textarea');

export { reduce, $, V, C, seed, rnd, pick, typing };
