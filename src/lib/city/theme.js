// The approved palette and paint of the toy restyle: the colors, each place's wall and base, the
// painted finishes, and the window glow materials. From the city-buildings handoff; build/buildings.js
// and the rest of the city read from here.
import * as THREE from 'three';

export const colors = {
	cream: '#E9DDC6',
	ink: '#22272c',
	walnut: '#4a3226',
	copper: '#6a8f92',
	road: '#424859',
	walk: '#b5a999',
	lawn: '#6a7259',
	trees: ['#4f6149', '#62704f'],
	water: '#2f567e',
	trackSteel: '#3a3034',
	trackTie: '#80604a',
	ordinary: ['#586075', '#636a7c', '#6a6a78', '#5c6579'],
	ordinaryTrim: '#9297a6',
	ordinaryRoof: '#555c6e',
	skyline: '#3b4560',
	unlit: '#2c3448'
};

export const places = {
	home: { wall: '#86486a', base: '#552c44' },
	cityHall: { wall: '#cbbda3', base: '#E9DDC6' },
	workshop: { wall: '#A34E34', base: '#6f3323' },
	library: { wall: '#70362e', base: '#E9DDC6' },
	theatre: { wall: '#a8203a', base: '#E9DDC6' },
	communityCenter: { wall: '#B98432', base: '#85591d' }
};

const finishes = {
	satin: { roughness: 0.58, clearcoat: 0.3, clearcoatRoughness: 0.5 },
	gloss: { roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25 },
	water: { roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 },
	matte: { roughness: 0.95, clearcoat: 0 }
};

// Reuse one material per color and finish
const memo =
	(fn, cache = new Map()) =>
	(...args) => {
		const key = args.join('|');
		if (!cache.has(key)) cache.set(key, fn(...args));
		return cache.get(key);
	};

export const paint = memo(
	(color, finish = 'satin') => new THREE.MeshPhysicalMaterial({ color, ...finishes[finish] })
);

const radialTexture = (stops, { colorSpace = THREE.NoColorSpace } = {}) => {
	const size = 128;
	const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
	const ctx = canvas.getContext('2d');
	const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
	stops.forEach(([at, color]) => gradient.addColorStop(at, color));
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, size, size);
	return Object.assign(new THREE.CanvasTexture(canvas), { colorSpace });
};

export const createWindowGlow = ({ paneIntensity = 1.35, haloOpacity = 0.5 } = {}) => ({
	pane: new THREE.MeshStandardMaterial({
		color: '#5a3210',
		emissive: '#ffffff',
		emissiveMap: radialTexture(
			[
				[0, '#ffe09a'],
				[0.4, '#ffb548'],
				[1, '#e8731c']
			],
			{ colorSpace: THREE.SRGBColorSpace }
		),
		emissiveIntensity: paneIntensity,
		roughness: 0.5
	}),
	halo: new THREE.MeshBasicMaterial({
		map: radialTexture([
			[0, 'rgba(255,255,255,1)'],
			[0.25, 'rgba(255,255,255,.62)'],
			[0.5, 'rgba(255,255,255,.27)'],
			[0.75, 'rgba(255,255,255,.07)'],
			[1, 'rgba(255,255,255,0)']
		]),
		color: '#ff8f2e',
		opacity: haloOpacity,
		transparent: true,
		blending: THREE.AdditiveBlending,
		depthWrite: false
	})
});
