import { THREE } from '../core/three.js';
import { $, C, V, reduce, say, typing } from '../core/env.js';
import { camera, renderer, scene } from '../core/renderer.js';
import { roomLights } from '../core/scene.js';
import { TEX, ctx, geoCache } from '../core/materials.js';
import { foam, lakeBase, lakeGeo, lakeN, riverN } from '../city/terrain.js';
import { CONTENT, active } from '../content/places.js';
import { boats, clouds, movers, place, stepMovers } from '../city/traffic.js';
import { canMove, updateBridges } from '../city/bridges.js';
import { contentGroups, doorLight } from '../buildings/build.js';
import { bulbOff, bulbOn, pins } from '../buildings/signs.js';
import { skylineTex } from '../rooms/textures.js';
import { DATA } from '../content/entries.js';
import { roomCtx, roomShadows } from '../rooms/kit.js';
import { ROOMS } from '../rooms/index.js';
import { centerCard, placeCard } from '../ui/cards.js';
import { rig } from './rig.js';
import { act, input, moment, ui, world } from './state.svelte.js';
import S from '$content/strings.json';
import { highlight } from './highlight.js';

// The city's behaviour: where the camera goes, going in and out of places and rooms, the
// welcome, and each frame. What the page shows is `ui` (app/state.svelte.js), drawn by the
// components in src/lib/city/ui/; they call back through `act`, filled in at the end of this file.

// What this module keeps between events and frames that the page doesn't show.
const st = {
	previewHome: null, // the city view to return to when a preview ends
	leaveT: null, // the short pause before a preview ends
	saved: null, // the city view to return to when leaving a room
	openDoor: null, // the door opening: { k, start }
	roomFocusItem: null, // the room item open as a card or page
	roomPreview: null, // the room item framed from the rail
	roomLeaveT: null,
	hoverItem: null, // the room item pointed at
	pendingItem: null, // an item to open on arriving in a room (the Contact link)
	introDrift: false, // the view turns slowly behind the welcome
	touched: -Infinity, // when the visitor last moved the city camera (performance.now())
	sway: 1 // which way the drift is turning (see SWAY)
};
const isMobile = () => innerWidth <= 760;
const items = () => world.roomItems;

// The city camera (see app/rig.js). The visitor drags the view's center over the board (only
// the board) and zooms; the city turns by itself (see drifting).
const city = rig(camera, renderer.domElement, {
	verticalDragToForward: true,
	minPolarAngle: 0.72,
	maxPolarAngle: 0.98,
	minDistance: 30,
	maxDistance: 110,
	azimuthRotateSpeed: 0.5,
	polarRotateSpeed: 0.5,
	truckSpeed: 1.8
});
city.bounds(new THREE.Box3(V(-19, 0.5, -10.5), V(10, 0.5, 10.5)));
const OVERVIEW = { p: camera.position.clone(), t: V(-6.0, 0.5, 0) };
city.set(OVERVIEW.p, OVERVIEW.t);
// The city turns by itself: behind the welcome, and once the visitor has left it alone for
// IDLE ms, unless a place is highlighted (it would slide out from under the pointer), something
// is being ridden or entered, or motion is reduced. Any drag, pinch or wheel stops it at once.
const IDLE = 2500,
	DRIFT = 0.025, // radians a second
	SWAY = 0.9; // radians either side of looking north
['controlstart', 'control'].forEach((type) =>
	city.cc.addEventListener(type, () => {
		st.touched = performance.now();
	})
);
const drifting = (now) =>
	!reduce &&
	!city.flying &&
	(st.introDrift ||
		(ui.mode === 'city' &&
			!ui.intro &&
			!ui.riding &&
			!ui.focus &&
			!ui.previewId &&
			!ui.hoverPin &&
			city.enabled &&
			now - st.touched > IDLE));
const OV_DIR = OVERVIEW.p.clone().sub(OVERVIEW.t),
	OV_D = OV_DIR.length(),
	// The overview sits closer than the starting pose so the in-focus middle of the tilt-shift fills more of the screen.
	OV_ZOOM = 0.8;
OV_DIR.normalize();
const fitOverview = () => {
	const railW = innerWidth > 760 ? ui.rail.w : 0,
		avail = Math.max(320, innerWidth - railW),
		aspect = avail / innerHeight;
	const k = THREE.MathUtils.clamp(1.2 / aspect, 0.82, 1.8),
		d = OV_D * k * OV_ZOOM;
	city.cc.maxDistance = Math.max(110, d + 12);
	OVERVIEW.p.copy(OVERVIEW.t).add(OV_DIR.clone().multiplyScalar(d));
};
const OPENING = { p: V(-13.875, 3.6, 16.1), t: V(-16.175, 1.7, 9.5) };

