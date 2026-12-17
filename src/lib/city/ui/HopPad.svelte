<script>
	import { S, say } from '../core/copy.js';
	import { act, ui } from '../run/state.svelte.js';
	import { CONTENT } from '../content/places.js';
	import Icon from '$lib/components/Icon.svelte';

	// A directional pad laid out like a TV remote: OK in the middle, Back underneath. While a place
	// is in view, the arrows (or the arrow keys) move to the nearest place in that direction on
	// screen, OK (or Enter) goes inside, and Back (or Escape) returns to the whole city;
	// run/preview.js works out which places those are. While driving (run/rides/drive.js), the arrows
	// are held to drive, OK goes inside when the car is stopped at a door, and Back stops driving.
	const KEYS = [
		['ArrowUp', 'gas', 'ahead', 'up'],
		['ArrowLeft', 'left', 'left', 'left'],
		['ArrowRight', 'right', 'right', 'right'],
		['ArrowDown', 'back', 'back', 'down']
	];

	const driving = $derived(ui.ride.pedals);
	const here = $derived(CONTENT.find((c) => c.id === ui.previewId));
	const ok = $derived(
		driving
			? ui.ride.stop && { label: ui.ride.stop.go, run: () => act.rideGo?.() }
			: here && {
					label: say(S.pad.goInside, { place: here.where }),
					run: () => act.visit?.(here.id)
				}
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

<!-- On a phone the pad sits above the rail's card sheet, whose height the rail keeps (ui.rail). -->
<div
	class="hop"
	class:on={ui.pad.on || driving}
	class:driving
	id="hop"
	role="group"
	aria-label={driving ? S.ride.drive.title : S.pad.label}
	style:--sheet={ui.mobile && ui.rail.h ? ui.rail.h + 'px' : null}
>
	{#each KEYS as [key, pedal, way, icon] (key)}
		{@const to = ui.pad.dirs[key]}
		{#if driving}<button
				type="button"
				data-key={key}
				tabindex="-1"
				aria-label={S.pad.drive[pedal]}
				class:down={down[pedal]}
				onpointerdown={hold(pedal, true)}
				onpointerup={hold(pedal, false)}
				onpointercancel={hold(pedal, false)}
				onlostpointercapture={hold(pedal, false)}
				oncontextmenu={(e) => e.preventDefault()}><Icon name={icon} /></button
			>{:else}<button
				type="button"
				data-key={key}
				disabled={ui.pad.on && !to}
				aria-label={say(to ? S.pad.go : S.pad.nothing, { way: S.pad.ways[way], to })}
				title={to || ''}
				onclick={() => act.hop?.(key)}><Icon name={icon} /></button
			>{/if}
	{/each}
	<button
		type="button"
		class="mid"
		data-key="Enter"
		disabled={!ok}
		aria-label={ok ? ok.label : S.pad.nothingInside}
		title={ok ? ok.label : ''}
		onclick={() => ok?.run()}><Icon name="enter" /></button
	>
	<button
		type="button"
		class="back"
		data-key="Escape"
		aria-label={driving ? S.ride.drive.exit : S.pad.backToCity}
		onclick={() => (driving ? act.rideExit?.() : act.padBack?.())}
		><Icon name={driving ? 'stop' : 'back'} size={16} />{driving ? S.pad.stop : S.pad.back}</button
	>
	<p class="hint">{S.pad.hint}</p>
</div>

<style>
	/* Bottom-right corner (above the card sheet on phones). */
	.hop {
		position: fixed;
		z-index: var(--z-pad);
		right: 40px;
		bottom: calc(32px + env(safe-area-inset-bottom));
		display: grid;
		grid-template-columns: repeat(3, 44px);
		grid-template-areas: '. up .' 'left mid right' '. down .' 'back back back' 'hint hint hint';
		gap: 6px;
		justify-items: center;
		opacity: 0;
		visibility: hidden;
		transition:
			opacity var(--t-soft) ease,
			visibility 0s linear var(--t-soft);
	}
	.hop.on {
		opacity: 1;
		visibility: visible;
		transition: opacity var(--t-soft) ease;
	}
	button {
		width: 44px;
		height: 44px;
		border-radius: 12px;
		border: 1px solid var(--hairline);
		background: var(--dark-soft);
		color: var(--white);
		display: grid;
		place-items: center;
		cursor: pointer;
		box-shadow: var(--shadow);
		transition:
			background 0.2s,
			border-color 0.2s,
			opacity 0.2s;
	}
	button:hover:not(:disabled) {
		background: var(--dark-firm);
		border-color: var(--warm-line);
	}
	button:disabled {
		opacity: 0.3;
		cursor: default;
	}
	[data-key='ArrowUp'] {
		grid-area: up;
	}
	[data-key='ArrowLeft'] {
		grid-area: left;
	}
	[data-key='ArrowDown'] {
		grid-area: down;
	}
	[data-key='ArrowRight'] {
		grid-area: right;
	}
	.mid {
		grid-area: mid;
		border-radius: 50%;
	}
	.back {
		grid-area: back;
		width: 100%;
		height: 36px;
		margin-top: 4px;
		border-radius: 999px;
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 6px;
		font: 500 var(--fs-sm) / 1 var(--font);
	}
	.hop.driving {
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
	}
	.hop.driving button {
		touch-action: none;
		-webkit-tap-highlight-color: transparent;
	}
	.hop.driving button.down {
		background: var(--warm-fill);
		border-color: var(--warm);
	}
	.hop.driving .hint {
		display: none;
	}
	.hint {
		grid-area: hint;
		justify-self: end; /* wider than the pad: runs off to the left, not past the screen edge */
		margin: 4px 0 0;
		font-size: 12px;
		color: var(--white-dim);
		white-space: nowrap;
		text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
	}
	@media (max-width: 760px) {
		.hop {
			right: 12px;
			bottom: calc(var(--sheet, 300px) + 8px);
			grid-template-columns: repeat(3, 40px);
			gap: 5px;
		}
		button {
			width: 40px;
			height: 40px;
		}
		.hint {
			display: none;
		}
		.hop.driving {
			right: 18px;
			bottom: calc(18px + env(safe-area-inset-bottom));
			grid-template-columns: repeat(3, 56px);
		}
		.hop.driving button {
			width: 56px;
			height: 56px;
		}
		.hop.driving .back {
			width: 100%;
			height: 44px;
		}
	}
</style>
