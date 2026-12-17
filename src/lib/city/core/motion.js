import { onSetting } from '$lib/settings.svelte.js';

// Reduced motion: the system setting, the visitor's own setting (src/lib/settings.svelte.js), or
// ?reduce to check it without changing either. `reduce` is a live binding: importers read the
// current value each time. False on the server, which prerenders the components that read it.
const system =
	typeof matchMedia !== 'undefined' &&
	(matchMedia('(prefers-reduced-motion: reduce)').matches ||
		new URLSearchParams(location.search).has('reduce'));
let reduce = system;
onSetting((s) => {
	reduce = system || s.reduceMotion;
});

export { reduce };
