<script>
	import { afterNavigate } from '$app/navigation';
	import { GA_ID } from '$lib/config.js';
	import { settings } from '$lib/settings.svelte.js';
	import { pageView, start, stop } from '$lib/analytics.js';

	// Analytics, in the root layout: on while the visitor's consent (the Privacy page) says
	// 'granted', off otherwise. See src/lib/analytics.js.
	$effect(() => {
		if (settings.consent === 'granted') {
			start(GA_ID);
			pageView();
		} else stop(GA_ID);
	});
	afterNavigate(({ from }) => {
		if (from && settings.consent === 'granted') pageView();
	});
</script>
