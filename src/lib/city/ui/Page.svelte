<script>
	import { afterNavigate } from '$app/navigation';
	import { act, ui } from '../run/state.svelte.js';
	import { S } from '../core/copy.js';

	// The page's document: what the route renders (src/routes/+layout.svelte puts it here). Before
	// the city's script runs, and when there is no 3D (ui.flat), it is a plain document beside the
	// rail (<main>), so every address is readable as it is served. With the city running it hides,
	// and an entry opens as a modal dialog that grows out of its object: it starts on the object's
	// outline on screen and expands to fill the window (.full). Once it fills it, nothing behind
	// shows, so the city stops drawing (ui.covered). run/room.js sets ui.page; the browser keeps the
	// focus in the dialog and the city inert, and the page's title takes the focus as it opens.
	// Escape closes it by address, like the button; so does a close the browser made on its own
	// (see ui/Intro.svelte). `show` keeps the document up over the city (the directory, Lost &
	// Found). Without 3D the "no 3D" line shows on the first page only.
	let { children, show = false } = $props();
	let flatShown = false;
	$effect(() => {
		if (ui.flat && !ui.flatSeen) flatShown = true;
	});
	afterNavigate(({ from }) => {
		if (from && flatShown) ui.flatSeen = true;
	});
	const p = $derived(ui.page);
	const doc = $derived(!ui.booted || ui.flat || show);
	let el = $state();
	$effect(() => {
		if (doc || !el) return;
		if (p && !el.open) {
			el.showModal();
			el.querySelector('h1')?.focus({ preventScroll: true });
		} else if (!p && el.open) el.close();
	});
</script>

<svelte:element
	this={doc ? 'main' : 'dialog'}
	class="page"
	class:doc
	class:full={p?.full}
	class:closing={p?.closing}
	id="page"
	bind:this={el}
	aria-labelledby={doc ? undefined : 'pg-title'}
	style:--sheet={ui.rail.h ? ui.rail.h + 'px' : null}
	style:left={p ? p.rect.left + 'px' : null}
	style:top={p ? p.rect.top + 'px' : null}
	style:width={p ? p.rect.width + 'px' : null}
	style:height={p ? p.rect.height + 'px' : null}
	oncancel={(e) => {
		e.preventDefault();
		act.closeItem?.();
	}}
	onclose={() => p && !p.closing && act.closeItem?.()}
	ontransitionend={(e) => {
		if (e.target === e.currentTarget && e.propertyName === 'width' && ui.page)
			ui.covered = ui.page.full && !ui.page.closing;
	}}
