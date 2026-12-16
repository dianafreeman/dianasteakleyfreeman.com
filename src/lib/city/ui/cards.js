import { reduce } from '../core/motion.js';
import { ui } from '../app/state.svelte.js';

// On a phone the rail is a strip of cards. The card a scripted scroll of the strip is heading
// for: the caller has already previewed it, so ui/mobile.js skips the cards the scroll passes on
// the way (on a slow phone a smooth scroll can pause long enough on each to look settled) and
// doesn't preview it again.
const steer = { to: null };
const centerCard = (b) => {
	if (!ui.mobile || !b) return;
	steer.to = b;
	b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
};
// The rail's card for a place.
const placeCard = (id) => document.querySelector(`#r-places .r-item[data-id="${id}"]`);

export { steer, centerCard, placeCard };