const goContact = () => {
	if (ui.mode === 'room' && ui.room?.id === 'home') {
		const it = items().find((q) => q.data.id === 'contact');
		if (it) focusItem(it);
		return;
	}
	if (ui.mode === 'room') return;
	st.pendingItem = 'contact';
	enter('home');
};
addEventListener(
	'keydown',
	() => {
		input.lastPtr = 'kb';
	},
	true
);
addEventListener(
	'pointerdown',
	(e) => {
		input.lastPtr = e.pointerType || 'mouse';
	},
	true
);
// The Library sits behind the L on Cermak, so its view looks down over the track. City Hall faces
// east onto its street, so its view comes from that side. Home, across the river and back from
// the street on its lawn, needs less height.
const PV = {
	workshop: [0.35, 1.0, 1, 12.5],
	library: [0.5, 0.8, 1, 11],
	home: [0.45, 0.8, 1, 11],
	services: [1, 0.9, 0.6, 11],
	community: [0.45, 0.38, 1, 10.5],
	hall: [0.5, 0.36, 1, 13]
};
const previewPose = (c) => {
	const [dx, dy, dz, dist] = PV[c.id] || [0.5, 0.42, 1, 12.5],
		t = V(c.x, 1.4, c.z).add(contentGroups.get(c.id).out(V(0.3, 0, 0.6))),
		dir = V(dx, dy, dz).normalize();
	return { p: t.clone().add(dir.multiplyScalar(innerWidth < 760 ? dist * 1.2 : dist)), t };
};
// A preview from pointing at the rail is a peek: leaving the rail ends it. Clicking a building or hopping with the arrows pins it (sticky),
// so it stays until the visitor clicks away, presses Escape or goes back to the whole city.
const startPreview = (id, pin = false) => {
	if (ui.mode !== 'city' || ui.focus || ui.introOn || ui.riding) return;
	clearTimeout(st.leaveT);
	if (pin) ui.sticky = true;
	else if (ui.previewId !== id) ui.sticky = false;
	if (ui.previewId === id) return;
	if (!st.previewHome) st.previewHome = city.pose();
	const from = ui.previewId;
	ui.previewId = id;
	ui.hoverPin = id;
	// A deliberate move from one place to another (arrows, clicking another building, swiping cards on a phone) is announced
	// as 'city:hop'; app/ride.js counts them. Pointing along the rail is a peek and doesn't count.
	if (from && (pin || isMobile()))
		document.dispatchEvent(new CustomEvent('city:hop', { detail: { from, to: id } }));
	if (reduce) return;
	city.enabled = false;
	const c = CONTENT.find((q) => q.id === id),
		pose = previewPose(c);
	city.fly(pose.p, pose.t, 1100);
};
const endPreview = (force = false) => {
	clearTimeout(input.intentT);
	if (ui.sticky && !force) return;
	clearTimeout(st.leaveT);
	st.leaveT = setTimeout(() => {
		if (!ui.previewId || ui.mode !== 'city' || ui.focus) return;
		ui.previewId = null;
		ui.hoverPin = null;
		ui.sticky = false;
		const home = st.previewHome;
		st.previewHome = null;
		if (home && !reduce)
			city.fly(home.p, home.t, 1100, () => {
				city.enabled = true;
			});
		else city.enabled = true;
	}, 260);
};
const commit = (id) => {
	clearTimeout(input.intentT);
	clearTimeout(st.leaveT);
	const home = st.previewHome;
	st.previewHome = null;
	ui.previewId = null;
	ui.sticky = false;
	enter(id);
	if (home && st.saved) st.saved = { p: home.p.clone(), t: home.t.clone() };
};
// Places not open yet stay dark.
CONTENT.forEach((c) => {
	const k = contentGroups.get(c.id);
	k.g.visible = active(c);
	k.lot.visible = false;
});

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const roomScene = new THREE.Scene();
roomScene.background = scene.background;
const roomCam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.3, 120);
// Inside, the visitor can turn and zoom within the room's open front, but not pan.
const room = rig(roomCam, renderer.domElement, {
	minPolarAngle: 0.78,
	maxPolarAngle: 1.12,
	minAzimuthAngle: 0.12,
	maxAzimuthAngle: 1.42,
	minDistance: 9,
	maxDistance: 19,
	azimuthRotateSpeed: 0.45,
	polarRotateSpeed: 0.45
});
roomLights(roomScene);
let roomGroup = null;

const buildRoom = (id) => {
	if (roomGroup) {
		// A room owns its materials, its own pictures, and any geometry that isn't a shared box.
		// Boxes it added to the shared cache (rooms pick some sizes at random) go with it.
		roomGroup.userData.ownKeys.forEach((k) => geoCache.delete(k));
		const sharedMaps = new Set([skylineTex, ...Object.values(TEX).map((t) => t.map)]),
			sharedGeos = new Set(geoCache.values());
		roomGroup.traverse((o) => {
			if (o.geometry && !sharedGeos.has(o.geometry)) o.geometry.dispose();
			[].concat(o.material || []).forEach((m) => {
				if (m.map && !sharedMaps.has(m.map)) m.map.dispose();
				m.dispose();
			});
		});
	}
	const list = [];
	roomCtx.items = list;
	roomGroup = new THREE.Group();
	ctx.ownMats = true;
	const entries = DATA[id] || [];
	const keysBefore = new Set(geoCache.keys());
	(ROOMS[id] || ROOMS.gallery)(roomGroup, entries);
	roomGroup.userData.ownKeys = [...geoCache.keys()].filter((k) => !keysBefore.has(k));
	ctx.ownMats = false;
	roomShadows(roomGroup);
	world.roomGroup = roomGroup; // app/World.svelte mounts it in roomScene
	world.roomItems = list;
	const c = CONTENT.find((q) => q.id === id);
	ui.room = {
		id,
		where: c.where,
		desc: c.desc,
		items: list.map((it) => ({ title: it.data.title, kind: it.data.kind }))
	};
	ui.roomPreview = -1;
	ui.hoverItem = -1;
};