>
	{#if p}
		<div class="bar">
			<span class="dot" style:background={p.color}></span><span class="name">{p.name}</span><button
				type="button"
				class="close"
				id="pg-close"
				onclick={() => act.closeItem?.()}>{p.close}</button
			>
		</div>
	{/if}
	<div class="body">
		{#if ui.flat && !ui.flatSeen}<p class="flat" role="status">{S.states.noWebgl}</p>{/if}
		{@render children?.()}
	</div>
</svelte:element>

<style>
	.page {
		position: fixed;
		z-index: var(--z-page);
		inset: auto;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background: var(--page);
		color: var(--page-ink);
		overflow: auto;
		border-radius: 6px;
		transition:
			left var(--t-page) var(--ease-page),
			top var(--t-page) var(--ease-page),
			width var(--t-page) var(--ease-page),
			height var(--t-page) var(--ease-page),
			border-radius var(--t-page);
	}
	.page::backdrop {
		background: none;
	}
	.page.full {
		left: 0 !important;
		top: 0 !important;
		width: 100vw !important;
		height: 100vh !important;
		border-radius: 0;
	}
	/* A plain document beside the rail; on a phone, above the card sheet (its height is --sheet). */
	.page.doc {
		left: var(--rail-w) !important;
		top: 0 !important;
		right: 0;
		bottom: 0;
		width: auto !important;
		height: auto !important;
		border-radius: 0;
		transition: none;
	}
	.bar {
		position: sticky;
		top: 0;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 18px;
		background: var(--page-bar);
		font-size: var(--fs);
		font-weight: 600;
	}
	.dot {
		width: 12px;
		height: 12px;
		border-radius: 3px;
		flex: none;
	}
	.name {
		flex: 1;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.close {
		border: 1px solid rgba(232, 236, 247, 0.35);
		background: none;
		color: var(--page-ink);
		font: 600 var(--fs-md) / 1 var(--font);
		padding: 0 14px;
		min-height: 40px;
		border-radius: 9px;
		cursor: pointer;
	}
	.close:hover {
		background: rgba(232, 236, 247, 0.1);
	}
	.body {
		max-width: 720px;
		margin: 0 auto;
		padding: clamp(32px, 8vh, 80px) 24px 60px;
		opacity: 0;
		transform: translateY(10px);
		transition:
			opacity 0.5s ease 0.45s,
			transform 0.5s ease 0.45s;
	}
	.page.full .body,
	.page.doc .body {
		opacity: 1;
		transform: none;
	}
	.page.doc .body {
		transition: none;
	}
	.page.closing .body {
		transition-delay: 0s;
		opacity: 0;
	}
	.flat {
		margin: 0 0 28px;
		padding: 12px 16px;
		border-radius: 8px;
		background: rgba(232, 236, 247, 0.08);
		color: var(--page-soft);
		font-size: var(--fs);
	}
	/* The document's typography. What the routes render (src/lib/components/Entry.svelte,
	   Listing.svelte, Lost.svelte, the directory) and the bodies mdsvex compiles from markdown
	   are plain markup with these classes; the page gives them their look. */
	.body :global {
		h1 {
			margin: 0 0 20px;
			font-size: clamp(34px, 5vw, 54px);
			line-height: 1.05;
			letter-spacing: -0.02em;
			outline: none;
		}
		a {
			color: var(--warm);
			text-decoration-color: rgba(255, 217, 160, 0.4);
			text-underline-offset: 3px;
		}
		a:hover {
			text-decoration-color: currentColor;
		}
		.pg-kind {
			margin: 0 0 10px;
			font-size: var(--fs-md);
			color: var(--page-dim);
			font-weight: 600;
		}
		.pg-kind time {
			color: inherit;
		}
		.pg-sum {
			margin: 0 0 24px;
			font-size: var(--fs-xl);
			line-height: 1.6;
			color: var(--page-soft);
		}
		.pg-link {
			margin: 0 0 28px;
			font-size: var(--fs-lg);
			font-weight: 600;
		}
		.pg-text {
			font-size: var(--fs-lg);
			line-height: 1.7;
			color: var(--page-soft);
		}
		.pg-text h2,
		.listing h2 {
			margin: 40px 0 12px;
			font-size: 24px;
			line-height: 1.2;
			letter-spacing: -0.01em;
			color: var(--page-ink);
		}
		.pg-text h3 {
			margin: 28px 0 8px;
			font-size: var(--fs-xl);
		}
		.pg-text p,
		.pg-text ul,
		.pg-text ol {
			margin: 0 0 1.1em;
		}
		.pg-text img,
		.pg-text iframe,
		.pg-text video {
			max-width: 100%;
			height: auto;
			border-radius: 6px;
		}
		.pg-text iframe {
			display: block;
			margin: 1.4em 0;
		}
		.pg-text blockquote {
			margin: 1.4em 0;
			padding: 0 0 0 18px;
			border-left: 3px solid rgba(255, 217, 160, 0.5);
			color: var(--page-ink);
		}
		.pg-text hr {
			border: 0;
			border-top: 1px solid var(--page-line);
			margin: 2em 0;
		}
		.pg-text table {
			border-collapse: collapse;
			width: 100%;
			font-size: var(--fs);
		}
		.pg-text th,
		.pg-text td {
			text-align: left;
			padding: 8px 10px;
			border-bottom: 1px solid var(--page-line);
		}
		/* Pictures set side by side in an entry's body. */
		.pg-text .pg-grid {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 8px;
			margin: 0 0 1.1em;
		}
		.pg-text .pg-grid img {
			margin: 0;
		}
		.listing ul {
			list-style: none;
			margin: 0;
			padding: 0;
		}
		.listing li {
			padding: 16px 0;
			border-top: 1px solid var(--page-line);
		}
		.listing li a {
			color: var(--page-ink);
			text-decoration: none;
			font-size: var(--fs-xl);
		}
		.listing li a:hover b {
			text-decoration: underline;
			text-underline-offset: 4px;
		}
		.listing li .k {
			margin-left: 8px;
			font-size: var(--fs-md);
			color: var(--page-dim);
		}
		.listing li p {
			margin: 6px 0 0;
			color: var(--page-soft);
		}
	}
	@media (max-width: 760px) {
		.page.doc {
			left: 0 !important;
			bottom: var(--sheet, 45vh);
		}
	}
	:global(html.reduce) .page,
	:global(html.reduce) .body {
		transition: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.page,
		.body {
			transition: none;
		}
	}
</style>
