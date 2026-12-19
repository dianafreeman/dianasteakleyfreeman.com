import * as THREE from 'three';
import { itemRegistry, reseed } from './kit.js';
import { build as home } from './home.js';
import { build as library } from './library.js';
import { build as workshop } from './workshop.js';
import { build as theatre } from './theatre.js';
import { build as cityhall } from './cityhall.js';
import { build as community } from './community.js';

export const ROOM_IDS = ['home', 'cityhall', 'workshop', 'library', 'theatre', 'community'];
const BUILDERS = { home, library, workshop, theatre, cityhall, community };

// Text printed on the room's objects. Self-host both families (see ROOMS_START_HERE.md).
export const ROOM_FONTS = [
	'600 40px "Instrument Sans"',
	'700 40px "Instrument Sans"',
	'600 40px "Fraunces Variable"'
];
export const loadRoomFonts = async () => {
	await Promise.all(ROOM_FONTS.map((f) => document.fonts.load(f)));
	const missing = ROOM_FONTS.filter((f) => !document.fonts.check(f));
	if (missing.length)
		console.warn(
			`Room fonts did not load (${missing.join(', ')}), so printed text in the rooms will use a fallback font.`
		);
};

const HOVER = new THREE.Color('#ffcf87');

// Give each item its own copies of its materials, so lighting one item never lights the others.
const ownMaterials = (groups) =>
	groups.forEach((g) =>
		g.traverse((o) => {
			if (!o.isMesh || o.userData.ownMat) return;
			o.material = o.material.clone();
			o.userData.ownMat = true;
			o.userData.baseEmissive = o.material.emissive?.clone();
			o.userData.baseIntensity = o.material.emissiveIntensity;
		})
	);

const setHover = (group, on) =>
	group.traverse((o) => {
		const m = o.material;
		if (!o.isMesh || !m.emissive || m.emissiveMap || o.userData.baseIntensity > 0.2) return; // leave printed and glowing parts alone
		m.emissive.copy(on ? HOVER : o.userData.baseEmissive);
		m.emissiveIntensity = on ? 0.14 : o.userData.baseIntensity;
	});

export const disposeObject = (root) =>
	root.traverse((o) => {
		o.geometry?.dispose();
		[o.material]
			.flat()
			.filter(Boolean)
			.forEach((m) => {
				Object.values(m).forEach((v) => v?.isTexture && v.dispose());
				m.dispose();
			});
	});

// await createRoomKit() once, after the fonts have loaded, then build a room each time one is entered.
export const createRoomKit = async () => {
	await loadRoomFonts();
	const room = (id, content, { selected } = {}) => {
		if (!BUILDERS[id]) throw new Error(`Unknown room "${id}". Rooms are ${ROOM_IDS.join(', ')}.`);
		reseed(7); // the same room always gets the same books, panes and lit windows
		const group = new THREE.Group();
		group.name = `room:${id}`;
		const { items, item } = itemRegistry();
		const extra = BUILDERS[id](group, { content, item, selected }) ?? {};
		ownMaterials([...items.values()].flat());
		let hovered = null;
		return {
			group,
			items, // Map of item id → [Group], each Group named item:<id> with its entry in userData.item
			itemAt: (object) => {
				for (let o = object; o; o = o.parent) if (o.userData.item) return o.userData.item.id;
				return null;
			},
			highlight: (id) => {
				if (hovered === id) return;
				(items.get(hovered) ?? []).forEach((g) => setHover(g, false));
				hovered = id ?? null;
				(items.get(hovered) ?? []).forEach((g) => setHover(g, true));
				extra.select?.(id ?? undefined);
			},
			focusTarget: (id) => (items.get(id) ?? [])[0] ?? null, // pass to focusView() for the desktop close-up
			select: extra.select ?? (() => {}), // the Theatre's screen; a no-op elsewhere
			dispose: () => disposeObject(group)
		};
	};
	return { room };
};
