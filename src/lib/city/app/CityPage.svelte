<script>
	import { onMount } from 'svelte';
	import '$lib/city/styles/app.css';
	import CityUI from '$lib/city/ui/CityUI.svelte';

	// The city's home page, rendered by src/routes/+page.svelte (and by Storybook's moment stories,
	// dev/MomentStory.svelte, which can't load a +page file). The page's own parts (rail, dialogs, cards) are Svelte components over the city's shared
	// state (src/lib/city/ui/CityUI.svelte), prerendered with the page. The city builds itself as a
	// side effect of importing its modules, once Threlte's canvas has made the renderer
	// (src/lib/city/app/CityCanvas.svelte). Its signs are drawn to canvases as it builds, so the
	// fonts need to be in first; a slow font server only holds it up briefly. The #boot cover stays
	// up until app/boot.js lifts it.
	let CityCanvas = $state(null);
	// ?dev adds the dev panel (src/lib/city/dev/DevPanel.svelte).
	let DevPanel = $state(null);
	onMount(async () => {
		document.body.classList.add('booting');
		const fonts = ["700 20px 'Instrument Sans'", "600 20px 'Instrument Sans'", '600 20px Fraunces'];
		await Promise.race([
			Promise.all(fonts.map((f) => document.fonts.load(f))).catch(() => {}),
			new Promise((r) => setTimeout(r, 2500))
		]);
		try {
			CityCanvas = (await import('$lib/city/app/CityCanvas.svelte')).default;
		} catch (e) {
			document.getElementById('boot')?.classList.add('failed');
			throw e;
		}
		if (new URLSearchParams(location.search).has('dev'))
			DevPanel = (await import('$lib/city/dev/DevPanel.svelte')).default;
	});
</script>

<svelte:head>
	<link
		href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="boot" id="boot" role="status">
	<p class="boot-name">Diana Steakley-Freeman</p>
	<div class="boot-bar" aria-hidden="true"><span></span></div>
	<p class="boot-note">Building the city…</p>
	<p class="boot-note boot-fail">The city couldn’t load. Reload the page to try again.</p>
	<noscript><p class="boot-note">This page needs JavaScript to show the city.</p></noscript>
</div>
<div id="stage" aria-hidden="true">
	{#if CityCanvas}<CityCanvas />{/if}
</div>
<CityUI />
{#if DevPanel}<DevPanel />{/if}
