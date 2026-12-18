import {
	HalfFloatType,
	ShaderMaterial,
	Vector2,
	Vector3,
	WebGLRenderTarget
} from '../core/three.js';
import { FullScreenQuad, Pass } from 'three/addons/postprocessing/Pass.js';
import { reduce } from '../core/env.js';
import { CONTENT } from '../content/places.js';
import { OVERVIEW, city } from '../camera/cameras.js';
import { ui } from './state.svelte.js';
import { TILT } from '../look.js';

// The blur that gives the city its miniature look, as a close-up photograph of a model has: a
// shallow depth of field. Whatever is as far from the camera as the point in focus is sharp, and
// the further something is in front of or behind it, the blurrier, by the depth each pixel was
// drawn at. As with a real lens, the closer the camera, the shallower the focus: zooming in blurs
// more, zooming out less. At the overview the look is the same on any screen. The focus is the
// place being looked at or entered (from a preview, click or hop), or the building being pointed
// at, or else the camera's target (what dragging moves); it glides between them. While riding,
// depth would soften the skyscrapers passing by, so the blur is the flat circle around the middle
// of the screen instead (TILT.ride). The settings are TILT in look.js; the dev panel's Look section
// tunes them and can turn the blur off, or swap it for the flat blur around a circle or band on the
// screen.
//
// The blur is a pass in the city's composer (run/post.js), after the occlusion and bloom and
// before the output: the picture so far is blurred across into a picture of its own and then
// down, both reading the depth the scene was drawn with (pass.depth, core/lighting.js). A pixel
// in focus is passed through without the blur's taps. Off, the pass is skipped.
const MODES = { Band: 0, Circle: 1, Depth: 2 };

// One direction of the blur: nine taps along dir, spread by how much this pixel blurs. With depth,
// that is from its distance (decoded from the perspective depth buffer) against the focus's:
// strength × scale × (|distance − focus| − keep) / distance, times near for what is in front. Flat, it is from how far the
// pixel is from the sharp part (across the band, or out from the circle's center).
const blurShader = (dir) => ({
	uniforms: {
		tDiffuse: { value: null },
		tDepth: { value: null },
		dir: { value: new Vector2(...dir) },
		px: { value: new Vector2(1, 1) },
		mode: { value: 2 },
		cameraNear: { value: 1 },
		cameraFar: { value: 400 },
		focus: { value: 50 },
		auto: { value: 0 },
		scale: { value: 1 },
		strength: { value: TILT.strength },
		keep: { value: TILT.keep },
		near: { value: TILT.near },
		maxBlur: { value: TILT.max },
		center: { value: new Vector2(0.5, 0.5) },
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
		uniform float mode, cameraNear, cameraFar, focus, auto, scale, strength, keep, near, maxBlur, aspect, size, fade, amount;
		varying vec2 vUv;
		float distanceAt(vec2 uv) {
			float z = texture2D(tDepth, uv).x;
			return cameraNear * cameraFar / (cameraFar - z * (cameraFar - cameraNear));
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
			// In focus: the taps would all land on this pixel, so skip them.
			if (blur < 0.02) {
				gl_FragColor = texture2D(tDiffuse, vUv);
				return;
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
const at = new Vector3(),
	from = new Vector3(),
	v = new Vector3();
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
// The pass: blurs the composer's picture across into its own, then down into the composer's
// next buffer. depth is the depth the scene was drawn with (core/lighting.js, run/post.js).
class TiltShiftPass extends Pass {
	constructor(camera) {
		super();
		this.camera = camera;
		this.depth = null;
		this.enabled = TILT.on;
		this.across = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false });
		this.blurs = [blurShader([1, 0]), blurShader([0, 1])].map(
			(sh) => new FullScreenQuad(new ShaderMaterial({ ...sh, depthTest: false, depthWrite: false }))
		);
	}
	setSize(w, h) {
		this.across.setSize(w, h);
	}
	render(renderer, writeBuffer, readBuffer) {
		const camera = this.camera;
		size.set(readBuffer.width, readBuffer.height);
		const r = renderer.getPixelRatio();
		glide(camera);
		// The overview's distance on this screen: there, the blur is the same on any screen.
		const ref = OVERVIEW.p.distanceTo(OVERVIEW.t);
		// px is one CSS pixel in the picture's coordinates, so the blur looks the same at any pixel
		// ratio.
		this.blurs.forEach((b, i) => {
			const u = b.material.uniforms;
			u.tDiffuse.value = i ? this.across.texture : readBuffer.texture;
			u.tDepth.value = this.depth;
			u.px.value.set(r / size.x, r / size.y);
			u.mode.value = MODES[ui.riding ? TILT.ride : TILT.shape] ?? 2;
			u.cameraNear.value = camera.near;
			u.cameraFar.value = camera.far;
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
		renderer.setRenderTarget(this.across);
		this.blurs[0].render(renderer);
		renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
		this.blurs[1].render(renderer);
	}
	dispose() {
		this.across.dispose();
		this.blurs.forEach((b) => {
			b.material.dispose();
			b.dispose();
		});
	}
}
const size = new Vector2(),
	target = new Vector3(),
	center = new Vector2();
// Where the pass is kept once run/post.js has made it, so the dev panel can switch it.
const tilt = { pass: null };
const setTilt = (on) => {
	TILT.on = on;
	then = 0;
	if (tilt.pass) tilt.pass.enabled = on;
};

export { TILT, MODES, TiltShiftPass, tilt, setTilt };
