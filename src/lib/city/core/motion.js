// Reduced motion: the system setting, or ?reduce to check it without changing the setting.
// Its own module so the page's components can read it without loading Three.js; false on the
// server, which prerenders them.
const reduce =
	typeof matchMedia !== 'undefined' &&
	(matchMedia('(prefers-reduced-motion: reduce)').matches ||
		new URLSearchParams(location.search).has('reduce'));

export { reduce };