const screenRect = (scr) => {
	scr.updateWorldMatrix(true, false);
	const g = scr.geometry.parameters,
		pts = [
			[-g.width / 2, -g.height / 2],
			[g.width / 2, -g.height / 2],
			[g.width / 2, g.height / 2],
			[-g.width / 2, g.height / 2]
		]
			.map(([x, y]) => V(x, y, 0).applyMatrix4(scr.matrixWorld).project(roomCam))
			.map((v) => [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]);
	const xs = pts.map((q) => q[0]),
		ys = pts.map((q) => q[1]);
	return {
		left: Math.min(...xs),
		top: Math.min(...ys),
		width: Math.max(...xs) - Math.min(...xs),
		height: Math.max(...ys) - Math.min(...ys)
	};
};
const boxRect = (obj) => {
	const b = new THREE.Box3().setFromObject(obj),
		pts = [];
	[b.min.x, b.max.x].forEach((x) =>
		[b.min.y, b.max.y].forEach((y) =>
			[b.min.z, b.max.z].forEach((z) => pts.push(V(x, y, z).project(roomCam)))
		)
	);
	const xs = pts.map((v) => ((v.x + 1) / 2) * innerWidth),
		ys = pts.map((v) => ((1 - v.y) / 2) * innerHeight);
	return {
		left: Math.min(...xs),
		top: Math.min(...ys),
		width: Math.max(...xs) - Math.min(...xs),
		height: Math.max(...ys) - Math.min(...ys)
	};
};
const itemRect = (it) => (it.g.userData.screen ? screenRect(it.g.userData.screen) : boxRect(it.g));
const openScreenPage = (it) => {
	st.roomFocusItem = it;
	setHover(null);
	room.enabled = false;
	const scr = it.g.userData.screen;
	let pos, tgt;
	if (scr) {
		const c = scr.getWorldPosition(V(0, 0, 0));
		const vf = THREE.MathUtils.degToRad(roomCam.fov) / 2,
			hf = Math.atan(Math.tan(vf) * roomCam.aspect);
		const dist = Math.max(0.225 / Math.tan(vf), 0.37 / Math.tan(hf)) / 0.62;
		pos = c.clone().add(V(0, 0, dist));
		tgt = c.clone();
	} else {
		const pz = itemPose(it);
		pos = pz.p;
		tgt = pz.t;
	}
	room.fly(pos, tgt, 1500, () => {
		const w = (CONTENT.find((q) => q.id === ui.room?.id) || {}).where || 'room';
		ui.page = {
			name: it.data.title,
			color: it.g.userData.color || '#ffcf87',
			kind: it.data.kind,
			title: it.data.title,
			sum: it.data.summary,
			note: scr
				? 'The full case study is on its way.'
				: 'A full page for this opens here in the finished site.',
			close: w === 'Home' ? 'Back home' : 'Back to the ' + w.toLowerCase(),
			rect: itemRect(it),
			full: false,
			closing: false
		};
		requestAnimationFrame(() =>
			requestAnimationFrame(() => {
				if (!ui.page) return;
				ui.page.full = true;
				if (reduce) ui.covered = true;
			})
		);
		ui.live = 'Opened ' + it.data.title;
		setTimeout(() => $('pg-title').focus({ preventScroll: true }), reduce ? 0 : 800);
	});
};
const closeScreenPage = () => {
	ui.covered = false;
	const it = st.roomFocusItem;
	ui.page.closing = true;
	ui.page.rect = itemRect(it);
	ui.page.full = false;
	setTimeout(
		() => {
			ui.page = null;
			st.roomFocusItem = null;
			const h = roomHome();
			room.fly(h.p, h.t, 1300, () => {
				room.enabled = true;
			});
		},
		reduce ? 0 : 780
	);
};
const sph = (az, pol, r, t) =>
	V(
		t.x + Math.sin(az) * Math.sin(pol) * r,
		t.y + Math.cos(pol) * r,
		t.z + Math.cos(az) * Math.sin(pol) * r
	);
const roomHome = () => ({
	p: sph(0.78, 0.98, innerWidth < 700 ? 18 : 14.5, V(0, 1.0, 0)),
	t: V(0, 1.0, 0)
});

