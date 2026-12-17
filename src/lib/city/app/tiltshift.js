import { THREE } from '../core/three.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { reduce } from '../core/env.js';
import { post, renderer } from '../core/renderer.js';
import { CONTENT } from '../content/places.js';
import { city } from './experience.js';
import { ui } from './state.svelte.js';

// The tilt-shift blur that gives the city its miniature look: part of the screen stays sharp, and
// the city blurs more and more away from it, as a close-up photograph of a model does. The sharp
// part is a circle (or, in the dev panel, a band across the screen), and it follows the camera's
// target (what previews, clicks and hops bring into view, and dragging moves), so what is being
// looked at stays sharp. A building being pointed at is sharp too: the circle glides over to it,
// and back when the pointer leaves. The camera stays put, so the building stays under the pointer. The city (not a room) is drawn into an off-screen picture with 4x
// anti-aliasing, blurred across and then down, and shown with the renderer's own tone mapping and
// color space, so the look otherwise matches. The dev panel's Look section tunes it and can turn
// it off; off, nothing here runs.
const TILT = {
	on: true,
	shape: 'Circle', // or 'Band'
	follow: true, // centered on the camera's target, wherever it is on screen
	x: 0.5, // the center when not following, as shares of the screen from the bottom left
	y: 0.5,
	size: 0.35, // the circle's radius or the band's half-height, as a share of the screen's height
	fade: 0.3, // how far past that the blur takes to reach full strength
	amount: 5 // the full blur, in CSS pixels
};

// One direction of the blur: nine taps along dir, spread by how far this pixel is from the sharp
// part (across the band, or out from the circle's center, measured in screen heights).
const blurShader = (dir) => ({
	uniforms: {
		tDiffuse: { value: null },
		dir: { value: new THREE.Vector2(...dir) },
		px: { value: new THREE.Vector2(1, 1) },
		center: { value: new THREE.Vector2(0.5, 0.5) },
		aspect: { value: 1 },
		circle: { value: 1 },
		size: { value: TILT.size },
		fade: { value: TILT.fade },
		amount: { value: TILT.amount }
	},
	vertexShader: /* glsl */ `
		varying vec2 vUv;
		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
		}`,
	fragmentShader: /* glsl */ `
		uniform sampler2D tDiffuse;
		uniform vec2 dir, px, center;
		uniform float aspect, circle, size, fade, amount;
		varying vec2 vUv;
		void main() {
			vec2 off = vUv - center;
			float d = circle > 0.5 ? length(vec2(off.x * aspect, off.y)) : abs(off.y);
			float t = smoothstep(size, size + fade, d);
			vec2 gap = dir * px * amount * t / 4.0;
			float w[5] = float[](0.1633, 0.1531, 0.1224, 0.0918, 0.051);
			vec4 c = texture2D(tDiffuse, vUv) * w[0];
			for (int i = 1; i < 5; i++) {
				c += texture2D(tDiffuse, vUv + gap * float(i)) * w[i];
				c += texture2D(tDiffuse, vUv - gap * float(i)) * w[i];
			}
			gl_FragColor = c;
		}`
});

let composer = null,
	render = null,
	blurs = [];
const size = new THREE.Vector2(),
	last = new THREE.Vector2(),
	target = new THREE.Vector3(),
	center = new THREE.Vector2();
const make = () => {
	const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
	composer = new EffectComposer(renderer, rt);
	render = new RenderPass(null, null);
	blurs = [blurShader([1, 0]), blurShader([0, 1])].map((sh) => new ShaderPass(sh));
	[render, ...blurs, new OutputPass()].forEach((p) => composer.addPass(p));
	last.set(0, 0);
};
// Where the sharp part is centered, in the picture's coordinates (0 to 1 from the bottom left).
// Following, it is the building being pointed at (unless one is already in view), or else the
// camera's target as drawn, which already allows for the rail's view offset; while riding the
// camera has no target, so it is the screen's center.
const goal = new THREE.Vector2();
const aim = (camera) => {
	if (!TILT.follow) return goal.set(TILT.x, TILT.y);
	if (ui.riding) return goal.set(0.5, 0.5);
	const c = ui.hoverPin && !ui.focus && !ui.previewId && CONTENT.find((p) => p.id === ui.hoverPin);
	if (c) target.set(c.x, c.h / 2, c.z);
	else city.target(target);
	target.project(camera);
	return goal.set(target.x / 2 + 0.5, target.y / 2 + 0.5);
};
// The circle glides to where it should be rather than jumping, unless motion is reduced.
const GLIDE = 8;
let then = 0;
const focusAt = (camera) => {
	const now = performance.now(),
		k = reduce || !then ? 1 : 1 - Math.exp((-GLIDE * Math.min(now - then, 100)) / 1000);
	then = now;
	center.lerp(aim(camera), k);
};
const draw = (scene, camera) => {
	renderer.getSize(size);
	if (!size.equals(last)) {
		last.copy(size);
		composer.setPixelRatio(renderer.getPixelRatio());
		composer.setSize(size.x, size.y);
	}
	focusAt(camera);
	// px is one CSS pixel in the picture's coordinates, so the blur looks the same at any pixel ratio.
	blurs.forEach((b) => {
		const u = b.uniforms;
		u.px.value.set(1 / size.x, 1 / size.y);
		u.center.value.copy(center);
		u.aspect.value = size.x / size.y;
		u.circle.value = TILT.shape === 'Circle' ? 1 : 0;
		u.size.value = TILT.size;
		u.fade.value = TILT.fade;
		u.amount.value = TILT.amount;
	});
	render.scene = scene;
	render.camera = camera;
	composer.render();
};
const setTilt = (on) => {
	TILT.on = on;
	if (on && !composer) make();
	then = 0;
	if (!on && composer) {
		composer.dispose();
		composer = null;
	}
	post.city = on ? draw : null;
};

setTilt(TILT.on);

export { TILT, setTilt };
