import CameraControls from 'camera-controls';
import {
	Box3,
	Matrix4,
	Quaternion,
	Raycaster,
	Sphere,
	Spherical,
	Vector2,
	Vector3,
	Vector4
} from '../core/three.js';
import { cubicInOut as ease } from 'svelte/easing';
import { reduce } from '../core/env.js';

// camera-controls asks for the classes it uses, so three can be tree-shaken.
CameraControls.install({
	THREE: { Vector2, Vector3, Vector4, Quaternion, Matrix4, Spherical, Box3, Sphere, Raycaster }
});
const A = CameraControls.ACTION;

// A camera and what moves it. camera-controls handles the visitor's dragging, zooming and
// panning: their limits, their smoothing, and the box the view's center may be panned within.
// Scripted moves are flights: a straight path with eased speed over a fixed time. They can go
// closer or steeper than the limits; once the visitor has the camera back, it is pulled inside.
const rig = (camera, dom, settings = {}) => {
	const cc = new CameraControls(camera, dom);
	Object.assign(cc, settings);
	cc.enabled = false;
	let flight = null;
	let box = null;
	const p = new Vector3(),
		t = new Vector3(),
		q = new Vector3();
	const out = (v, lo, hi) => v < lo - 1e-6 || v > hi + 1e-6;
	// Pulls the pose inside the pan box and the limits. Only a scripted pose can be outside, so this
	// does nothing while the visitor's own moves settle.
	const keep = () => {
		if (box) {
			r.target(t);
			box.clampPoint(t, q);
			if (q.distanceToSquared(t) > 1e-8) r.set(r.position(p).add(q).sub(t), q);
		}
		const az = cc.azimuthAngle,
			pol = cc.polarAngle;
		if (
			out(az, cc.minAzimuthAngle, cc.maxAzimuthAngle) ||
			out(pol, cc.minPolarAngle, cc.maxPolarAngle)
		)
			cc.rotateTo(az, pol, false);
		if (out(cc.distance, cc.minDistance, cc.maxDistance)) cc.dollyTo(cc.distance, false);
	};
	const r = {
		cc,
		// Whether the visitor can move the camera.
		get enabled() {
			return cc.enabled;
		},
		set enabled(on) {
			cc.enabled = on;
		},
		// Where the camera is and what it looks at, as they are this frame.
		position: (out = new Vector3()) => cc.getPosition(out, false),
		target: (out = new Vector3()) => cc.getTarget(out, false),
		pose: () => ({ p: r.position(), t: r.target() }),
		set: (pos, target) => cc.setLookAt(pos.x, pos.y, pos.z, target.x, target.y, target.z, false),
		// Flies to pos looking at target over dur ms, then calls after. With reduced motion it jumps.
		fly(pos, target, dur, after) {
			if (reduce) {
				flight = null;
				r.set(pos, target);
				after && after();
				return;
			}
			flight = {
				p0: r.position(),
				t0: r.target(),
				p1: pos,
				t1: target,
				start: performance.now(),
				dur,
				after
			};
		},
		get flying() {
			return !!flight;
		},
		// The current flight, if any: when it started (so a new one can be told from the last) and
		// how far along it is, eased as the camera moves (0 to 1).
		get flight() {
			if (!flight) return null;
			const k = Math.min(1, (performance.now() - flight.start) / flight.dur);
			return { start: flight.start, along: ease(k) };
		},
		stop() {
			flight = null;
		},
		// Each frame: advance the flight (early, so what follows sees the new pose), then update
		// the camera from the controls.
		advance(now) {
			if (!flight) return;
			const k = Math.min(1, (now - flight.start) / flight.dur),
				e = ease(k);
			r.set(p.lerpVectors(flight.p0, flight.p1, e), t.lerpVectors(flight.t0, flight.t1, e));
			if (k === 1) {
				const after = flight.after;
				flight = null;
				after && after();
			}
		},
		// The box the view's center stays within while the visitor has the camera.
		bounds(b) {
			box = b;
			cc.setBoundary(b);
		},
		update(dt) {
			if (cc.enabled && !flight) keep();
			cc.update(dt);
		},
		// Which gestures do what. With dragPans, a drag (left button, or one finger) slides the view
		// along the ground like a map instead of turning it, and nothing turns it by hand; otherwise
		// a drag turns it and, with pan, the right button or two fingers slide it.
		inputs({ rotate = true, zoom = true, pan = false, dragPans = false }) {
			const drag = dragPans ? A.TRUCK : rotate ? A.ROTATE : A.NONE;
			Object.assign(cc.mouseButtons, {
				left: drag,
				middle: zoom ? A.DOLLY : A.NONE,
				right: !dragPans && pan ? A.SCREEN_PAN : A.NONE,
				wheel: zoom ? A.DOLLY : A.NONE
			});
			Object.assign(cc.touches, {
				one: dragPans ? A.TOUCH_TRUCK : rotate ? A.TOUCH_ROTATE : A.NONE,
				two: zoom
					? dragPans
						? A.TOUCH_DOLLY_TRUCK
						: pan
							? A.TOUCH_DOLLY_SCREEN_PAN
							: A.TOUCH_DOLLY
					: A.NONE,
				three: A.NONE
			});
		}
	};
	return r;
};

export { rig };