const veil = (on) => {
	ui.veil = on;
};
const goInside = (id) => {
	veil(true);
	setTimeout(
		() => {
			buildRoom(id);
			ui.mode = 'room';
			const h = roomHome();
			room.set(sph(0.78, 1.25, 4.5, V(1.6, 1.3, 2.6)), V(0.6, 1.2, 0));
			room.enabled = false;
			veil(false);
			room.fly(h.p, h.t, 2000, () => {
				room.enabled = true;
				if (st.pendingItem) {
					const it = items().find((q) => q.data.id === st.pendingItem);
					st.pendingItem = null;
					if (it) focusItem(it);
				}
			});
			ui.live =
				S.announce.enter[id] ||
				say(S.announce.enter.default, {
					place: CONTENT.find((q) => q.id === id).where.toLowerCase()
				});
			setTimeout(() => $('crumb').focus({ preventScroll: true }), reduce ? 0 : 600);
		},
		reduce ? 0 : 400
	);
};
const enter = (id) => {
	const k = contentGroups.get(id);
	if (!k || ui.focus) return;
	ui.focus = id;
	st.saved = city.pose();
	city.enabled = false;
	camera.near = 0.15;
	camera.updateProjectionMatrix();
	const target = k.door.clone().add(V(0, 0.15, 0));
	const pos = k.door.clone().add(k.out(V(0.9, 1.1, 3.6)));
	city.fly(pos, target, 2000, () => {
		st.openDoor = { k, start: performance.now() };
		city.fly(k.door.clone().add(k.out(V(0.1, 0.25, 0.9))), target, reduce ? 0 : 1100, () =>
			goInside(id)
		);
	});
};
const closeCard = () => {
	ui.card = null;
};
const setRoomPreview = (it) => {
	st.roomPreview = it;
	ui.roomPreview = it ? items().indexOf(it) : -1;
};
const itemPose = (it) => {
	const box = new THREE.Box3().setFromObject(it.g),
		c = box.getCenter(V(0, 0, 0)),
		size = box.getSize(V(0, 0, 0)).length();
	const dist = Math.max(3.2, size * 2.8),
		dir = V(0.55, 0.45, 1).normalize();
	if (c.x < -3.5) dir.set(1, 0.4, 0.35).normalize();
	return { p: c.clone().add(dir.multiplyScalar(dist)), t: c.clone() };
};
const startRoomPreview = (it) => {
	if (ui.mode !== 'room' || st.roomFocusItem || !it) return;
	clearTimeout(st.roomLeaveT);
	setRoomPreview(it);
	setHover(it);
	if (reduce) return;
	room.enabled = false;
	const pz = itemPose(it);
	room.fly(pz.p, pz.t, 1000);
};
const endRoomPreview = () => {
	clearTimeout(st.roomLeaveT);
	st.roomLeaveT = setTimeout(() => {
		if (!st.roomPreview || st.roomFocusItem || ui.mode !== 'room') return;
		setRoomPreview(null);
		setHover(null);
		const h = roomHome();
		if (!reduce)
			room.fly(h.p, h.t, 1000, () => {
				room.enabled = true;
			});
		else room.enabled = true;
	}, 260);
};
const unfocusItem = () => {
	if (!st.roomFocusItem) return;
	if (ui.page) {
		closeScreenPage();
		return;
	}
	closeCard();
	st.roomFocusItem = null;
	const h = roomHome();
	room.enabled = false;
	room.fly(h.p, h.t, 1200, () => {
		room.enabled = true;
	});
};
const focusItem = (it) => {
	if (it.g.userData.screen || isMobile()) {
		openScreenPage(it);
		return;
	}
	st.roomFocusItem = it;
	setHover(null);
	const box = new THREE.Box3().setFromObject(it.g),
		c = box.getCenter(V(0, 0, 0)),
		size = box.getSize(V(0, 0, 0)).length();
	room.enabled = false;
	const wide = innerWidth > 700,
		dist = Math.max(2.6, size * 2.4);
	const dir = V(0.55, 0.45, 1).normalize();
	if (c.x < -3.5) dir.set(1, 0.4, 0.35).normalize();
	const pos = c.clone().add(dir.multiplyScalar(dist));
	const tgt = c.clone();
	if (wide) {
		const right = V(0, 1, 0)
			.cross(pos.clone().sub(tgt))
			.normalize()
			.multiplyScalar(-dist * 0.28);
		pos.add(right);
		tgt.add(right);
	} else tgt.y -= dist * 0.18;
	room.fly(pos, tgt, 1300);
	ui.card = {
		kind: it.data.kind,
		title: it.data.title,
		desc: it.data.summary,
		note: 'A full page for this opens here in the finished site.'
	};
	ui.live = 'Looking at ' + it.data.title;
	setTimeout(() => $('c-title').focus({ preventScroll: true }), reduce ? 0 : 500);
};
const leaveRoom = () => {
	if (ui.mode !== 'room') return;
	closeCard();
	ui.page = null;
	ui.covered = false;
	st.roomFocusItem = null;
	setHover(null);
	ui.tip = null;
	veil(true);
	setTimeout(
		() => {
			ui.mode = 'city';
			setRoomPreview(null);
			room.enabled = false;
			const k = contentGroups.get(ui.focus);
			ui.live = say(S.announce.leave, {
				street: S.announce.streets[ui.focus] || S.announce.streets.default
			});
			st.openDoor = null;
			k.hinge.rotation.y = 0;
			doorLight.intensity = 0;
			city.set(k.door.clone().add(k.out(V(0.9, 1.1, 3.6))), k.door.clone().add(V(0, 0.15, 0)));
			veil(false);
			city.fly(st.saved.p, st.saved.t, 1700, () => {
				city.enabled = true;
				camera.near = 1;
				camera.updateProjectionMatrix();
			});
			ui.focus = null;
		},
		reduce ? 0 : 400
	);
};
const toOverview = () => {
	if (ui.mode !== 'city' || ui.focus) return;
	ui.previewId = null;
	ui.sticky = false;
	st.previewHome = null;
	ui.hoverPin = null;
	city.enabled = false;
	ui.live = S.announce.overview;
	city.fly(OVERVIEW.p, OVERVIEW.t, 1400, () => {
		city.enabled = true;
	});
};
const atOpening = () => city.set(OPENING.p, OPENING.t);
const openWelcome = (instant) => {
	if (ui.mode === 'room') return;
	ui.introOn = true;
	city.enabled = false;
	ui.introRun++;
	ui.intro = 'play';
	const settle = () => {
		st.introDrift = true;
		setTimeout(() => $('w-title').focus({ preventScroll: true }), 50);
	};
	if (instant || reduce) {
		atOpening();
		settle();
	} else city.fly(OPENING.p, OPENING.t, 2200, settle);
};
const closeWelcome = () => {
	if (ui.intro !== 'play') return;
	try {
		localStorage.setItem('dsf-welcomed', '1');
	} catch {
		// Storage can be blocked (private mode); the intro just shows again.
	}
	st.introDrift = false;
	ui.intro = 'out';
	const run = ui.introRun;
	setTimeout(
		() => {
			if (ui.introRun === run) ui.intro = null;
		},
		reduce ? 0 : 1400
	);
	city.fly(OVERVIEW.p, OVERVIEW.t, reduce ? 0 : 4200, () => {
		city.enabled = true;
		ui.introOn = false;
	});
};
const replayIntro = () => {
	ui.previewId = null;
	ui.sticky = false;
	st.previewHome = null;
	ui.hoverPin = null;
	openWelcome(false);
};
// The name at the top of the rail: out of a room, or back to the whole city.
const brand = () => {
	if (ui.mode === 'room') leaveRoom();
	else toOverview();
};
// The camera waits at the opening pose while the first frames are drawn behind the loading cover.
// app/boot.js calls start() once the city is ready to be seen.
atOpening();
const start = () => {
	let seen = false;
	try {
		seen = localStorage.getItem('dsf-welcomed') === '1';
	} catch {
		// Storage can be blocked (private mode); the intro just shows again.
	}
	if (!seen) openWelcome(true);
	else {
		ui.introOn = true;
		city.enabled = false;
		setTimeout(
			() =>
				city.fly(OVERVIEW.p, OVERVIEW.t, reduce ? 0 : 3200, () => {
					city.enabled = true;
					ui.introOn = false;
				}),
			400
		);
	}
};
addEventListener('keydown', (e) => {
	if (e.key !== 'Escape') return;
	if (ui.intro) {
		closeWelcome();
		return;
	}
	if (ui.mode === 'city' && ui.previewId) {
		endPreview(true);
		return;
	}
	if (st.roomFocusItem) unfocusItem();
	else if (ui.mode === 'room') leaveRoom();
});

