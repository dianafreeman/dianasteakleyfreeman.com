import * as THREE from 'three';
import { merge } from '../../core/merge.js';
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
// The item's meshes that shared a material share its copy, so they can still merge into one.
const copies = new WeakSet();
const ownMaterials = (groups) => {
	const mine = new Map();
	groups.forEach((g) =>
		g.traverse((o) => {
			if (!o.isMesh || copies.has(o.material)) return;
			if (!mine.has(o.material)) {
				const m = o.material.clone();
				m.userData.baseEmissive = m.emissive?.clone();
				m.userData.baseIntensity = m.emissiveIntensity;
				copies.add(m);
				mine.set(o.material, m);
			}
			o.material = mine.get(o.material);
		})
	);
};

// Lights only the item's own copies: printed and glowing parts are left alone, and so is a shared
// material a room swaps in later (the Theatre's lit poster frame), which would light every piece
// that uses it.
const setHover = (group, on) =>
	group.traverse((o) => {
		const m = o.material;
		if (!o.isMesh || !copies.has(m) || !m.emissive || m.emissiveMap) return;
		if (m.userData.baseIntensity > 0.2) return;
		m.emissive.copy(on ? HOVER : m.userData.baseEmissive);
		m.emissiveIntensity = on ? 0.14 : m.userData.baseIntensity;
	});

// The builders make one mesh per box: a room has hundreds, each a draw. Once it is built, meshes
// that share a material fold into one (core/merge.js), inside each item, so pointing at, lighting
// and framing an item still work, and across the rest of the room. What a room changes after it is
// built (the Theatre's poster frames, marked userData.keep) is left as it is. Every piece keeps its
// shadow: a room's shadows are drawn once (run/frame.js) and seen close up.
const mergeRoom = (group, items) => {
	const keep = [];
	group.traverse((o) => o.userData.keep && keep.push(o));
	merge(
		{ parts: { list: [group], add: (statics) => group.add(statics) } },
		{ roots: items, skip: keep, flat: 0, tiny: 0 }
	);
};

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
		items.forEach(ownMaterials);
		mergeRoom(group, [...items.values()].flat());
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
			moves: !!extra.select, // highlighting moves something (the Theatre's posters step forward)
			dispose: () => disposeObject(group)
		};
	};
	return { room };
};
