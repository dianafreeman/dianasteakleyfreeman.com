<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { load } from '$lib/settings.svelte.js';
	import Analytics from '$lib/components/Analytics.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import CityPage from '$lib/city/threlte/CityPage.svelte';
	import Page from '$lib/city/ui/Page.svelte';
	import { act, route } from '$lib/city/run/state.svelte.js';

	// The city is on every route and stays mounted while the visitor moves between pages; the
	// route says what the city shows. Each page's load (src/routes/**/+page.js) says which place
	// it belongs to and whether it is an entry; this effect hands that to the city (run/route.js),
	// which flies there. The route's own HTML renders into the page's document (ui/Page.svelte).
	let { children } = $props();
	// The directory and the Lost & Found page read as documents over the city; the other pages are
	// what the city shows (and the document only when there is no city).
	const asDoc = $derived(!page.data.view || page.data.view === 'directory');
	onMount(load); // the visitor's settings, once the served HTML has been taken over
	$effect(() => {
		route.place = page.data.place ?? null;
		route.url = page.data.view === 'entry' ? page.url.pathname : null;
		act.route?.();
	});
</script>

<Analytics />
<Seo />
<CityPage />
<Page show={asDoc}>{@render children()}</Page>
