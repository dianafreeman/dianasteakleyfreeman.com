<script>
	import RIDE from '../content/ride.json';
	import { act, ui } from '../app/state.svelte.js';
	import { CONTENT } from '../content/places.js';

	// A directional pad laid out like a TV remote: OK in the middle, Back underneath. While a place
	// is in view, the arrows (or the arrow keys) move to the nearest place in that direction on
	// screen, OK (or Enter) goes inside, and Back (or Escape) returns to the whole city;
	// app/experience.js works out which places those are. While driving (app/ride.js), the arrows
	// are held to drive, OK goes inside when the car is stopped at a door, and Back stops driving.
	const KEYS = [
		['ArrowUp', 'gas', 'ahead', 'M12 19V5M6 11l6-6 6 6'],
		['ArrowLeft', 'left', 'left', 'M19 12H5M11 6l-6 6 6 6'],
		['ArrowRight', 'right', 'right', 'M5 12h14M13 6l6 6-6 6'],
		['ArrowDown', 'back', 'back', 'M12 5v14M6 13l6 6 6-6']
	];
	const BACK = 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11';
	const STOP = 'M7 7l10 10M17 7 7 17';
	const ENTER = 'M14 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H4';
	const DRIVE_LABEL = { gas: 'Forward', back: 'Reverse', left: 'Steer left', right: 'Steer right' };

	const driving = $derived(ui.ride.pedals);
	const here = $derived(CONTENT.find((c) => c.id === ui.previewId));
	const ok = $derived(
		driving
			? ui.ride.stop && { label: ui.ride.stop.go, run: () => act.rideGo?.() }
			: here && { label: `Go inside ${here.where}`, run: () => act.commit?.(here.id) }
	);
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
		data-key="Enter"
		disabled={!ok}
		aria-label={ok ? ok.label : 'Nothing to go into here'}
		title={ok ? ok.label : ''}
		onclick={() => ok?.run()}
		><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ENTER} /></svg></button
	>
	<button
		type="button"
		class="hop-back"
		data-key="Escape"
		aria-label={driving ? RIDE.drive.exit : 'Back to the whole city'}
		onclick={() => (driving ? act.rideExit?.() : act.padBack?.())}
		><svg viewBox="0 0 24 24" aria-hidden="true"><path d={driving ? STOP : BACK} /></svg>{driving
			? 'Stop'
			: 'Back'}</button
	>
	<p class="hop-hint">Arrow keys, Enter and Esc work too</p>
</div>