const setHover = (it) => {
	if (st.hoverItem === it) return;
	const paint = (x, v) =>
		x &&
		x.g.traverse((o) => {
			if (!o.isMesh || !o.material || !o.material.emissive || o.material.isMeshBasicMaterial)
				return;
			const m = o.material;
			if (o.userData.e === undefined) o.userData.e = [m.emissive.getHex(), m.emissiveIntensity];
			if (v) {
				if (o.userData.e[0] === 0) {
					m.emissive.copy(C('#ffcf87'));
					m.emissiveIntensity = 0.22;
				} else m.emissiveIntensity = o.userData.e[1] + 0.35;
			} else {
				m.emissive.setHex(o.userData.e[0]);
				m.emissiveIntensity = o.userData.e[1];
			}
		});
	paint(st.hoverItem, false);
	st.hoverItem = it;
	ui.hoverItem = it ? items().indexOf(it) : -1;
	paint(it, true);
};
const roomStep = (now, dt) => {
	room.advance(now);
	room.update(dt);
	if (roomGroup && roomGroup.userData.leds && !reduce)
		roomGroup.userData.leds.forEach((l, i) => {
			l.visible = Math.sin(now * 0.004 + i * 1.7) > -0.6;
		});
};

// Pointing and clicking in the scene. app/Picking.svelte gives the places and room items pointer
// events and calls these; only the nearest thing under the pointer counts.
const cursor = (on) => {
	renderer.domElement.style.cursor = on ? 'pointer' : 'grab';
};
// A first click on a building looks at it (the same view as pointing at it in the rail); a
// second click on it goes inside.
const pickPlace = (id) => {
	if (ui.mode !== 'city' || ui.focus) return;
	if (ui.previewId === id) {
		commit(id);
		return;
	}
	startPreview(id, true);
	centerCard(placeCard(id));
};
// Pointing does nothing during the intro, so the view pulling back from Home isn't interrupted.
const pointPlace = (id) => {
	if (ui.focus || ui.riding || ui.introOn) return;
	ui.hoverPin = id;
	cursor(true);
};
const leavePlace = (id) => {
	if (ui.focus || ui.riding || ui.hoverPin !== id) return;
	ui.hoverPin = null;
	cursor(false);
};
// A click on empty ground lets go of the place in view; with none in view, the view glides to
// center the spot clicked (kept inside the board).
const ground = new THREE.Plane(V(0, 1, 0), -0.5),
	ray = new THREE.Raycaster(),
	ndc = new THREE.Vector2(),
	spot = V(0, 0, 0);
