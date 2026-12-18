import {
	BackSide,
	DirectionalLight,
	HemisphereLight,
	Mesh,
	MeshBasicMaterial,
	PMREMGenerator,
	Scene,
	SphereGeometry
} from '../core/three.js';
import { C } from '../core/env.js';
import { LIGHTS } from '../look.js';
import { createNightSky } from '../build/scenery.js';

// The city's scene, its sky (the kit's night sky, build/scenery.js), and the rooms' lights. The
// city's own lights are core/lighting.js (core/renderer.js adds them once the renderer exists).
// Nothing here touches the page, so model builders and their stories can import it without
// starting the city.
const scene = new Scene();
const skyTexture = createNightSky;

// The rooms' lights are LIGHTS.room in look.js. A directional light casts shadows from an
// orthographic box; a hemisphere light is the sky's color above and the ground's below.
const hemi = ({ color, ground, intensity }) => new HemisphereLight(C(color), C(ground), intensity);
const directional = ({ color, intensity, position, target, shadow }) => {
	const l = new DirectionalLight(C(color), intensity);
	l.position.set(...position);
	if (target) l.target.position.set(...target);
	if (shadow) {
		l.castShadow = true;
		l.shadow.mapSize.set(shadow.size, shadow.size);
		const b = shadow.box;
		Object.assign(l.shadow.camera, {
			left: -b,
			right: b,
			top: b,
			bottom: -b,
			near: shadow.near,
			far: shadow.far
		});
		l.shadow.bias = shadow.bias;
		l.shadow.normalBias = shadow.normalBias;
	}
	return l;
};

// Indoors: a warm room light and one key light through the open front, fitted to the rooms'
// shared footprint (see rooms/kit.js).
const roomLights = (target) => {
	const sky = hemi(LIGHTS.room.sky),
		key = directional(LIGHTS.room.key);
	target.add(sky, key);
	return { sky, key };
};

// What shiny surfaces (dark windows, water) reflect: the sky with a few warm and cool glows on the
// horizon. It needs a renderer to bake it.
const cityEnv = (renderer, background) => {
	const pm = new PMREMGenerator(renderer),
		es = new Scene();
	es.add(
		new Mesh(
			new SphereGeometry(50, 32, 16),
			new MeshBasicMaterial({ map: background, side: BackSide })
		)
	);
	LIGHTS.horizon.forEach(([x, y, z, c, r]) => {
		const b = new Mesh(new SphereGeometry(r, 12, 8), new MeshBasicMaterial({ color: C(c) }));
		b.position.set(x, y, z);
		es.add(b);
	});
	return pm.fromScene(es, 0.02).texture;
};

export { scene, skyTexture, roomLights, cityEnv };
