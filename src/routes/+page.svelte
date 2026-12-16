<script>
	import { onMount } from 'svelte';
	import '$lib/city/styles/app.css';

	// The city builds itself as a side effect of importing its modules, against the markup below,
	// once Threlte's canvas has made the renderer (src/lib/city/app/CityCanvas.svelte). Its signs
	// are drawn to canvases as it builds, so the fonts need to be in first; a slow font server only
	// holds it up briefly. The #boot cover stays up until app/boot.js lifts it.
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
<aside class="rail" id="rail" aria-label="Site navigation">
	<div class="r-top">
		<button type="button" class="r-name" id="brand-btn">Diana Steakley-Freeman</button>
		<p class="r-role">Systems, Science &amp; Society</p>
	</div>
	<div class="r-mid">
		<nav id="r-city" aria-label="Places">
			<ul class="r-list" id="r-places"></ul>
		</nav>
		<div id="r-room" hidden>
			<button type="button" class="r-back" id="r-out"
				><span aria-hidden="true">←</span> The city</button
			>
			<h2 class="r-roomtitle" id="crumb" tabindex="-1"></h2>
			<p class="r-roomdesc" id="r-roomdesc"></p>
			<ul class="r-list small" id="here-menu" aria-label="In this room"></ul>
		</div>
	</div>
	<div class="r-foot">
		<button type="button" class="r-link" id="contact-link">Contact</button>
		<button type="button" class="r-link" id="overview-link">See the whole city</button>
		<button type="button" class="r-link" id="help-btn">Replay intro</button>
		<p class="r-hint" id="r-hint">Point at a place to look at it. Drag the city to explore.</p>
	</div>
</aside>
<div class="intro" id="intro" role="dialog" aria-modal="true" aria-labelledby="w-title" hidden>
	<div class="intro-inner">
		<h1 id="w-title" class="hi" tabindex="-1">Hi, I’m <em>Diana.</em></h1>
		<p class="l2">Systems, Science &amp; Society</p>
		<ul class="how">
			<li>
				<svg viewBox="0 0 24 24" aria-hidden="true"
					><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5" /></svg
				>Drag to turn, right-drag or Shift-drag to move
			</li>
			<li>
				<svg viewBox="0 0 24 24" aria-hidden="true"
					><path d="M6 21V4h10v17M6 21h14M13 12h.01" /></svg
				>Click a lit doorway to step inside
			</li>
			<li>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" /></svg>Or
				point at a place in the list to look at it
			</li>
		</ul>
		<button type="button" class="enter" id="w-go"
			>Enter the city <span aria-hidden="true">→</span></button
		>
	</div>
</div>
<div id="labels"></div>

<div class="hop" id="hop" role="group" aria-label="Move between places">
	<button type="button" data-key="ArrowUp"
		><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg></button
	>
	<button type="button" data-key="ArrowLeft"
		><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg></button
	>
	<button type="button" data-key="ArrowDown"
		><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg></button
	>
	<button type="button" data-key="ArrowRight"
		><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button
	>
	<p class="hop-hint">Arrow keys work too</p>
</div>

<div class="ask" id="ride-ask" role="dialog" aria-modal="true" aria-labelledby="ask-title" hidden>
	<div class="ask-inner">
		<h2 id="ask-title" tabindex="-1"></h2>
		<div class="ask-picks">
			<button type="button" class="ask-pick" id="ask-car"
				><svg viewBox="0 0 24 24" aria-hidden="true"
					><path
						d="M5 16h14M3.5 16v-3.2l2.2-4.3A2 2 0 0 1 7.5 7.4h9a2 2 0 0 1 1.8 1.1l2.2 4.3V16M3.5 12.8h17"
					/><circle cx="7.5" cy="16.5" r="1.8" /><circle cx="16.5" cy="16.5" r="1.8" /></svg
				><b></b><small></small></button
			>
			<button type="button" class="ask-pick" id="ask-train"
				><svg viewBox="0 0 24 24" aria-hidden="true"
					><rect x="5" y="3.5" width="14" height="13" rx="3" /><path
						d="M5 10.5h14M9 20l-1.5 1.5M15 20l1.5 1.5M8.5 13.5h.01M15.5 13.5h.01"
					/></svg
				><b></b><small></small></button
			>
		</div>
		<button type="button" class="r-link" id="ask-no"></button>
	</div>
</div>

<div class="ride-hud" id="ride-hud" hidden>
	<p class="rh-title" id="rh-title"></p>
	<p class="rh-sub" id="rh-sub"></p>
	<div class="rh-btns">
		<button type="button" class="rh-btn" id="rh-view">Change view</button>
		<button type="button" class="rh-btn" id="rh-exit"></button>
	</div>
</div>
<div class="ride-stop" id="ride-stop" hidden>
	<p class="rs-k" id="rs-k"></p>
	<h2 class="rs-name" id="rs-name" tabindex="-1"></h2>
	<div class="rs-btns">
		<button type="button" class="enter" id="rs-go"></button>
		<button type="button" class="r-link" id="rs-off"></button>
	</div>
</div>
<div class="pedals" id="pedals" hidden aria-hidden="true">
	<div class="pd-steer">
		<button type="button" data-k="left"
			><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button
		><button type="button" data-k="right"
			><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button
		>
	</div>
	<div class="pd-go">
		<button type="button" data-k="back"
			><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg></button
		><button type="button" data-k="gas"
			><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg></button
		>
	</div>
</div>

<aside id="card" aria-labelledby="c-title" inert>
	<p class="k" id="c-kind"></p>
	<h2 id="c-title" tabindex="-1"></h2>
	<p id="c-desc" style="margin:0 0 12px"></p>
	<p class="note" style="margin:0 0 14px" id="c-note"></p>
	<button type="button" class="btn" id="c-back">Back to the room</button>
</aside>
<article class="page" id="page" role="dialog" aria-modal="true" aria-labelledby="pg-title" hidden>
	<div class="pg-bar">
		<span class="pg-dot" id="pg-dot"></span><span class="pg-name" id="pg-name"></span><button
			type="button"
			class="pg-close"
			id="pg-close">Back to the workshop</button
		>
	</div>
	<div class="pg-body">
		<p class="pg-kind" id="pg-kind"></p>
		<h1 id="pg-title" tabindex="-1"></h1>
		<p class="pg-sum" id="pg-sum"></p>
		<p class="pg-note">The full case study is on its way.</p>
	</div>
</article>
<div id="tip" aria-hidden="true"></div>
<div id="veil" aria-hidden="true"></div>
<p class="sr" aria-live="polite" id="live"></p>
{#if DevPanel}<DevPanel />{/if}