const missPlace = (e) => {
	if (ui.mode !== 'city' || ui.focus || ui.riding) return;
	if (ui.previewId) return endPreview(true);
	if (!e || !city.enabled) return;
	ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
	ray.setFromCamera(ndc, camera);
	if (!ray.ray.intersectPlane(ground, spot)) return;
	st.touched = performance.now();
	city.cc.moveTo(spot.x, 0.5, spot.z, true);
};
const pickItem = (it) => {
	if (ui.mode !== 'room' || room.flying) return;
	focusItem(it);
};
// Pointing at a room item lights it and names it beside the pointer (with a mouse, while the
// camera is still).
const pointItem = (it, e) => {
	const on = e.pointerType === 'mouse' && !room.flying;
	setHover(on ? it : null);
	cursor(on);
	ui.tip = on ? { text: it.data.title, x: e.clientX, y: e.clientY } : null;
};
const leaveItem = (it) => {
	if (st.hoverItem === it) setHover(null);
	ui.tip = null;
	cursor(false);
};
// camera-controls ends a drag on pointerup; when the mouse button is let go outside the window
// that never arrives, so a drag is ended by hand when the pointer comes back with no button down.
let dragging = false;
const endDrag = (id) => {
	if (!dragging) return;
	dragging = false;
	document.dispatchEvent(
		new PointerEvent('pointerup', { pointerId: id ?? 1, pointerType: 'mouse', bubbles: true })
	);
};
renderer.domElement.addEventListener('pointerdown', () => {
	dragging = true;
});
document.addEventListener(
	'pointerup',
	() => {
		dragging = false;
	},
	true
);
document.addEventListener(
	'pointermove',
	(e) => {
		if (dragging && e.pointerType === 'mouse' && e.buttons === 0) endDrag(e.pointerId);
	},
	true
);
addEventListener('blur', () => endDrag());
document.addEventListener('mouseleave', () => endDrag());

// While a building is focused, the arrow keys (or the arrow pad) hop to the nearest place in that direction on screen.
// Each hop is announced as a 'city:hop' event; app/ride.js counts them.
const DIRS = {
	ArrowLeft: [-1, 0, 'left'],
	ArrowRight: [1, 0, 'right'],
	ArrowUp: [0, 1, 'ahead'],
	ArrowDown: [0, -1, 'back']
};
const neighbor = (from, [dx, dy]) => {
	const c0 = CONTENT.find((q) => q.id === from),
		f = V(0, 0, 0);
	// Snap the view direction to the nearest compass axis: focused views look slightly north-west, and that tilt hid the Workshop.
	camera.getWorldDirection(f);
	f.y = 0;
	if (Math.abs(f.x) > Math.abs(f.z)) f.set(Math.sign(f.x), 0, 0);
	else f.set(0, 0, Math.sign(f.z));
	const r = V(-f.z, 0, f.x);
	let best = null,
		bestS = Infinity;
	CONTENT.filter(active).forEach((c) => {
		if (c.id === from) return;
		const d = V(c.x - c0.x, 0, c.z - c0.z),
			vx = d.dot(r),
			vy = d.dot(f);
		const along = vx * dx + vy * dy,
			across = Math.abs(vx * dy - vy * dx);
		if (along <= 0 || across > along * 1.5) return;
		const score = along + across * 2;
		if (score < bestS) {
			bestS = score;
			best = c.id;
		}
	});
	return best;
};
const canHop = () =>
	!!ui.previewId &&
	ui.mode === 'city' &&
	!ui.focus &&
	!ui.riding &&
	ui.ride.ask !== 'play' &&
	!ui.introOn;
