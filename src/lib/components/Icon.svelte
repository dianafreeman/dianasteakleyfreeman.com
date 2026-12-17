<script>
	// The site's glyphs: one stroked path each on a 24-unit grid, drawn in the current color. Shapes
	// that would be circles or rectangles are written as arcs, so each glyph is one path.
	const PATHS = {
		up: 'M12 19V5M6 11l6-6 6 6',
		down: 'M12 5v14M6 13l6 6 6-6',
		left: 'M19 12H5M11 6l-6 6 6 6',
		right: 'M5 12h14M13 6l6 6-6 6',
		back: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
		stop: 'M7 7l10 10M17 7 7 17',
		enter: 'M14 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H4',
		settings: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
		wheel:
			'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M3.2 10.6 10 12M20.8 10.6 14 12M12 14v7',
		car: 'M5 16h14M3.5 16v-3.2l2.2-4.3A2 2 0 0 1 7.5 7.4h9a2 2 0 0 1 1.8 1.1l2.2 4.3V16M3.5 12.8h17M5.7 16.5a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0M14.7 16.5a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0',
		train:
			'M8 3.5h8a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3zM5 10.5h14M9 20l-1.5 1.5M15 20l1.5 1.5M8.5 13.5h.01M15.5 13.5h.01'
	};
	let { name, size = 20, stroke = 2 } = $props();
</script>

<svg
	viewBox="0 0 24 24"
	width={size}
	height={size}
	aria-hidden="true"
	fill="none"
	stroke="currentColor"
	stroke-width={stroke}
	stroke-linecap="round"
	stroke-linejoin="round"><path d={PATHS[name]} /></svg
>

<style>
	svg {
		display: block;
		flex: none;
	}
</style>
