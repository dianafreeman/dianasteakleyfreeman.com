import { Timer } from '../core/three.js';
import { reduce } from '../core/env.js';
import { camera, renderer, scene } from '../core/renderer.js';
import { active } from '../content/places.js';
import { H } from '../threlte/handles.js';
import { city, ride, roomCam, roomScene, viewOffset } from '../camera/cameras.js';
import { moment, ui } from './state.svelte.js';
import { highlight } from './highlight.js';
import { doorStep, visit } from './enter.js';
import { items, roomState, roomStep } from './room.js';
import { driftStep, updatePad } from './preview.js';
import { SHADOWS } from '../look.js';

// One frame of the city: the world's clock, the shadow schedule, what moves (the city's
// animators, the door, the signs, the drift, a ride or the controls), and what to draw.

const timer = new Timer();
let worldNow = 0;
// Drawing the shadow map means drawing the scene a second time. Shadows only change as fast as
// traffic moves, so every few frames is enough (SHADOWS in look.js); with reduced motion nothing
// moves, so rarely.
let shadowTick = 0,
	shadowMode = null;
// With reduced motion nothing moves on its own, so a frame is only drawn when something it shows
// has changed: the camera, the window, or what is pointed at, previewed or open. Once a second it
// draws anyway, in case a change came from somewhere else.
let lastKey = '',
	lastDraw = 0;
const unchanged = (cam, now) => {
	if (!reduce) return false;
	const key = [
		...cam.position.toArray(),
		...cam.quaternion.toArray(),
		...cam.projectionMatrix.elements,
		ui.mode,
		ui.hoverPin,
		ui.focus,
		ui.previewId,
		roomState.preview?.data?.id,
		roomState.hover?.data?.id,
		items().length,
		visit.openDoor ? Math.min(1, (now - visit.openDoor.start) / 900) : -1
	].join();
	if (key === lastKey && now - lastDraw < 1000) return true;
	lastKey = key;
	lastDraw = now;
	return false;
};
// Each open place's sign: the theatre's neon flickers and its bulbs chase while it is
// highlighted, the plaques brighten, City Hall's flag waves.
const signsStep = (wnow) => {
	const hoverPin = ui.hoverPin,
		focus = ui.focus;
	H.pins.forEach(({ c, pin, neon, bulbs, glowL, base, isNeon }) => {
		pin.visible = active(c);
		const hov = hoverPin === c.id && !focus,
			live = (hov || focus === c.id) && !reduce;
		let f = 1;
		// The theatre's sign stays steady until it's highlighted, so it doesn't read as the
		// centerpiece.
		if (isNeon && live) {
			const r =
				Math.sin(wnow * 0.013 + pin.userData.phase * 7) +
				Math.sin(wnow * 0.0047 + pin.userData.phase * 3);
			if (r > 1.93) f = 0.3;
		}
		const v = (isNeon ? (hov ? 3.2 : 2.0) : hov ? base * 1.45 : base) * f;
		neon.color.setRGB(v, v, v);
		if (glowL) glowL.intensity = (hov ? 1.0 : 0.55) * f;
		const fl = H.places.get(c.id).g.userData.flag;
		if (fl && !reduce) fl.rotation.y = Math.sin(wnow * 0.002) * 0.25;
		const step = Math.floor(wnow / (hov ? 90 : 160));
		bulbs.forEach((bl, i) => {
			bl.material = !live || (step + Math.floor(i / 2)) % 3 !== 0 ? H.bulbs.on : H.bulbs.off;
		});
	});
};
// Moves what moves and returns the scene and camera to draw, or null when nothing needs drawing.
// threlte/CityFrames.svelte runs it from Threlte's scheduler.
const frame = (now) => {
	timer.update(now);
	const dt = Math.min(timer.getDelta(), 0.05);
	// The world's own clock: traffic, water, signs and the slow drift. A moment (dev/moments.js)
	// stops it, so the frame holds still, unless it was asked to run live. The camera, doors and
	// screens keep real time.
	const wdt = moment.id && !moment.live ? 0 : dt;
	worldNow += wdt * 1000;
	const wnow = worldNow;
	if (ui.covered) return null;
	const mode = ui.mode;
	renderer.shadowMap.needsUpdate =
		shadowMode !== mode || shadowTick++ % (reduce ? SHADOWS.everyStill : SHADOWS.every) === 0;
	shadowMode = mode;
	city.advance(now);
	doorStep(now);
	// Inside a room the city isn't drawn, so nothing in it needs to move. With reduced motion
	// nothing moves at all; everything stands where the city placed it when built.
	const cityLive = !reduce && mode !== 'room';
	if (cityLive) H.tick(wdt, wnow);
	viewOffset();
	if (mode === 'room') {
		roomStep(now, dt);
		return unchanged(roomCam, now) ? null : [roomScene, roomCam];
	}
	highlight(dt);
	signsStep(wnow);
	driftStep(now, wdt);
	if (ride.step) ride.step(wdt, now);
	else city.update(dt);
	updatePad();
	return unchanged(camera, now) ? null : [scene, camera];
};

export { frame };