const hop = (key) => {
	if (!canHop()) return false;
	const to = neighbor(ui.previewId, DIRS[key]);
	if (!to) return false;
	const card = placeCard(to);
	startPreview(to, true);
	if (card && $('rail').contains(document.activeElement)) card.focus({ preventScroll: true });
	centerCard(card);
	ui.live = CONTENT.find((q) => q.id === to).name;
	return true;
};
// Enter goes into the focused place, like the pad's OK button (unless a button has the focus,
// which Enter presses instead).
addEventListener('keydown', (e) => {
	if (e.key !== 'Enter' || !ui.sticky || !canHop() || typing(e)) return;
	if (e.target.closest && e.target.closest('button, a, [tabindex]')) return;
	e.preventDefault();
	commit(ui.previewId);
});
addEventListener('keydown', (e) => {
	if (!DIRS[e.key] || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || typing(e)) return;
	if (hop(e.key)) e.preventDefault();
});
let padTick = 0;
const updatePad = () => {
	const on = canHop() && (ui.sticky || isMobile());
	if (ui.pad.on !== on) ui.pad.on = on;
	if (!on || padTick++ % 15) return;
	const dirs = {};
	Object.keys(DIRS).forEach((key) => {
		const to = neighbor(ui.previewId, DIRS[key]);
		dirs[key] = to ? CONTENT.find((q) => q.id === to).name : '';
	});
	if (Object.keys(dirs).some((k) => dirs[k] !== ui.pad.dirs[k])) ui.pad.dirs = dirs;
};

// Rides (app/ride.js) take over the city camera. ride.step runs each frame in place of the controls.
const ride = { step: null, fov: 0 };
const lens = () => {
	camera.fov = ride.fov || (camera.aspect < 0.8 ? 34 : 24);
	camera.updateProjectionMatrix();
};
const beginRide = () => {
	clearTimeout(input.intentT);
	clearTimeout(st.leaveT);
	const back = st.previewHome
		? { p: st.previewHome.p.clone(), t: st.previewHome.t.clone() }
		: city.pose();
	ui.previewId = null;
	st.previewHome = null;
	ui.hoverPin = null;
	ui.sticky = false;
	city.stop();
	st.introDrift = false;
	city.enabled = false;
	ui.riding = true;
	camera.near = 0.02;
	camera.updateProjectionMatrix();
	return back;
};
const stopRide = () => {
	ride.step = null;
	ride.fov = 0;
	ui.riding = false;
	lens();
};
// Leave a ride: start from a close pose and fly out to a normal city view.
const endRide = (close, far) => {
	stopRide();
	city.set(close.p, close.t);
	city.fly(far.p, far.t, reduce ? 0 : 2200, () => {
		camera.near = 1;
		camera.updateProjectionMatrix();
		city.enabled = true;
	});
};
// Pull up to a building and go in: coming back out returns to the view from before the ride.
const rideInto = (id, close, back) => {
	stopRide();
	city.set(close.p, close.t);
	enter(id);
	st.saved = { p: back.p.clone(), t: back.t.clone() };
};

// The canvas keeps the renderer sized to the window (see app/CityCanvas.svelte); the cameras
// and controls follow here.
const resize = () => {
	camera.aspect = innerWidth / innerHeight;
	lens();
	roomCam.aspect = camera.aspect;
	roomCam.fov = camera.aspect < 0.8 ? 44 : 30;
	roomCam.updateProjectionMatrix();
	fitOverview();
	const m = isMobile();
	// Dragging slides the city like a map and pinching or the wheel zooms; nothing turns it by
	// hand. On a phone the tilt is fixed. A room is a composed shot that only turns, on desktop.
	city.inputs({ rotate: false, zoom: true, dragPans: true });
	city.cc.minPolarAngle = m ? 0.84 : 0.72;
	city.cc.maxPolarAngle = m ? 0.84 : 0.98;
	room.inputs({ rotate: !m, zoom: !m });
	ui.mobile = m;
};
addEventListener('resize', resize);
resize();

const timer = new THREE.Timer();
const vOff = { x: 0, y: 0 };
let lakeFrame = 0,
	worldNow = 0;
