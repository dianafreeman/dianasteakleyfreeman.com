import { goto } from '$app/navigation';
import { Box3 } from '../core/three.js';
import { V, reduce, say } from '../core/env.js';
import { CONTENT } from '../content/places.js';
import { roomFor } from '../content/rooms.js';
import { focusView } from '../build/room-kit/roomCameras.js';
import { S } from '../core/copy.js';
import { cursor, room, roomCam, roomHome } from '../camera/cameras.js';
import { ui, world } from './state.svelte.js';

// Inside a place: building the room (the room kit, build/room-kit, loads on first entry) and
// throwing it away, its items (the place's entries, from the content layer, content/rooms.js),
// pointing at them, framing one from the rail, and opening one as the page that grows out of it.

const roomState = {
	built: null, // the room being visited, as the kit built it
	focusItem: null, // the room item open as a page
	preview: null, // the room item framed from the rail
	leaveT: null,
	hover: null, // the room item pointed at
	reshadow: false // a highlight moved something, so the shadows are drawn again
};
const items = () => world.roomItems;

// The kit loads its fonts before it builds a room, so it is made once, on the first entry.
let kit = null;
const loadKit = () =>
	(kit ??= import('../build/room-kit/roomKit.js').then((m) => m.createRoomKit()));

// The kit builds the room from the place's content, in the same pose on each visit; the last
// room is thrown away whole. Each item is one entry: g is the object it grows out of (the first
// of its groups: Feedback is a booth and a ballot box) and data the entry. The rail lists the
// entries first, in room order, so an item's index is its row; what only the room shows (the
// Apartment's chapter cards, City Hall's Directory and Lost & Found) comes after. An entry past what the room shows has no
// object: it is in the rail and opens straight to its page.
const buildRoom = async (id) => {
	const { room: build } = await loadKit(),
		{ room: kitId, content } = roomFor(id);
	roomState.built?.dispose();
	const built = build(kitId, content);
	roomState.built = built;
	const item = (c) => {
		const groups = built.items.get(c.id) ?? [];
		return { id: c.id, g: groups[0] ?? null, groups, data: c.data };
	};
	const listed = content.filter((c) => c.listed).map(item),
		unlisted = content
			.filter((c) => !c.listed)
			.map(item)
			.filter((it) => it.g);
	world.roomGroup = built.group; // threlte/World.svelte mounts it in roomScene
	world.roomItems = [...listed, ...unlisted];
	const c = CONTENT.find((q) => q.id === id);
	ui.room = {
		id,
		url: c.url,
		where: c.where,
		desc: c.desc,
		items: listed.map((it) => ({
			title: it.data.title,
			kind: it.data.label,
			cta: it.data.verb,
			href: it.data.url
		}))
	};
	ui.roomPreview = -1;
	ui.hoverItem = -1;
};

// Where closing the open item goes: to the entry that lists it (a chapter's résumé), or the room.
const backUrl = () => roomState.focusItem?.data.parent?.url ?? ui.room.url;

// Where an item is on the screen, for a page to grow out of: its object's box, or for an entry
// with no object, a point in the middle.
const itemRect = (it) => {
	if (!it.g) return { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
	const b = new Box3().setFromObject(it.g),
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
// The kit's close-up of an item: its object filling most of the picture, seen from the way it
// faces.
const itemPose = (it) => {
	const { position, target } = focusView(it.g, { aspect: roomCam.aspect });
	return { p: position, t: target };
};

// Pointing at an item lights it up: all of its objects, in the kit's highlight. In the Theatre
// it also puts that talk on the screen.
const setHover = (it) => {
	if (roomState.hover === it) return;
	roomState.hover = it;
	ui.hoverItem = it ? items().indexOf(it) : -1;
	roomState.built?.highlight(it?.id ?? null);
	if (roomState.built?.moves) roomState.reshadow = true;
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
	if (reduce || !it.g) return;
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

// An item opens as the page that grows out of its object: the camera moves up to it, the page
// starts on its outline and fills the window. An entry with no object opens where the camera is. The page's words
// are the entry's own route, rendered by the layout into ui/Page.svelte, which takes the focus;
// this only frames it. instant (a page opened by its address) shows it full at once.
const focusItem = (it, instant = false) => {
	roomState.focusItem = it;
	setHover(null);
	room.enabled = false;
	const show = () => {
		ui.page = { rect: itemRect(it), full: instant, closing: false };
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
	if (!it.g) return show();
	const { p, t } = itemPose(it);
	if (instant) {
		room.set(p, t);
		show();
	} else room.fly(p, t, 1500, show);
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
// Nothing in a room moves on its own, so its shadow map is drawn once the room is in its scene
// (threlte/World.svelte mounts it a frame or so after it is built), and again only when a
// highlight moved something. run/frame.js asks each frame inside a room.
let shadowed = null;
const roomShadowsNow = () => {
	const g = world.roomGroup?.parent ? world.roomGroup : null;
	if (g === shadowed && !roomState.reshadow) return false;
	shadowed = g;
	roomState.reshadow = false;
	return true;
};
// Each frame inside a room: the camera.
const roomStep = (now, dt) => {
	room.advance(now);
	room.update(dt);
};

export {
	backUrl,
	roomState,
	items,
	loadKit,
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
	roomShadowsNow,
	roomStep
};
