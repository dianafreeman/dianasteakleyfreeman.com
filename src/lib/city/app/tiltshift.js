import { THREE } from '../core/three.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { reduce } from '../core/env.js';
import { post, renderer } from '../core/renderer.js';
import { CONTENT } from '../content/places.js';
import { OVERVIEW, city } from './experience.js';
import { ui } from './state.svelte.js';

// The blur that gives the city its miniature look, as a close-up photograph of a model has: a
// shallow depth of field. Whatever is as far from the camera as the point in focus is sharp, and
// the further something is in front of or behind it, the blurrier, by the depth each pixel was
// drawn at. As with a real lens, the closer the camera, the shallower the focus: zooming in blurs
// more, zooming out less. At the overview the look is the same on any screen. The focus is the
// place being looked at or entered (from a preview, click or hop), or the building being pointed
// at, or else the camera's target (what dragging moves); it glides between them. While riding, it
// is whatever is in the middle of the screen. The dev panel's Look section tunes it and can turn it off, or swap it for
// the earlier flat blur around a circle or band on the screen.
//
// The city (not a room) is drawn into an off-screen picture with 4x anti-aliasing, keeping its
// depth; blurred across into a second picture and down into a third, both reading that depth
// (neither has depth of its own, since a picture can't be read while it is drawn into); and shown
// with the renderer's own tone mapping and color space, so the look otherwise matches. Off,
// nothing here runs.
const TILT = {
	on: true,
	shape: 'Depth', // or the flat 'Circle' or 'Band'
	// depth: at the overview, the blur in CSS pixels of something far, far behind the focus;
	// twice as far as the focus blurs half that. Up to max.
	strength: 24,
	// depth: how much nearer or further than the focus stays fully sharp, in the city's units
	// (about a building's depth).
	keep: 2,
	// depth: what is nearer than the focus blurs this share as much as what is as far behind it,
	// so what passes in front (the L, say) doesn't hide what is in focus.
	near: 0.4,
	max: 12, // the most any pixel blurs, in CSS pixels
	follow: true, // flat: centered on the camera's target, wherever it is on screen
	x: 0.5, // flat: the center when not following, as shares of the screen from the bottom left
	y: 0.5,
	size: 0.35, // flat: the circle's radius or the band's half-height, as a share of the screen's height
	fade: 0.3, // flat: how far past that the blur takes to reach full strength
	amount: 5 // flat: the full blur, in CSS pixels
};
const MODES = { Band: 0, Circle: 1, Depth: 2 };

