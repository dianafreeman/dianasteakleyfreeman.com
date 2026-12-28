import { goto } from '$app/navigation';
import { place } from '$lib/content';
import { typing } from '../core/env.js';
import { renderer } from '../core/renderer.js';
import { input, ui } from './state.svelte.js';
import { DIRS, canHop, endPreview, hop } from './preview.js';
import { backUrl, roomState } from './room.js';

// The keyboard and the pointer, apart from what the scene's objects get through Threlte
// (threlte/Picking.svelte): how the visitor last pointed, Escape, Enter and the arrow keys, and a
// workaround for drags that end outside the window. The rides' keys are run/rides/ride.js.
// Going in or out changes the page's address; run/route.js moves the city.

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
// Escape backs out of whatever is open: a preview, an item, a room. The welcome is a dialog and
// closes itself (ui/Intro.svelte).
addEventListener('keydown', (e) => {
	if (e.key !== 'Escape' || ui.intro) return;
	if (ui.mode === 'city' && ui.previewId) {
		endPreview(true);
		return;
	}
	if (roomState.focusItem) goto(backUrl());
	else if (ui.mode === 'room') goto('/');
});
// Enter goes into the focused place, like the pad's OK button (unless a button has the focus,
// which Enter presses instead).
addEventListener('keydown', (e) => {
	if (e.key !== 'Enter' || !ui.sticky || !canHop() || typing(e)) return;
	if (e.target.closest && e.target.closest('button, a, [tabindex]')) return;
	e.preventDefault();
	goto(place(ui.previewId).url);
});
// The arrow keys hop between places while one is focused.
addEventListener('keydown', (e) => {
	if (!DIRS[e.key] || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || typing(e)) return;
	if (hop(e.key)) e.preventDefault();
});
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