// Drawing the shadow map means drawing the scene a second time. Shadows only change as fast as
// traffic moves, so every other frame is enough; with reduced motion nothing moves, so rarely.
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
		st.roomPreview?.data?.id,
		st.hoverItem?.data?.id,
		items().length,
		st.openDoor ? Math.min(1, (now - st.openDoor.start) / 900) : -1
	].join();
	if (key === lastKey && now - lastDraw < 1000) return true;
	lastKey = key;
	lastDraw = now;
	return false;
};
// One frame of the city: moves what moves and returns the scene and camera to draw, or null when
// nothing needs drawing. app/CityFrames.svelte runs it from Threlte's scheduler.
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
	renderer.shadowMap.needsUpdate = shadowMode !== mode || shadowTick++ % (reduce ? 30 : 2) === 0;
	shadowMode = mode;
	city.advance(now);
	if (st.openDoor) {
		const t = Math.min(1, (now - st.openDoor.start) / 900),
			e = ease(t);
		st.openDoor.k.hinge.rotation.y = -1.25 * e;
		doorLight.position.copy(st.openDoor.k.doorLightAt);
		doorLight.intensity = 1.3 * e;
	}
	// Inside a room the city isn't drawn, so nothing in it needs to move.
	const cityLive = !reduce && mode !== 'room';
	if (cityLive) {
		stepMovers(wdt, canMove);
		updateBridges(wdt);
		if (wdt)
			clouds.forEach((c, i) => {
				c.position.y += Math.sin(wnow * 0.0004 + i) * 0.002;
			});
	} else if (reduce && !frame.placed) {
		movers.forEach((m) => place(m, m.t));
		frame.placed = true;
	}
	if (cityLive) {
		const t = wnow * 0.001;
		// The waves are slow, so the lake's surface is reshaped every other frame.
		if (wdt && (lakeFrame = (lakeFrame + 1) % 2) === 0) {
			const pa = lakeGeo.attributes.position,
				arr = pa.array;
			for (let i = 0; i < arr.length; i += 3) {
				const x = lakeBase[i],
					z = lakeBase[i + 2];
				arr[i + 1] =
					Math.sin(x * 2.3 + t * 1.3) * 0.012 +
					Math.sin(z * 1.4 - t * 0.9) * 0.016 +
					Math.sin((x + z) * 3.1 + t * 2.1) * 0.006;
			}
			pa.needsUpdate = true;
			lakeGeo.computeVertexNormals();
		}
		lakeN.offset.x += wdt * 0.012;
		lakeN.offset.y += wdt * 0.007;
		riverN.offset.x -= wdt * 0.04;
		foam.material.opacity = 0.4 + Math.sin(t * 1.7) * 0.18;
		boats.forEach((b, i) => {
			b.position.y = 0.03 + Math.sin(t * 1.4 + i) * 0.02;
			b.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.06;
			b.rotation.x = Math.sin(t * 0.9 + i) * 0.05;
		});
	}
	// The view shifts so the city centers in the space beside the rail (or above the phone's
	// card sheet), easing as the rail comes and goes.
	{
		const desk = innerWidth > 760,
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
	}
	if (mode === 'room') {
		roomStep(now, dt);
		return unchanged(roomCam, now) ? null : [roomScene, roomCam];
	}
	highlight(dt);
	const hoverPin = ui.hoverPin,
		focus = ui.focus;
	pins.forEach(({ c, pin, neon, bulbs, glowL, base, isNeon }) => {
		pin.visible = active(c);
		const hov = hoverPin === c.id && !focus,
			live = (hov || focus === c.id) && !reduce;
		let f = 1;
		// The theatre's sign stays steady until it's highlighted, so it doesn't read as the centerpiece.
		if (isNeon && live) {
			const r =
				Math.sin(wnow * 0.013 + pin.userData.phase * 7) +
				Math.sin(wnow * 0.0047 + pin.userData.phase * 3);
			if (r > 1.93) f = 0.3;
		}
		const v = (isNeon ? (hov ? 3.2 : 2.0) : hov ? base * 1.45 : base) * f;
		neon.color.setRGB(v, v, v);
		if (glowL) glowL.intensity = (hov ? 1.0 : 0.55) * f;
		const fl = contentGroups.get(c.id).g.userData.flag;
		if (fl && !reduce) fl.rotation.y = Math.sin(wnow * 0.002) * 0.25;
		const step = Math.floor(wnow / (hov ? 90 : 160));
		bulbs.forEach((bl, i) => {
			bl.material = !live || (step + Math.floor(i / 2)) % 3 !== 0 ? bulbOn : bulbOff;
		});
	});
	// Behind the welcome, and whenever the city is left alone, the view turns slowly around its
	// center.
	if (drifting(now)) {
		const t = city.target(),
			off = city.position().sub(t),
			az = Math.atan2(off.x, off.z); // 0 looking north over the city, as the overview does
		// It sways within SWAY either side of that, easing toward each end, so it never comes round
		// to look back past the skyscrapers. A view left outside (after a preview) heads back in.
		if (Math.abs(az) > SWAY) st.sway = -Math.sign(az);
		else if (SWAY - az * st.sway < 0.02) st.sway = -st.sway;
		const slow = THREE.MathUtils.clamp((SWAY - Math.abs(az)) / 0.3, 0.2, 1),
			a = -st.sway * DRIFT * slow * wdt,
			c0 = Math.cos(a),
			s0 = Math.sin(a);
		city.set(V(t.x + off.x * c0 - off.z * s0, t.y + off.y, t.z + off.x * s0 + off.z * c0), t);
	}
	if (ride.step) ride.step(wdt, now);
	else city.update(dt);
	updatePad();
	return unchanged(camera, now) ? null : [scene, camera];
};
// What the page's components can ask for (see app/state.svelte.js); rail entries for room items
// pass their index.
Object.assign(act, {
	startPreview,
	endPreview,
	commit,
	startRoomPreview: (i) => startRoomPreview(items()[i]),
	endRoomPreview,
	openItem: (i) => {
		setRoomPreview(null);
		clearTimeout(input.intentT);
		focusItem(items()[i]);
	},
	unfocusItem,
	leaveRoom,
	goContact,
	toOverview,
	replayIntro,
	closeWelcome,
	brand,
	hop,
	padBack: () => endPreview(true),
	enter,
	pickPlace,
	pointPlace,
	leavePlace,
	missPlace,
	pickItem,
	pointItem,
	leaveItem
});

export {
	OVERVIEW,
	frame,
	start,
	openWelcome,
	city,
	room,
	commit,
	toOverview,
	replayIntro,
	leaveRoom,
	OV_DIR,
	beginRide,
	endRide,
	lens,
	ride,
	rideInto,
	veil,
	startPreview,
	roomScene,
	roomCam
};
