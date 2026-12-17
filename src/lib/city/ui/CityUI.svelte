<script>
	import { ui, world } from '../run/state.svelte.js';
	import Rail from './Rail.svelte';
	import Intro from './Intro.svelte';
	import HopPad from './HopPad.svelte';
	import Ride from './Ride.svelte';
	import Shortcuts from './Shortcuts.svelte';
	import { S } from '../core/copy.js';

	// Everything the page shows over the city, from the shared state (run/state.svelte.js). The
	// route's document (ui/Page.svelte) is the layout's, since it holds the route's content. Each
	// component reads the state it depends on and binds its own classes. First in the page, a
	// skip link that shows when it has the focus and jumps to the rail's list.
	const inRoom = $derived(ui.mode === 'room');
</script>

<a class="skip" href={inRoom ? '#here-menu' : '#r-places'}>{inRoom ? S.nav.skipRoom : S.nav.skip}</a
>
<Rail />
<Intro />
<!-- The places' name signs (threlte/Labels.svelte) are placed in here. They step aside behind
     the welcome and while riding, and are not shown inside a room or on a phone. -->
<div
	id="labels"
	class="labels"
	class:away={ui.introOn || ui.riding}
	hidden={ui.mode === 'room' || ui.mobile}
	bind:this={world.labels}
></div>
<HopPad />
<Shortcuts />
<Ride />
<div
	class="tip"
	aria-hidden="true"
	class:on={!!ui.tip}
	style:transform={ui.tip ? `translate(${ui.tip.x + 14}px, ${ui.tip.y + 16}px)` : null}
>
	{ui.tip?.text ?? ''}
</div>
<div class="veil" aria-hidden="true" class:on={ui.veil}></div>
<p class="sr" aria-live="polite">{ui.live}</p>

<style>
	.skip {
		position: fixed;
		top: 10px;
		left: 10px;
		z-index: var(--z-boot);
		padding: 10px 16px;
		border-radius: 999px;
		background: var(--dark);
		color: var(--white);
		font: 600 var(--fs-md) / 1 var(--font);
		text-decoration: none;
		transform: translateY(calc(-100% - 20px));
	}
	.skip:focus {
		transform: none;
	}
	.labels {
		position: fixed;
		inset: 0;
		pointer-events: none;
		z-index: var(--z-labels);
		transition: opacity var(--t-slow) ease;
	}
	.labels.away {
		opacity: 0;
		pointer-events: none;
	}
	.labels[hidden] {
		display: none;
	}
	/* The name of the room item under the pointer. */
	.tip {
		position: fixed;
		left: 0;
		top: 0;
		z-index: var(--z-pad);
		pointer-events: none;
		background: var(--dark);
		color: var(--white);
		font-size: var(--fs-sm);
		font-weight: 600;
		padding: 6px 10px;
		border-radius: 8px;
		box-shadow: 0 6px 16px rgba(10, 12, 30, 0.28);
		opacity: 0;
		transition: opacity 0.15s;
		white-space: nowrap;
	}
	.tip.on {
		opacity: 1;
	}
	/* The fade between the city and a room (run/enter.js). */
	.veil {
		position: fixed;
		inset: 0;
		z-index: var(--z-rail);
		background: var(--veil);
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.38s ease;
	}
	.veil.on {
		opacity: 1;
	}
</style>
