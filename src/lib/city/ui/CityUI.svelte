<script>
	import { ui } from '../app/state.svelte.js';
	import Rail from './Rail.svelte';
	import Intro from './Intro.svelte';
	import HopPad from './HopPad.svelte';
	import Ride from './Ride.svelte';
	import Card from './Card.svelte';
	import Page from './Page.svelte';
	import Shortcuts from './Shortcuts.svelte';

	// Everything the page shows over the city, from the shared state (app/state.svelte.js). The
	// stylesheet keys some of its rules off classes on <body>; they follow the state here.
	$effect(() => {
		const b = document.body;
		b.dataset.mode = ui.mode;
		b.classList.toggle('is-mobile', ui.mobile);
		b.classList.toggle('intro-on', ui.introOn);
		b.classList.toggle('riding', ui.riding);
		b.classList.toggle('modal', ui.ride.ask === 'play');
		b.classList.toggle('has-pedals', ui.ride.pedals);
	});
</script>

<Rail />
<Intro />
<!-- The places' name signs (app/Labels.svelte) are placed in here. -->
<div id="labels"></div>
<HopPad />
<Shortcuts />
<Ride />
<Card />
<Page />
<div
	id="tip"
	aria-hidden="true"
	class:on={!!ui.tip}
	style:transform={ui.tip ? `translate(${ui.tip.x + 14}px, ${ui.tip.y + 16}px)` : null}
>
	{ui.tip?.text ?? ''}
</div>
<div id="veil" aria-hidden="true" class:on={ui.veil}></div>
<p class="sr" aria-live="polite" id="live">{ui.live}</p>
