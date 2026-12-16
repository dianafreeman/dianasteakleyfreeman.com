<script>
	import { act, ui } from '../app/state.svelte.js';

	// While a place is in view, the arrow pad (or the arrow keys) moves to the nearest place in
	// that direction on screen. app/experience.js works out which places those are.
	const KEYS = [
		['ArrowUp', 'ahead', 'M12 19V5M6 11l6-6 6 6'],
		['ArrowLeft', 'left', 'M19 12H5M11 6l-6 6 6 6'],
		['ArrowDown', 'back', 'M12 5v14M6 13l6 6 6-6'],
		['ArrowRight', 'right', 'M5 12h14M13 6l6 6-6 6']
	];
</script>

<div class="hop" class:on={ui.pad.on} id="hop" role="group" aria-label="Move between places">
	{#each KEYS as [key, way, d] (key)}
		{@const to = ui.pad.dirs[key]}
		<button
			type="button"
			data-key={key}
			disabled={ui.pad.on && !to}
			aria-label={to ? `Go ${way} to ${to}` : `Nothing ${way}`}
			title={to || ''}
			onclick={() => act.hop?.(key)}
			><svg viewBox="0 0 24 24" aria-hidden="true"><path {d} /></svg></button
		>
	{/each}
	<p class="hop-hint">Arrow keys work too</p>
</div>
