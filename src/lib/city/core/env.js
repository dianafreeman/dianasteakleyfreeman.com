import { Color, Vector3 } from '../core/three.js';
import { reduce } from './motion.js';
import { hashAt } from './rng.js';
import { say } from './copy.js';

const V = (x, y, z) => new Vector3(x, y, z);
// Colours written as hex are sRGB; three converts them to linear here.
const C = (hex) => new Color(hex);
// Whether a key press is going into a form field, so the city's keys leave it alone.
const typing = (e) => !!e.target.closest?.('input, select, textarea');

export { reduce, V, C, hashAt, typing, say };
