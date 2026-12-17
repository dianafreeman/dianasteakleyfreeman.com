import { Box3, MathUtils, PerspectiveCamera, Scene } from '../core/three.js';
import { V, reduce } from '../core/env.js';
import { camera, renderer, scene } from '../core/renderer.js';
import { roomLights } from '../core/scene.js';
import { CAMERA, POSES, RIG } from '../look.js';
import { isMobile } from '../ui/breakpoints.js';
import { ui } from '../run/state.svelte.js';
import { rig } from './rig.js';

// The two cameras and what moves them: the city's (dragged over the board and zoomed, turned by
// the city itself) and a room's (turned and zoomed within the room's open front), each on a rig
// (camera/rig.js). Also the poses the city returns to, the lens, the view offset that keeps the
// city centered beside the rail, and the resize that keeps it all fitted to the window.

// The city camera. The visitor drags the view's center over the board (only the board) and
// zooms; the city turns by itself (see run/preview.js).
const city = rig(camera, renderer.domElement, { ...RIG.city });
city.bounds(new Box3(V(...RIG.bounds[0]), V(...RIG.bounds[1])));
const OVERVIEW = { p: camera.position.clone(), t: V(...POSES.overviewTarget) };
const OPENING = { p: V(...POSES.opening.p), t: V(...POSES.opening.t) };
// When the visitor last moved the city camera (performance.now()); the drift waits on it.
const touch = { at: -Infinity };
['controlstart', 'control'].forEach((type) =>
	city.cc.addEventListener(type, () => {
		touch.at = performance.now();
	})
);
const OV_DIR = OVERVIEW.p.clone().sub(OVERVIEW.t),
	OV_D = OV_DIR.length(),
	// The overview sits closer than the starting pose so the in-focus middle of the tilt-shift
	// fills more of the screen.
	OV_ZOOM = POSES.overviewZoom;
OV_DIR.normalize();
const fitOverview = () => {
	const railW = isMobile() ? 0 : ui.rail.w,
		avail = Math.max(320, innerWidth - railW),
		aspect = avail / innerHeight;
	const k = MathUtils.clamp(1.2 / aspect, 0.82, 1.8),
		d = OV_D * k * OV_ZOOM;
	city.cc.maxDistance = Math.max(110, d + 12);
	OVERVIEW.p.copy(OVERVIEW.t).add(OV_DIR.clone().multiplyScalar(d));
};
const atOpening = () => city.set(OPENING.p, OPENING.t);

// The room camera and scene. Inside, the visitor can turn and zoom within the room's open front,
// but not pan.
const roomScene = new Scene();
roomScene.background = scene.background;
const roomCam = new PerspectiveCamera(
	CAMERA.room.fov,
	innerWidth / innerHeight,
	CAMERA.room.near,
	CAMERA.room.far
);
const room = rig(roomCam, renderer.domElement, { ...RIG.room });
roomLights(roomScene);
const sph = (az, pol, r, t) =>
	V(
		t.x + Math.sin(az) * Math.sin(pol) * r,
		t.y + Math.cos(pol) * r,
		t.z + Math.cos(az) * Math.sin(pol) * r
	);
// The view of a room from its open front.
const roomHome = () => ({
	p: sph(0.78, 0.98, isMobile() ? 18 : 14.5, V(0, 1.0, 0)),
	t: V(0, 1.0, 0)
});

// Rides (run/rides/) take over the city camera: ride.step runs each frame in place of the
// controls, and ride.fov is their lens while one is on.
const ride = { step: null, fov: 0 };
const lens = () => {
	camera.fov = ride.fov || (camera.aspect < CAMERA.tallBelow ? CAMERA.fovTall : CAMERA.fov);
	camera.updateProjectionMatrix();
};
// The pointer over the canvas: a hand to grab the view, or a finger over something clickable.
const cursor = (on) => {
	renderer.domElement.style.cursor = on ? 'pointer' : 'grab';
};

// The canvas keeps the renderer sized to the window (see threlte/CityCanvas.svelte); the cameras
// and controls follow here.
const resize = () => {
	camera.aspect = innerWidth / innerHeight;
	lens();
	roomCam.aspect = camera.aspect;
	roomCam.fov = camera.aspect < CAMERA.tallBelow ? CAMERA.room.fovTall : CAMERA.room.fov;
	roomCam.updateProjectionMatrix();
	fitOverview();
	const m = isMobile();
	// Dragging slides the city like a map and pinching or the wheel zooms; nothing turns it by
	// hand. On a phone the tilt is fixed. A room is a composed shot that only turns, on desktop.
	city.inputs({ rotate: false, zoom: true, dragPans: true });
	city.cc.minPolarAngle = m ? RIG.phoneTilt : RIG.city.minPolarAngle;
	city.cc.maxPolarAngle = m ? RIG.phoneTilt : RIG.city.maxPolarAngle;
	room.inputs({ rotate: !m, zoom: !m });
	ui.mobile = m;
};
addEventListener('resize', resize);
resize();

// Each frame, the view shifts so the city centers in the space beside the rail (or above the
// phone's card sheet), easing as the rail comes and goes.
const vOff = { x: 0, y: 0 };
const viewOffset = () => {
	const desk = !isMobile(),
		clear = ui.introOn || ui.riding;
	const wantX = clear ? 0 : desk ? -ui.rail.w * 0.5 : 0,
		wantY = clear ? 0 : desk ? 0 : ui.rail.h * 0.42;
	vOff.x += (wantX - vOff.x) * (reduce ? 1 : 0.06);
	vOff.y += (wantY - vOff.y) * (reduce ? 1 : 0.06);
	const view = `${innerWidth}|${innerHeight}|${vOff.x.toFixed(2)}|${vOff.y.toFixed(2)}`;
	if (view !== vOff.view) {
		vOff.view = view;
		[camera, roomCam].forEach((cm) =>
			cm.setViewOffset(innerWidth, innerHeight, vOff.x, vOff.y, innerWidth, innerHeight)
		);
	}
};

// The camera waits at the opening pose while the first frames are drawn behind the loading cover.
// threlte/boot.js calls start() (run/welcome.js) once the city is ready to be seen.
atOpening();

export {
	city,
	room,
	roomScene,
	roomCam,
	OVERVIEW,
	OPENING,
	OV_DIR,
	touch,
	fitOverview,
	atOpening,
	sph,
	roomHome,
	ride,
	lens,
	cursor,
	resize,
	viewOffset
};
