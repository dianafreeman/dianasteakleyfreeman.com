import { Vector2 } from '../core/three.js';
import { camera, post, renderer, scene } from '../core/renderer.js';
import { createCityComposer } from '../core/lighting.js';
import { createRoomComposer } from '../build/room-kit/roomLook.js';
import { roomCam, roomScene } from '../camera/cameras.js';
import { BUILDING_SCALE } from '../plan.js';
import { TiltShiftPass, tilt } from './tiltshift.js';

// How the city is drawn (threlte/CityFrames.svelte calls post.city each frame): through the
// restyle's composer (core/lighting.js), which draws the scene, grounds it with ambient
// occlusion, adds the bloom round what glows, blurs it with the tilt-shift (run/tiltshift.js,
// which reads the scene's depth, fx.drawn) and tone-maps it. A room is drawn through the room
// kit's composer (build/room-kit/roomLook.js: occlusion that leaves the glows alone, bloom and
// tone mapping), as its reference images were. Both composers are kept at the renderer's size
// and pixel ratio; the dev panel's Look section switches the city's occlusion and bloom (fx).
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
pass.depth = fx.drawn.depthTexture;
// The room's composer is made on the first frame inside a room, so a visit to the city alone
// never allocates its buffers.
let roomComposer = null;
const fit = () => {
	renderer.getSize(size);
	const pr = renderer.getPixelRatio();
	if (size.equals(last) && pr === ratio) return;
	last.copy(size);
	ratio = pr;
	[fx.composer, roomComposer].filter(Boolean).forEach((c) => {
		c.setPixelRatio(pr);
		c.setSize(size.x, size.y);
	});
};
post.city = () => {
	fit();
	fx.composer.render();
};
post.room = () => {
	fit();
	roomComposer ??= createRoomComposer({
		renderer,
		scene: roomScene,
		camera: roomCam,
		width: size.x * ratio,
		height: size.y * ratio
	});
	roomComposer.render();
};

export { fx };
