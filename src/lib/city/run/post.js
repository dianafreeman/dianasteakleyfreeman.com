import { Vector2 } from '../core/three.js';
import { camera, post, renderer, scene } from '../core/renderer.js';
import { createCityComposer } from '../core/lighting.js';
import { BUILDING_SCALE } from '../plan.js';
import { TiltShiftPass, tilt } from './tiltshift.js';

// How the city is drawn (threlte/CityFrames.svelte calls post.city each frame): through the
// restyle's composer (core/lighting.js), which draws the scene, grounds it with ambient
// occlusion, adds the bloom round what glows, blurs it with the tilt-shift (run/tiltshift.js,
// which reads the occlusion pass's depth) and tone-maps it. Rooms draw straight. The composer is
// kept at the renderer's size and pixel ratio; the dev panel's Look section switches the
// occlusion and the bloom (fx).
const size = new Vector2(),
	last = new Vector2();
let ratio = 0;
const pass = new TiltShiftPass(camera);
tilt.pass = pass;
renderer.getSize(size);
const r = renderer.getPixelRatio();
const fx = createCityComposer({
	renderer,
	scene,
	camera,
	width: size.x * r,
	height: size.y * r,
	scale: BUILDING_SCALE,
	passes: [pass]
});
pass.depth = fx.occlusion.depthTexture;
const draw = () => {
	renderer.getSize(size);
	const pr = renderer.getPixelRatio();
	if (!size.equals(last) || pr !== ratio) {
		last.copy(size);
		ratio = pr;
		fx.composer.setPixelRatio(pr);
		fx.composer.setSize(size.x, size.y);
	}
	fx.composer.render();
};
post.city = draw;

export { fx };
