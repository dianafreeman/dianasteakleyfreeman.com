import { ui } from '../run/state.svelte.js';
import { steer } from './cards.js';

// On phones the rail becomes a bottom sheet of swipeable cards. Whichever card settles in the
// middle drives the camera: a place glides the city to it, a room item frames that object. The
// first card in each list returns to the wide view. `settle` is a Svelte action on each list;
// pick is called with the card that settled.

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

const settle = (list, pick) => {
	let timer = null,
		last = null;
	// A finger on the strip takes over from a scripted scroll (see ui/cards.js).
	const takeOver = () => {
		if (list.contains(steer.to)) steer.to = null;
	};
	const onScroll = () => {
		if (!ui.mobile) return;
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
	};
	const TAKE = ['pointerdown', 'touchstart', 'wheel'];
	TAKE.forEach((t) => list.addEventListener(t, takeOver, { passive: true }));
	list.addEventListener('scroll', onScroll, { passive: true });
	return {
		update(p) {
			pick = p;
		},
		destroy() {
			clearTimeout(timer);
			TAKE.forEach((t) => list.removeEventListener(t, takeOver));
			list.removeEventListener('scroll', onScroll);
		}
	};
};

export { settle };
