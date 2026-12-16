import { THREE } from '../core/three.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { post, renderer } from '../core/renderer.js';

// A tilt-shift blur for the dev panel's Look section, to try the miniature look: a band across
// the screen stays sharp, and the city blurs more and more above and below it, as a close-up
// photograph of a model does. While it is on, the city (not a room) is drawn into an off-screen
// picture with 4x anti-aliasing, blurred across and then down, and shown with the renderer's own
// tone mapping and color space, so the look otherwise matches. Off, nothing here runs.
const TILT = {
	on: false,
	focus: 0.45, // where the sharp band sits, as a share of the screen's height from the bottom
	band: 0.1, // half its height, the same way
	fade: 0.3, // how far past the band the blur takes to reach full strength
	amount: 5 // the full blur, in CSS pixels
};

// One direction of the blur: nine taps along dir, spread by how far this pixel is from the band.
const blurShader = (dir) => ({
	uniforms: {
		tDiffuse: { value: null },
		dir: { value: new THREE.Vector2(...dir) },
		px: { value: new THREE.Vector2(1, 1) },
		focus: { value: TILT.focus },
		band: { value: TILT.band },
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
		uniform vec2 dir, px;
		uniform float focus, band, fade, amount;
		varying vec2 vUv;
		void main() {
			float t = smoothstep(band, band + fade, abs(vUv.y - focus));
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
	last = new THREE.Vector2();
const make = () => {
	const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
	composer = new EffectComposer(renderer, target);
	render = new RenderPass(null, null);
	blurs = [blurShader([1, 0]), blurShader([0, 1])].map((sh) => new ShaderPass(sh));
	[render, ...blurs, new OutputPass()].forEach((p) => composer.addPass(p));
	last.set(0, 0);
};
const draw = (scene, camera) => {
	renderer.getSize(size);
	if (!size.equals(last)) {
		last.copy(size);
		composer.setPixelRatio(renderer.getPixelRatio());
		composer.setSize(size.x, size.y);
	}
	// px is one CSS pixel in the picture's coordinates, so the blur looks the same at any pixel ratio.
	blurs.forEach((b) => {
		const u = b.uniforms;
		u.px.value.set(1 / size.x, 1 / size.y);
		u.focus.value = TILT.focus;
		u.band.value = TILT.band;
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
	if (!on && composer) {
		composer.dispose();
		composer = null;
	}
	post.city = on ? draw : null;
};

export { TILT, setTilt };
