<script>
	import RIDE from '../content/ride.json';
	import { act, ui } from '../app/state.svelte.js';

	// A directional pad with a back button in the middle. While a place is in view, the arrows (or
	// the arrow keys) move to the nearest place in that direction on screen, and the middle button
	// (or Escape) goes back to the whole city; app/experience.js works out which places those are.
	// While driving (app/ride.js), the arrows are held to drive and the middle button stops.
	const KEYS = [
		['ArrowUp', 'gas', 'ahead', 'M12 19V5M6 11l6-6 6 6'],
		['ArrowLeft', 'left', 'left', 'M19 12H5M11 6l-6 6 6 6'],
		['ArrowRight', 'right', 'right', 'M5 12h14M13 6l6 6-6 6'],
		['ArrowDown', 'back', 'back', 'M12 5v14M6 13l6 6 6-6']
	];
	const BACK = 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11';
	const STOP = 'M7 7l10 10M17 7 7 17';
	const DRIVE_LABEL = { gas: 'Forward', back: 'Reverse', left: 'Steer left', right: 'Steer right' };

	const driving = $derived(ui.ride.pedals);
	let down = $state({});
	// Held while driving: the pointer is captured so the key lets go wherever the finger ends up.
	const hold = (k, on) => (e) => {
		if (!driving) return;
		down[k] = on;
		act.pedal?.(k, on);
		if (on)
			try {
				e.currentTarget.setPointerCapture(e.pointerId);
			} catch {
				// Capture is a nicety; the pad still works without it.
			}
		e.preventDefault();
	};
	$effect(() => {
		if (!driving) down = {};
	});
</script>

<div
	class="hop"
	class:on={ui.pad.on || driving}
	class:driving
	id="hop"
	role="group"
	aria-label={driving ? RIDE.drive.title : 'Move between places'}
>
	{#each KEYS as [key, pedal, way, d] (key)}
		{@const to = ui.pad.dirs[key]}
		{#if driving}<button
				type="button"
				data-key={key}
				tabindex="-1"
				aria-label={DRIVE_LABEL[pedal]}
				class:down={down[pedal]}
				onpointerdown={hold(pedal, true)}
				onpointerup={hold(pedal, false)}
				onpointercancel={hold(pedal, false)}
				onlostpointercapture={hold(pedal, false)}
				oncontextmenu={(e) => e.preventDefault()}
				><svg viewBox="0 0 24 24" aria-hidden="true"><path {d} /></svg></button
			>{:else}<button
				type="button"
				data-key={key}
				disabled={ui.pad.on && !to}
				aria-label={to ? `Go ${way} to ${to}` : `Nothing ${way}`}
				title={to || ''}
				onclick={() => act.hop?.(key)}
				><svg viewBox="0 0 24 24" aria-hidden="true"><path {d} /></svg></button
			>{/if}
	{/each}
	<button
		type="button"
		class="hop-mid"
		data-key="Escape"
		aria-label={driving ? RIDE.drive.exit : 'Back to the whole city'}
		title={driving ? RIDE.drive.exit : 'Back'}
		onclick={() => (driving ? act.rideExit?.() : act.padBack?.())}
		><svg viewBox="0 0 24 24" aria-hidden="true"><path d={driving ? STOP : BACK} /></svg></button
	>
	<p class="hop-hint">Arrow keys and Esc work too</p>
</div>
