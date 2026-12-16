import { THREE } from '../core/three.js';
import { $, C } from '../core/env.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
// Sharpness against speed: the cap on device pixels drawn per CSS pixel. ?dpr=1.25 overrides it for testing.
const DPR_CAP = Number(new URLSearchParams(location.search).get('dpr')) || 1.75;
renderer.setPixelRatio(Math.min(devicePixelRatio, DPR_CAP));
renderer.shadowMap.enabled = true;
// The loop asks for a fresh shadow map when it wants one (see shadowTick in app/experience.js).
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
$('stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();
{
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
	t.encoding = THREE.sRGBEncoding;
	scene.background = t;
}
const camera = new THREE.PerspectiveCamera(24, innerWidth / innerHeight, 1, 400);
camera.position.set(-4.1, 52.9, 65.6);

const sky = new THREE.HemisphereLight(C('#b9c6ff'), C('#3a2f3c'), 0.55);
scene.add(sky);
const sun = new THREE.DirectionalLight(C('#ffd9b0'), 1.7);
sun.position.set(-22.6, 26, 14);
sun.target.position.set(-4.6, 0, 0);
scene.add(sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 });
sun.shadow.bias = -0.0008;
sun.shadow.normalBias = 0.045;
scene.add(sun);
const fill = new THREE.DirectionalLight(C('#7f8fd0'), 1.06);
fill.position.set(16, 12, -10);
scene.add(fill);

export { renderer, scene, camera, sky, sun, fill };
