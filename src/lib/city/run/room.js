import { goto } from '$app/navigation';
import { Box3, Group, MathUtils } from '../core/three.js';
import { C, V, reduce, say } from '../core/env.js';
import { CONTENT } from '../content/places.js';
import { entries } from '$lib/content';
import { loadRoom, roomShadows } from '../build/rooms/index.js';
import { H } from '../threlte/handles.js';
import { S } from '../core/copy.js';
import { cursor, room, roomCam, roomHome } from '../camera/cameras.js';
import { ui, world } from './state.svelte.js';

// Inside a place: building the room (its builder loads on first entry) and throwing it away,
// its items (the place's entries, from the content layer), pointing at them, framing one from
// the rail, and opening one as the page that grows out of it.

const roomState = {
	group: null, // the room being visited
	focusItem: null, // the room item open as a page
	preview: null, // the room item framed from the rail
	leaveT: null,
	hover: null // the room item pointed at
};
const items = () => world.roomItems;

// A room owns its materials, its own pictures, and any geometry that isn't a shared box. Boxes it
// added to the shared cache (rooms pick some sizes at random) go with it. The pictures every room
// shares (the skyline, the city's textures) are marked shared.
const disposeRoom = (g) => {
	const { geoCache, tex } = H.ctx;
	g.userData.ownKeys.forEach((k) => geoCache.delete(k));
	const sharedMaps = new Set(Object.values(tex).map((t) => t.map)),
		sharedGeos = new Set(geoCache.values());
	g.traverse((o) => {
		if (o.geometry && !sharedGeos.has(o.geometry)) o.geometry.dispose();
		[].concat(o.material || []).forEach((m) => {
			if (m.map && !sharedMaps.has(m.map) && !m.map.userData.shared) m.map.dispose();
			m.dispose();
		});
	});
};
// A room is built from its own random stream with its own materials (core/context.js), so it
// looks the same on each visit and can be thrown away whole on leaving. Its builder gets the
// place's published entries in room order and decides which kind becomes which object.
const buildRoom = async (id) => {
	const build = await loadRoom(id);
	if (roomState.group) disposeRoom(roomState.group);
	const { geoCache } = H.ctx,
		roomCtx = H.ctx.rng('room:' + id).own(),
		g = new Group();
	roomState.group = g;
	const keysBefore = new Set(geoCache.keys());
	build(roomCtx, g, entries({ place: id }));
	g.userData.ownKeys = [...geoCache.keys()].filter((k) => !keysBefore.has(k));
	roomShadows(g);
	const list = g.userData.items || [];
	world.roomGroup = g; // threlte/World.svelte mounts it in roomScene
	world.roomItems = list;
	const c = CONTENT.find((q) => q.id === id);
	ui.room = {
		id,
		where: c.where,
		desc: c.desc,
		items: list.map((it) => ({
			title: it.data.title,
			kind: it.data.label,
			cta: it.data.verb,
			href: it.data.url
		}))
	};
	ui.roomPreview = -1;
	ui.hoverItem = -1;
};

// Where an item is on the screen, for a page to grow out of: its monitor's face, or its box.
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
	const b = new Box3().setFromObject(obj),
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
// The view that frames an item.
const itemPose = (it) => {
	const box = new Box3().setFromObject(it.g),
		c = box.getCenter(V(0, 0, 0)),
		size = box.getSize(V(0, 0, 0)).length();
	const dist = Math.max(3.2, size * 2.8),
		dir = V(0.55, 0.45, 1).normalize();
	if (c.x < -3.5) dir.set(1, 0.4, 0.35).normalize();
	return { p: c.clone().add(dir.multiplyScalar(dist)), t: c.clone() };
};

