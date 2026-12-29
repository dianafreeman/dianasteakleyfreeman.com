import { Timer } from '../core/three.js';
import { reduce } from '../core/env.js';
import { camera, renderer, scene } from '../core/renderer.js';
import { H } from '../threlte/handles.js';
import { city, ride, roomCam, roomScene, viewOffset } from '../camera/cameras.js';
import { moment, ui } from './state.svelte.js';
import { highlight } from './highlight.js';
import { doorStep, visit } from './enter.js';
import { items, roomShadowsNow, roomState, roomStep } from './room.js';
import { driftStep, updatePad } from './preview.js';
import { SHADOWS } from '../look.js';

// One frame of the city: the world's clock, the shadow schedule, what moves (the city's
// animators, the door, the signs, the drift, a ride or the controls), and what to draw.

const timer = new Timer();
let worldNow = 0;
// Drawing the shadow map means drawing the scene a second time. Shadows only change as fast as
// traffic moves, so every few frames is enough (SHADOWS in look.js); with reduced motion nothing
// moves, so rarely. While the camera flies (the pull-back from the intro, a hop to a place) the
// map is held: frames with a shadow pass between frames without made the flight uneven, and
// shadows a little behind the traffic don't show while the view is sweeping. It is drawn again
// as the flight ends. A room stands still, so its map is drawn only when it changes
// (roomShadowsNow in run/room.js).
let shadowTick = 0,
	shadowMode = null,
	wasFlying = false;
const shadowsNow = (mode) => {
	const flying = city.flying,
		landed = wasFlying && !flying;
	wasFlying = flying;
	if (mode === 'room') return roomShadowsNow() || shadowMode !== mode;
	if (shadowMode !== mode || landed) return true;
	if (flying) return false;
	return shadowTick++ % (reduce ? SHADOWS.everyStill : SHADOWS.every) === 0;
};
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
// The theatre's sign: while the theatre is highlighted its blade flickers and its bulbs chase
// (the kit's three bulb materials, userData.flash in build/buildings.js); otherwise it stays
// steady, so it doesn't read as the centerpiece. Each place's glow level (run/highlight.js)
// scales what the sign shows.
const signsStep = (wnow) => {
	H.places.forEach((k, id) => {
		const f = k.flash;
		if (!f) return;
		const hov = ui.hoverPin === id && !ui.focus,
			live = (hov || ui.focus === id) && !reduce,
			glow = k.glow ?? 1;
		let dip = 1;
		if (live) {
			const r = Math.sin(wnow * 0.013 + k.phase * 7) + Math.sin(wnow * 0.0047 + k.phase * 3);
			if (r > 1.93) dip = 0.3;
		}
		f.blade.emissiveIntensity = f.bladeBase * glow * dip;
		const step = Math.floor(wnow / (hov ? 90 : 160));
		f.bulbs.forEach((m, i) => {
			m.emissiveIntensity = f.bulbBase * glow * (!live || (step + i) % 3 !== 0 ? 1 : 0.15);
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
	// A request stands until a frame is drawn (the renderer clears it then): with reduced motion a
	// frame that changes nothing isn't drawn, and a room's map is asked for only once.
	const shadows = shadowsNow(mode);
	renderer.shadowMap.needsUpdate ||= shadows;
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
