import { THREE } from '../core/three.js';
import { scene, skyTexture, cityLights } from '../core/scene.js';

// The renderer is made by Threlte's <Canvas> (app/CityCanvas.svelte), which calls makeRenderer
// with the canvas it created, and only then loads the city. Modules that import renderer read it
// after that, so it is always set by the time they run. The canvas sets the pixel ratio, the
// shadow type and tone mapping from its props, and keeps the renderer sized to the window.
let renderer = null;
const makeRenderer = (canvas) => {
	renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true });
	// The loop asks for a fresh shadow map when it wants one (see shadowTick in app/experience.js).
	renderer.shadowMap.autoUpdate = false;
	return renderer;
};
// Sharpness against speed: the cap on device pixels drawn per CSS pixel. ?dpr=1.25 overrides it for testing.
const DPR_CAP = Number(new URLSearchParams(location.search).get('dpr')) || 1.5;

scene.background = skyTexture();
const camera = new THREE.PerspectiveCamera(24, innerWidth / innerHeight, 1, 400);
camera.position.set(-4.1, 52.9, 65.6);

const { sky, sun, fill } = cityLights(scene);

// How the city's frames are drawn (app/CityFrames.svelte): straight to the screen, unless a dev
// experiment sets post.city to draw the city scene through its own passes (dev/tiltshift.js).
// Rooms always draw straight.
const post = { city: null };

export { renderer, makeRenderer, DPR_CAP, scene, camera, sky, sun, fill, post };
