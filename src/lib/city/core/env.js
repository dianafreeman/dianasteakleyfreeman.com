import { THREE } from '../core/three.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (hex) => new THREE.Color(hex).convertSRGBToLinear();
let seed = 7;
const rnd = () => {
	seed = (seed * 16807) % 2147483647;
	return (seed - 1) / 2147483646;
};
const pick = (a) => a[Math.floor(rnd() * a.length)];

export { reduce, $, V, C, seed, rnd, pick };