// One direction of the blur: nine taps along dir, spread by how much this pixel blurs. With depth,
// that is from its distance (decoded from the logarithmic depth buffer) against the focus's:
// strength × scale × (|distance − focus| − keep) / distance, times near for what is in front. Flat, it is from how far the
// pixel is from the sharp part (across the band, or out from the circle's center).
const blurShader = (dir) => ({
	uniforms: {
		tDiffuse: { value: null },
		tDepth: { value: null },
		dir: { value: new THREE.Vector2(...dir) },
		px: { value: new THREE.Vector2(1, 1) },
		mode: { value: 2 },
		logFar: { value: 1 },
		focus: { value: 50 },
		auto: { value: 0 },
		scale: { value: 1 },
		strength: { value: TILT.strength },
		keep: { value: TILT.keep },
		near: { value: TILT.near },
		maxBlur: { value: TILT.max },
		center: { value: new THREE.Vector2(0.5, 0.5) },
		aspect: { value: 1 },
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
		uniform sampler2D tDiffuse, tDepth;
		uniform vec2 dir, px, center;
		uniform float mode, logFar, focus, auto, scale, strength, keep, near, maxBlur, aspect, size, fade, amount;
		varying vec2 vUv;
		float distanceAt(vec2 uv) {
			return exp2(texture2D(tDepth, uv).x * logFar) - 1.0;
		}
		float blurOf(float d, float f) {
			return min(strength * scale * max(abs(d - f) - keep, 0.0) / d * (d < f ? near : 1.0), maxBlur);
		}
		void main() {
			bool depth = mode > 1.5;
			float blur, here, f;
			if (depth) {
				f = auto > 0.5 ? distanceAt(vec2(0.5)) : focus;
				here = distanceAt(vUv);
				blur = blurOf(here, f);
			} else {
				vec2 off = vUv - center;
				float d = mode > 0.5 ? length(vec2(off.x * aspect, off.y)) : abs(off.y);
				blur = min(amount * smoothstep(size, size + fade, d), maxBlur);
			}
			vec2 gap = dir * px * blur / 4.0;
			float w[5] = float[](0.1633, 0.1531, 0.1224, 0.0918, 0.051);
			vec4 c = texture2D(tDiffuse, vUv) * w[0];
			float sum = w[0];
			for (int i = 1; i < 5; i++) {
				for (int s = -1; s <= 1; s += 2) {
					vec2 uv = vUv + gap * float(i * s);
					float k = w[i];
					// With depth, something nearer than this pixel only shows in its blur if it is
					// itself blurred enough to reach this far: a sharp building doesn't glow into the
					// soft background behind it.
					if (depth) {
						float there = distanceAt(uv);
						if (there < here * 0.98 && blurOf(there, f) < blur * float(i) / 4.0) k = 0.0;
					}
					c += texture2D(tDiffuse, uv) * k;
					sum += k;
				}
			}
			gl_FragColor = c / sum;
		}`
});

let pics = null, // the scene's picture (with depth), then the two blurred ones
	blurs = [],
	output = null;
const size = new THREE.Vector2(),
	last = new THREE.Vector2(),
	target = new THREE.Vector3(),
	center = new THREE.Vector2();
const make = () => {
	const opts = { type: THREE.HalfFloatType, depthBuffer: false };
	pics = [
		new THREE.WebGLRenderTarget(1, 1, {
			type: THREE.HalfFloatType,
			samples: 4,
			depthTexture: new THREE.DepthTexture(1, 1)
		}),
		new THREE.WebGLRenderTarget(1, 1, opts),
		new THREE.WebGLRenderTarget(1, 1, opts)
	];
	blurs = [blurShader([1, 0]), blurShader([0, 1])].map(
		(sh) => new FullScreenQuad(new THREE.ShaderMaterial(sh))
	);
	output = new OutputPass();
	last.set(0, 0);
};
// What is in focus: the place being entered or looked at, from the moment it is chosen (so it is
// sharp while the camera flies to it, not only once it arrives); else the building being pointed
// at; else the camera's target.
const focusPoint = () => {
	const id = ui.focus || ui.previewId || ui.hoverPin,
		c = id && CONTENT.find((p) => p.id === id);
	return c ? target.set(c.x, c.h / 2, c.z) : city.target(target);
};
// The focus point moves through the city to where it should be rather than jumping. While the
// camera flies, it moves with the flight, from where it was when the flight set off to its new
// place, eased the same way, so the two arrive together; otherwise it glides (at once with reduced
// motion). How far it is and where it is on screen are measured from the camera every frame, so a
// moving camera never leaves the focus behind. The flat blur's sharp part is centered on it as drawn (in the picture's coordinates, 0
// to 1 from the bottom left, which already allows for the rail's view offset), or on the screen's
// center while riding.
const GLIDE = 8;
const at = new THREE.Vector3(),
	from = new THREE.Vector3(),
	v = new THREE.Vector3();
let then = 0,
	focus = 50,
	flightStart = null;
const glide = (camera) => {
	const now = performance.now(),
		k = reduce || !then ? 1 : 1 - Math.exp((-GLIDE * Math.min(now - then, 100)) / 1000);
	then = now;
	const fl = city.flight;
	if (fl) {
		if (fl.start !== flightStart) {
			flightStart = fl.start;
			from.copy(at);
		}
		at.lerpVectors(from, focusPoint(), fl.along);
	} else {
		flightStart = null;
		at.lerp(focusPoint(), k);
	}
	camera.updateMatrixWorld();
	focus = Math.max(0.5, -v.copy(at).applyMatrix4(camera.matrixWorldInverse).z);
	if (!TILT.follow) center.set(TILT.x, TILT.y);
	else if (ui.riding) center.set(0.5, 0.5);
	else {
		v.copy(at).project(camera);
		center.set(v.x / 2 + 0.5, v.y / 2 + 0.5);
	}
};
const draw = (scene, camera) => {
	renderer.getSize(size);
	if (!size.equals(last)) {
		last.copy(size);
		const r = renderer.getPixelRatio();
		pics.forEach((p) => p.setSize(Math.round(size.x * r), Math.round(size.y * r)));
	}
	glide(camera);
	// The overview's distance on this screen: there, the blur is the same on any screen.
	const ref = OVERVIEW.p.distanceTo(OVERVIEW.t);
	// px is one CSS pixel in the picture's coordinates, so the blur looks the same at any pixel ratio.
	blurs.forEach((b, i) => {
		const u = b.material.uniforms;
		u.tDiffuse.value = pics[i].texture;
		u.tDepth.value = pics[0].depthTexture;
		u.px.value.set(1 / size.x, 1 / size.y);
		u.mode.value = MODES[TILT.shape] ?? 2;
		u.logFar.value = Math.log2(camera.far + 1);
		u.focus.value = focus;
		u.auto.value = ui.riding ? 1 : 0;
		u.scale.value = ui.riding ? 1 : ref / focus;
		u.strength.value = TILT.strength;
		u.keep.value = TILT.keep;
		u.near.value = TILT.near;
		u.maxBlur.value = TILT.max;
		u.center.value.copy(center);
		u.aspect.value = size.x / size.y;
		u.size.value = TILT.size;
		u.fade.value = TILT.fade;
		u.amount.value = TILT.amount;
	});
	renderer.setRenderTarget(pics[0]);
	renderer.render(scene, camera);
	blurs.forEach((b, i) => {
		renderer.setRenderTarget(pics[i + 1]);
		b.render(renderer);
	});
	output.renderToScreen = true;
	output.render(renderer, null, pics[2]);
};
const setTilt = (on) => {
	TILT.on = on;
	if (on && !pics) make();
	then = 0;
	if (!on && pics) {
		pics.forEach((p) => p.dispose());
		blurs.forEach((b) => {
			b.material.dispose();
			b.dispose();
		});
		output.dispose();
		pics = null;
	}
	post.city = on ? draw : null;
};

setTilt(TILT.on);

export { TILT, MODES, setTilt };
