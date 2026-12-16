import { $ } from '../core/env.js';
import {
	isMobile,
	startPreview,
	endPreview,
	startRoomPreview,
	endRoomPreview,
	roomItems,
	steer
} from '../app/experience.js';

// On phones the rail becomes a bottom sheet of swipeable cards.
// Whichever card settles in the middle drives the camera: a place glides the city to it,
// a room item frames that object. The first card in each list returns to the wide view.

const SETTLE_MS = 140;

const centeredCard = (list) => {
	const r = list.getBoundingClientRect(),
		mid = r.left + r.width / 2;
	return (
		[...list.querySelectorAll('.r-item')]
			.map((b) => {
				const q = b.getBoundingClientRect();
				return { b, d: Math.abs(q.left + q.width / 2 - mid) };
			})
			.sort((a, b) => a.d - b.d)[0]?.b ?? null
	);
};

const onSettle = (list, pick) => {
	let timer = null,
		last = null;
	// A finger on the strip takes over from a scripted scroll (see steer in app/experience.js).
	for (const type of ['pointerdown', 'touchstart', 'wheel'])
		list.addEventListener(
			type,
			() => {
				if (list.contains(steer.to)) steer.to = null;
			},
			{ passive: true }
		);
	list.addEventListener(
		'scroll',
		() => {
			if (!isMobile()) return;
			clearTimeout(timer);
			timer = setTimeout(() => {
				const b = centeredCard(list);
				if (!b || b === last) return;
				const steered = list.contains(steer.to);
				// Passing through on the way to the steered card.
				if (steered && b !== steer.to) return;
				last = b;
				list.querySelectorAll('.r-item').forEach((x) => x.classList.toggle('centered', x === b));
				if (steered) steer.to = null;
				else pick(b);
			}, SETTLE_MS);
		},
		{ passive: true }
	);
};

onSettle($('r-places'), (b) =>
	b.dataset.id === 'city' ? endPreview(true) : startPreview(b.dataset.id)
);
onSettle($('here-menu'), (b) => {
	const it = roomItems[Number(b.dataset.idx)];
	return it ? startRoomPreview(it) : endRoomPreview();
});
