import { PerspectiveCamera, WebGLRenderer } from '../core/three.js';
import { scene, skyTexture, cityLights } from '../core/scene.js';
import { CAMERA } from '../look.js';

// The renderer is made by Threlte's <Canvas> (threlte/CityCanvas.svelte), which calls makeRenderer
// with the canvas it created, and only then loads the city. Modules that import renderer read it
// after that, so it is always set by the time they run. The canvas sets the pixel ratio, the
// shadow type and tone mapping from its props, and keeps the renderer sized to the window.
let renderer = null;
const makeRenderer = (canvas) => {
	renderer = new WebGLRenderer({
		canvas,
		antialias: true,
		logarithmicDepthBuffer: true
	});
	// The loop asks for a fresh shadow map when it wants one (see shadowTick in run/frame.js).
	renderer.shadowMap.autoUpdate = false;
	return renderer;
};
// Sharpness against speed: the cap on device pixels drawn per CSS pixel (look.js). ?dpr=1.25
// overrides it for testing.
const DPR_CAP = Number(new URLSearchParams(location.search).get('dpr')) || CAMERA.dprCap;

scene.background = skyTexture();
const camera = new PerspectiveCamera(CAMERA.fov, innerWidth / innerHeight, CAMERA.near, CAMERA.far);
camera.position.set(...CAMERA.start);

const { sky, sun, fill } = cityLights(scene);

// How the city's frames are drawn (threlte/CityFrames.svelte): straight to the screen, unless post.city
// draws the city scene through its own passes (the tilt-shift blur, run/tiltshift.js). Rooms always
// draw straight.
const post = { city: null };

export { renderer, makeRenderer, DPR_CAP, scene, camera, sky, sun, fill, post };
