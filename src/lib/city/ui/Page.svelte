<script>
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import Surface from '$lib/components/reading/Surface.svelte';
	import { where } from '$lib/components/reading/where.js';
	import { act, ui } from '../run/state.svelte.js';
	import { S } from '../core/copy.js';

	// The page's document: what the route renders (src/routes/+layout.svelte puts it here), read
	// on the sheet of paper of src/lib/components/reading/Surface.svelte. Before the city's script
	// runs, and when there is no 3D (ui.flat), it is a plain document beside the rail (<main>), so
	// every address is readable as it is served. With the city running it hides, and an entry
	// opens as a modal dialog that grows out of its object: paper, starting on the object's
	// outline on screen and expanding to fill the window (.full); then the paper settles into
	// the centered sheet and the window around it turns into a veil, so the room shows blurred
	// and dimmed behind the page. Once it fills the window the city stops drawing (ui.covered):
	// what it last drew stays behind the veil. run/room.js sets ui.page; the browser keeps the
	// focus in the dialog and the city inert, and the page's title takes the focus as it opens.
	// Escape closes it by address, like the bar's button; so does a close the browser made on
	// its own (see ui/Intro.svelte). The bar's breadcrumb and the way back come from the route
	// (reading/where.js). `show` keeps the document up over the city (the directory, Lost &
	// Found). Without 3D the "no 3D" line shows on the first page only.
	let { children, show = false } = $props();
	let flatShown = false;
	$effect(() => {
		if (ui.flat && !ui.flatSeen) flatShown = true;
	});
	afterNavigate(({ from }) => {
		if (from && flatShown) ui.flatSeen = true;
		scroller?.scrollTo(0, 0);
	});
	const p = $derived(ui.page);
	const doc = $derived(!ui.booted || ui.flat || show);
	const here = $derived(where(page.data, { inCity: !doc }));
	const close = $derived(
		here.close && !here.close.href
			? { ...here.close, onclick: () => act.closeItem?.() }
			: here.close
	);
	let el = $state(),
		scroller = $state();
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
	<div class="scroll" bind:this={scroller}>
		<Surface accent={here.room?.accent} crumb={here.crumb} {close}>
			{#if ui.flat && !ui.flatSeen}<p class="flat" role="status">{S.states.noWebgl}</p>{/if}
			<div class="content">
				{@render children?.()}
			</div>
		</Surface>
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
		background: var(--paper);
		color: var(--paper-ink);
		overflow: hidden;
		border-radius: 4px;
		transition:
			left var(--t-page) var(--ease-page),
			top var(--t-page) var(--ease-page),
			width var(--t-page) var(--ease-page),
			height var(--t-page) var(--ease-page),
			border-radius var(--t-page),
			background-color 0.6s ease 0.7s,
			backdrop-filter 0.6s ease 0.7s;
	}
	.page::backdrop {
		background: none;
	}
	/* Filling the window, the page is the veil over the room and the sheet shows centered in it. */
	.page.full {
		left: 0 !important;
		top: 0 !important;
		width: 100vw !important;
		height: 100vh !important;
		border-radius: 0;
		background: var(--paper-veil);
		-webkit-backdrop-filter: blur(14px) saturate(0.8);
		backdrop-filter: blur(14px) saturate(0.8);
	}
	.page.closing {
		background: var(--paper);
		-webkit-backdrop-filter: none;
		backdrop-filter: none;
		transition-delay: 0s;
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
	.scroll {
		position: absolute;
		inset: 0;
		overflow: auto;
		overscroll-behavior: contain;
	}
	.content {
		opacity: 0;
		transform: translateY(12px);
		transition:
			opacity 0.5s ease 0.5s,
			transform 0.5s ease 0.5s;
	}
	.page.full .content,
	.page.doc .content {
		opacity: 1;
		transform: none;
	}
	.page.doc .content {
		transition: none;
	}
	.page.closing .content {
		transition-delay: 0s;
		opacity: 0;
	}
	.flat {
		margin: 0 0 28px;
		padding: 12px 16px;
		border-radius: 8px;
		background: var(--paper-box);
		color: var(--paper-soft);
		font-size: var(--fs);
	}
	@media (max-width: 760px) {
		.page.doc {
			left: 0 !important;
			bottom: var(--sheet, 45vh);
		}
	}
	:global(html.reduce) .page,
	:global(html.reduce) .content {
		transition: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.page,
		.content {
			transition: none;
		}
	}
</style>
