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

// Evening light: a cool sky, a low warm sun that casts the shadows, and a blue fill from behind.
const cityLights = (target) => {
	const sky = new THREE.HemisphereLight(C('#b9c6ff'), C('#3a2f3c'), 1.73);
	const sun = new THREE.DirectionalLight(C('#ffd9b0'), 5.34);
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
	const fill = new THREE.DirectionalLight(C('#7f8fd0'), 3.33);
	fill.position.set(16, 12, -10);
	target.add(sky, sun, sun.target, fill);
	return { sky, sun, fill };
};

export { scene, skyTexture, cityLights };
