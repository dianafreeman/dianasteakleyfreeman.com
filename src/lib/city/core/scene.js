import { THREE } from '../core/three.js';
import { C } from '../core/env.js';

// The city's scene, and the sky and lights it is seen under. Nothing here touches the page, so
// model builders and their stories can import it without starting the city.
const scene = new THREE.Scene();

const skyTexture = () => {
	const c = document.createElement('canvas');
	c.width = 4;
	c.height = 256;
	const g = c.getContext('2d'),
		gr = g.createLinearGradient(0, 0, 0, 256);
	gr.addColorStop(0, '#182344');
	gr.addColorStop(0.55, '#34447a');
	gr.addColorStop(1, '#8a9bc7');
	g.fillStyle = gr;
	g.fillRect(0, 0, 4, 256);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
};

// Night: the sky light is out (it stays, at 0, so the dev panel's Look section can bring it back),
// a faint warm sun still casts the shadows, and a blue fill from behind carries most of the light.
// The lamps, the lit windows and each open place's spotlight do the rest.
const cityLights = (target) => {
	const sky = new THREE.HemisphereLight(C('#b9c6ff'), C('#3a2f3c'), 0);
	const sun = new THREE.DirectionalLight(C('#ffd9b0'), 0.7);
	sun.position.set(-22.6, 26, 14);
	sun.target.position.set(-4.6, 0, 0);
	sun.castShadow = true;
	sun.shadow.mapSize.set(2048, 2048);
	Object.assign(sun.shadow.camera, {
		left: -24,
		right: 24,
		top: 24,
		bottom: -24,
		near: 1,
		far: 90
	});
	sun.shadow.bias = -0.0008;
	sun.shadow.normalBias = 0.045;
	const fill = new THREE.DirectionalLight(C('#7f8fd0'), 2.82);
	fill.position.set(16, 12, -10);
	target.add(sky, sun, sun.target, fill);
	return { sky, sun, fill };
};

// Indoors: a warm room light and one key light through the open front, fitted to the rooms'
// shared footprint (see rooms/kit.js).
const roomLights = (target) => {
	const sky = new THREE.HemisphereLight(C('#ffe9d2'), C('#4a3a40'), 1.88);
	const key = new THREE.DirectionalLight(C('#ffe4c4'), 2.83);
	key.position.set(7, 11, 8);
	key.castShadow = true;
	key.shadow.mapSize.set(2048, 2048);
	Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
	key.shadow.bias = -0.0008;
	key.shadow.normalBias = 0.04;
	target.add(sky, key);
	return { sky, key };
};

// What shiny surfaces (dark windows, water) reflect: the sky with a few warm and cool glows on the
// horizon. It needs a renderer to bake it.
const cityEnv = (renderer, background) => {
	const pm = new THREE.PMREMGenerator(renderer),
		es = new THREE.Scene();
	es.add(
		new THREE.Mesh(
			new THREE.SphereGeometry(50, 32, 16),
			new THREE.MeshBasicMaterial({ map: background, side: THREE.BackSide })
		)
	);
	[
		[-25, 6, -30, '#ffcf87', 3],
		[12, 5, -36, '#ffd9b0', 2.5],
		[34, 3, -8, '#b9c6ff', 3],
		[-34, 4, 10, '#ffcf87', 2]
	].forEach(([x, y, z, c, r]) => {
		const b = new THREE.Mesh(
			new THREE.SphereGeometry(r, 12, 8),
			new THREE.MeshBasicMaterial({ color: C(c) })
		);
		b.position.set(x, y, z);
		es.add(b);
	});
	return pm.fromScene(es, 0.02).texture;
};

export { scene, skyTexture, cityLights, roomLights, cityEnv };