// Pointing at an item lights it up.
const setHover = (it) => {
	if (roomState.hover === it) return;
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
	paint(roomState.hover, false);
	roomState.hover = it;
	ui.hoverItem = it ? items().indexOf(it) : -1;
	paint(it, true);
};
const setRoomPreview = (it) => {
	roomState.preview = it;
	ui.roomPreview = it ? items().indexOf(it) : -1;
};
// Pointing at an item in the rail frames it; leaving the rail goes back to the room's view.
const startRoomPreview = (it) => {
	if (ui.mode !== 'room' || roomState.focusItem || !it) return;
	clearTimeout(roomState.leaveT);
	setRoomPreview(it);
	setHover(it);
	if (reduce) return;
	room.enabled = false;
	const pz = itemPose(it);
	room.fly(pz.p, pz.t, 1000);
};
const endRoomPreview = () => {
	clearTimeout(roomState.leaveT);
	roomState.leaveT = setTimeout(() => {
		if (!roomState.preview || roomState.focusItem || ui.mode !== 'room') return;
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

// An item opens as the page that grows out of it (a monitor's screen, or the object itself): the
// camera moves up to it, the page starts on its outline and fills the window. The page's words
// are the entry's own route, rendered by the layout into ui/Page.svelte, which takes the focus;
// this only frames it. instant (a page opened by its address) shows it full at once.
const focusItem = (it, instant = false) => {
	roomState.focusItem = it;
	setHover(null);
	room.enabled = false;
	const scr = it.g.userData.screen;
	let pos, tgt;
	if (scr) {
		const c = scr.getWorldPosition(V(0, 0, 0));
		const vf = MathUtils.degToRad(roomCam.fov) / 2,
			hf = Math.atan(Math.tan(vf) * roomCam.aspect);
		const dist = Math.max(0.225 / Math.tan(vf), 0.37 / Math.tan(hf)) / 0.62;
		pos = c.clone().add(V(0, 0, dist));
		tgt = c.clone();
	} else {
		const pz = itemPose(it);
		pos = pz.p;
		tgt = pz.t;
	}
	const show = () => {
		const w = (CONTENT.find((q) => q.id === ui.room?.id) || {}).where || S.room.fallback;
		ui.page = {
			name: it.data.title,
			color: it.g.userData.color || '#ffcf87',
			close: w === 'Home' ? S.room.backHome : say(S.room.backTo, { place: w.toLowerCase() }),
			rect: itemRect(it),
			full: instant,
			closing: false
		};
		if (instant) ui.covered = true;
		else
			requestAnimationFrame(() =>
				requestAnimationFrame(() => {
					if (!ui.page) return;
					ui.page.full = true;
					if (reduce) ui.covered = true;
				})
			);
		ui.live = say(S.room.opened, { title: it.data.title });
	};
	if (instant) {
		room.set(pos, tgt);
		show();
	} else room.fly(pos, tgt, 1500, show);
};
// The page shrinks back onto its object and the camera returns to the room's view; then() runs
// once it is there.
const unfocusItem = (then) => {
	const it = roomState.focusItem;
	if (!it) return;
	ui.covered = false;
	ui.page.closing = true;
	ui.page.rect = itemRect(it);
	ui.page.full = false;
	setTimeout(
		() => {
			ui.page = null;
			roomState.focusItem = null;
			const h = roomHome();
			room.fly(h.p, h.t, 1300, () => {
				room.enabled = true;
				then?.();
			});
		},
		reduce ? 0 : 780
	);
};

// Pointing and clicking in the scene (threlte/Picking.svelte). A click opens the item by its
// address; run/route.js does the rest.
const pickItem = (it) => {
	if (ui.mode !== 'room' || room.flying) return;
	goto(it.data.url);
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
	if (roomState.hover === it) setHover(null);
	ui.tip = null;
	cursor(false);
};
// Each frame inside a room: the camera, and the blinking lights a room may have.
const roomStep = (now, dt) => {
	room.advance(now);
	room.update(dt);
	const g = roomState.group;
	if (g && g.userData.leds && !reduce)
		g.userData.leds.forEach((l, i) => {
			l.visible = Math.sin(now * 0.004 + i * 1.7) > -0.6;
		});
};

export {
	roomState,
	items,
	buildRoom,
	setHover,
	setRoomPreview,
	startRoomPreview,
	endRoomPreview,
	focusItem,
	unfocusItem,
	pickItem,
	pointItem,
	leaveItem,
	roomStep
};
