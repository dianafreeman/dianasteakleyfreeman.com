import { V, reduce, say } from '../core/env.js';
import { camera } from '../core/renderer.js';
import { CONTENT } from '../content/places.js';
import { H } from '../threlte/handles.js';
import { S } from '../core/copy.js';
import { city, room, roomHome, sph } from '../camera/cameras.js';
import { cubicInOut as ease } from 'svelte/easing';
import { ui } from './state.svelte.js';
import { loadRoom } from '../build/rooms/index.js';
import { buildRoom, focusItem, items, roomState, setHover, setRoomPreview } from './room.js';

// Going in and out of a place: the flight to its door, the door opening, the veil, the room
// appearing (run/room.js builds it), and coming back out to the city. The rail's room title takes
// the focus on arrival (ui/Rail.svelte).

const visit = {
	saved: null, // the city view to return to when leaving a room
	openDoor: null, // the door opening: { k, start }
	pendingItem: null // the URL of an item to open on arriving in a room (run/route.js)
};
// The fade between the city and a room.
const veil = (on) => {
	ui.veil = on;
};
// Behind the veil the room is built and the view set at its door, then the camera settles into
// the room. instant (a page opened by its address) skips the waits and the flight.
const goInside = (id, instant = false) => {
	veil(true);
	loadRoom(id).catch(() => {}); // the room's module loads on first entry: start now, behind the veil
	const quick = instant || reduce;
	setTimeout(
		async () => {
			await buildRoom(id);
			ui.mode = 'room';
			const h = roomHome();
			const pending = visit.pendingItem;
			visit.pendingItem = null;
			const openPending = () => {
				const it = pending && items().find((q) => q.data.url === pending);
				if (it) focusItem(it, instant);
				else room.enabled = true;
			};
			if (instant) {
				room.set(h.p, h.t);
				veil(false);
				openPending();
			} else {
				room.set(sph(0.78, 1.25, 4.5, V(1.6, 1.3, 2.6)), V(0.6, 1.2, 0));
				room.enabled = false;
				veil(false);
				room.fly(h.p, h.t, 2000, openPending);
			}
			ui.live =
				S.announce.enter[id] ||
				say(S.announce.enter.default, {
					place: CONTENT.find((q) => q.id === id).where.toLowerCase()
				});
		},
		quick ? 0 : 400
	);
};
const enter = (id) => {
	const k = H.places.get(id);
	if (!k || ui.focus) return;
	ui.focus = id;
	visit.saved = city.pose();
	city.enabled = false;
	camera.near = 0.15;
	camera.updateProjectionMatrix();
	const target = k.door.clone().add(V(0, 0.15, 0));
	const pos = k.door.clone().add(k.out(V(0.9, 1.1, 3.6)));
	city.fly(pos, target, 2000, () => {
		visit.openDoor = { k, start: performance.now() };
		city.fly(k.door.clone().add(k.out(V(0.1, 0.25, 0.9))), target, reduce ? 0 : 1100, () =>
			goInside(id)
		);
	});
};
// Each frame: the door swings open over 900 ms, and the door light comes up with it.
const doorStep = (now) => {
	if (!visit.openDoor) return;
	const t = Math.min(1, (now - visit.openDoor.start) / 900),
		e = ease(t);
	visit.openDoor.k.hinge.rotation.y = -1.25 * e;
	H.doorLight.position.copy(visit.openDoor.k.doorLightAt);
	H.doorLight.intensity = 1.3 * e;
};
// Out of the room and back to the view the visitor came in from; then() runs once there.
const leaveRoom = (then) => {
	if (ui.mode !== 'room') return;
	ui.page = null;
	ui.covered = false;
	roomState.focusItem = null;
	setHover(null);
	ui.tip = null;
	veil(true);
	setTimeout(
		() => {
			ui.mode = 'city';
			setRoomPreview(null);
			room.enabled = false;
			const k = H.places.get(ui.focus);
			ui.live = say(S.announce.leave, {
				street: S.announce.streets[ui.focus] || S.announce.streets.default
			});
			visit.openDoor = null;
			k.hinge.rotation.y = 0;
			H.doorLight.intensity = 0;
			city.set(k.door.clone().add(k.out(V(0.9, 1.1, 3.6))), k.door.clone().add(V(0, 0.15, 0)));
			veil(false);
			city.fly(visit.saved.p, visit.saved.t, 1700, () => {
				city.enabled = true;
				camera.near = 1;
				camera.updateProjectionMatrix();
				then?.();
			});
			ui.focus = null;
		},
		reduce ? 0 : 400
	);
};

export { visit, veil, enter, goInside, doorStep, leaveRoom };
