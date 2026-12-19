<script>
	import { onMount } from 'svelte';
	import '@fontsource/instrument-sans/400.css';
	import '@fontsource/instrument-sans/500.css';
	import '@fontsource/instrument-sans/600.css';
	import '@fontsource/instrument-sans/700.css';
	import '@fontsource-variable/fraunces/opsz.css';
	import '@fontsource-variable/source-serif-4/opsz.css';
	import '@fontsource-variable/source-serif-4/opsz-italic.css';
	import '@fontsource/poppins/400.css';
	import '@fontsource/poppins/500.css';
	import '@fontsource/poppins/600.css';
	import '@fontsource/poppins/700.css';
	import '@fontsource/poppins/800.css';
	import sans600 from '@fontsource/instrument-sans/files/instrument-sans-latin-600-normal.woff2?url';
	import sans700 from '@fontsource/instrument-sans/files/instrument-sans-latin-700-normal.woff2?url';
	import serif from '@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal.woff2?url';
	import '$lib/city/ui/tokens.css';
	import '$lib/city/ui/base.css';
	import CityUI from '$lib/city/ui/CityUI.svelte';
	import { ui } from '$lib/city/run/state.svelte.js';
	import { S } from '$lib/city/core/copy.js';

	// The city, on every page: src/routes/+layout.svelte renders it (and so do Storybook's moment
	// stories, dev/MomentStory.svelte, which can't load a layout). The page's own parts (rail,
	// dialogs) are Svelte components over the city's shared state (src/lib/city/ui/CityUI.svelte),
	// prerendered with the page; the route's document is the layout's (ui/Page.svelte). The city is
	// built once Threlte's canvas has made the renderer (src/lib/city/threlte/CityCanvas.svelte).
	// Its signs are drawn to canvases as it builds, so the fonts need to be in first: they are
	// self-hosted (@fontsource) and the three the signs use are preloaded; a slow connection only
	// holds it up briefly. The loading cover (ui.boot) stays up until threlte/boot.js
	// lifts it. Without WebGL, or if the city fails to load, the cover goes and the pages stay as
	// documents (ui.flat).
	let CityCanvas = $state(null);
	// ?dev adds the dev panel (src/lib/city/dev/DevPanel.svelte).
	let DevPanel = $state(null);
	const hasWebGL = () => {
		try {
			const c = document.createElement('canvas');
			return !!(c.getContext('webgl2') || c.getContext('webgl'));
		} catch {
			return false;
		}
	};
	const flat = () => {
		ui.flat = true;
		ui.boot = null;
	};
	onMount(async () => {
		ui.booted = true;
		if (!hasWebGL()) return flat();
		const fonts = [
			"700 20px 'Instrument Sans'",
			"600 20px 'Instrument Sans'",
			"600 20px 'Fraunces Variable'"
		];
		await Promise.race([
			Promise.all(fonts.map((f) => document.fonts.load(f))).catch(() => {}),
			new Promise((r) => setTimeout(r, 2500))
		]);
		try {
			CityCanvas = (await import('$lib/city/threlte/CityCanvas.svelte')).default;
		} catch (e) {
			flat();
			throw e;
		}
		if (new URLSearchParams(location.search).has('dev'))
			DevPanel = (await import('$lib/city/dev/DevPanel.svelte')).default;
	});
</script>

<svelte:head>
	{#each [sans600, sans700, serif] as href (href)}
		<link rel="preload" as="font" type="font/woff2" crossorigin="anonymous" {href} />
	{/each}
</svelte:head>

{#if ui.boot}
	<div
		class="boot"
		class:out={ui.boot === 'out'}
		class:failed={ui.boot === 'failed'}
		id="boot"
		role="status"
	>
		<p class="boot-name">{S.identity.name}</p>
		<div class="boot-bar" aria-hidden="true"><span></span></div>
		<p class="boot-note">{S.boot.building}</p>
		<p class="boot-note boot-fail">{S.boot.failed}</p>
		<noscript><p class="boot-note">{S.boot.noscript}</p></noscript>
	</div>
{/if}
<div id="stage" aria-hidden="true" hidden={ui.flat}>
	{#if CityCanvas}<CityCanvas />{/if}
</div>
<CityUI />
{#if DevPanel}<DevPanel />{/if}

<style>
	/* The loading cover: up from the first paint until threlte/boot.js lifts it. It shows only
	   while a script can lift it (src/app.html marks html.js); without one the pages are plain
	   documents beside the rail. */
	.boot {
		position: fixed;
		inset: 0;
		z-index: var(--z-boot);
		display: none;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 18px;
		padding: 24px;
		background: linear-gradient(#182344 0%, #34447a 55%, #8a9bc7 100%);
		color: var(--white);
		text-align: center;
		transition: opacity 0.6s ease;
	}
	:global(html.js) .boot {
		display: flex;
	}
	.boot.out {
		opacity: 0;
		pointer-events: none;
	}
	.boot-name {
		margin: 0;
		font: 600 clamp(22px, 4vw, 30px) / 1.2 var(--font-ui);
		letter-spacing: -0.01em;
	}
	.boot-note {
		margin: 0;
		font-size: var(--fs-md);
		color: #c8d0ea;
	}
	.boot-bar {
		width: min(220px, 60vw);
		height: 3px;
		border-radius: 3px;
		background: rgba(255, 255, 255, 0.18);
		overflow: hidden;
	}
	.boot-bar span {
		display: block;
		width: 40%;
		height: 100%;
		border-radius: 3px;
		background: var(--warm);
		animation: boot-slide 1.3s ease-in-out infinite;
	}
	.boot-fail,
	.boot.failed .boot-bar,
	.boot.failed .boot-note:not(.boot-fail) {
		display: none;
	}
	.boot.failed .boot-fail {
		display: block;
	}
	@keyframes boot-slide {
		0% {
			transform: translateX(-110%);
		}
		100% {
			transform: translateX(260%);
		}
	}
	:global(html.reduce) .boot {
		transition: none;
	}
	:global(html.reduce) .boot-bar span {
		animation: none;
		width: 100%;
		opacity: 0.6;
	}
	@media (prefers-reduced-motion: reduce) {
		.boot {
			transition: none;
		}
		.boot-bar span {
			animation: none;
			width: 100%;
			opacity: 0.6;
		}
	}
</style>
