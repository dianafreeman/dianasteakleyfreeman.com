import { PerspectiveCamera, Vector3, WebGLRenderer } from '../core/three.js';
import { scene, skyTexture } from '../core/scene.js';
import { configureRenderer, createCityLights } from './lighting.js';
import { BUILDING_SCALE, LAND } from '../plan.js';
import { CAMERA } from '../look.js';
import { isMobile } from '../ui/breakpoints.js';

// The renderer is made by Threlte's <Canvas> (threlte/CityCanvas.svelte), which calls makeRenderer
// with the canvas it created, and only then loads the city. Modules that import renderer read it
// after that, so it is always set by the time they run. The canvas sets the pixel ratio, the
// shadow type and tone mapping from its props (the same as configureRenderer's), and keeps the
// renderer sized to the window. The city's lights (core/lighting.js) need the renderer to bake
// their environment, so they are made here too: lights.key casts the shadows, lights.rim picks
// out edges from behind, lights.fill is the hemisphere. Their shadow reaches the whole board.
let renderer = null;
const lights = {};
const makeRenderer = (canvas) => {
	renderer = configureRenderer(new WebGLRenderer({ canvas, antialias: true }));
	// The loop asks for a fresh shadow map when it wants one (see shadowTick in run/frame.js).
	renderer.shadowMap.autoUpdate = false;
	Object.assign(
		lights,
		createCityLights({
			scene,
			renderer,
			center: new Vector3((LAND.x0 + LAND.x1) / 2, 0, 0),
			radius: 24,
			scale: BUILDING_SCALE
		})
	);
	return renderer;
};
// Sharpness against speed: the cap on device pixels drawn per CSS pixel (look.js), lower on a
// phone. ?dpr=1.25 overrides it for testing.
const DPR_DEFAULT = isMobile() ? CAMERA.dprCapPhone : CAMERA.dprCap;
const DPR_CAP = Number(new URLSearchParams(location.search).get('dpr')) || DPR_DEFAULT;

scene.background = skyTexture();
const camera = new PerspectiveCamera(CAMERA.fov, innerWidth / innerHeight, CAMERA.near, CAMERA.far);
camera.position.set(...CAMERA.start);

// How frames are drawn (threlte/CityFrames.svelte): straight to the screen until run/post.js sets
// post.city, which draws the city scene through its passes (occlusion, bloom, the tilt-shift blur
// and tone mapping), and post.room, which draws a room through the room kit's.
const post = { city: null, room: null };

export { renderer, makeRenderer, DPR_CAP, DPR_DEFAULT, scene, camera, lights, post };
