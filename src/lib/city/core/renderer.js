import { THREE } from '../core/three.js';
import { $ } from '../core/env.js';
import { scene, skyTexture, cityLights } from '../core/scene.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
// Sharpness against speed: the cap on device pixels drawn per CSS pixel. ?dpr=1.25 overrides it for testing.
const DPR_CAP = Number(new URLSearchParams(location.search).get('dpr')) || 1.75;
renderer.setPixelRatio(Math.min(devicePixelRatio, DPR_CAP));
renderer.shadowMap.enabled = true;
// The loop asks for a fresh shadow map when it wants one (see shadowTick in app/experience.js).
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.type = THREE.PCFShadowMap;
$('stage').appendChild(renderer.domElement);

scene.background = skyTexture();
const camera = new THREE.PerspectiveCamera(24, innerWidth / innerHeight, 1, 400);
camera.position.set(-4.1, 52.9, 65.6);

const { sky, sun, fill } = cityLights(scene);

export { renderer, scene, camera, sky, sun, fill };
