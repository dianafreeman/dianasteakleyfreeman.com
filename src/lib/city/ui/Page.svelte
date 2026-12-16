<script>
	import { act, ui } from '../app/state.svelte.js';

	// A screen (or, on a phone, any item) opens as a page that grows out of the object: it starts
	// on the object's outline on screen and expands to fill the window (.full). Once it fills it,
	// nothing behind shows, so the city stops drawing (ui.covered).
	const p = $derived(ui.page);
</script>

<div
	class="page"
	class:full={p?.full}
	class:closing={p?.closing}
	id="page"
	role="dialog"
	aria-modal="true"
	aria-labelledby="pg-title"
	hidden={!p}
	style:left={p ? p.rect.left + 'px' : null}
	style:top={p ? p.rect.top + 'px' : null}
	style:width={p ? p.rect.width + 'px' : null}
	style:height={p ? p.rect.height + 'px' : null}
	ontransitionend={(e) => {
		if (e.target === e.currentTarget && e.propertyName === 'width' && ui.page)
			ui.covered = ui.page.full && !ui.page.closing;
	}}
>
	<div class="pg-bar">
		<span class="pg-dot" id="pg-dot" style:background={p?.color}></span><span
			class="pg-name"
			id="pg-name">{p?.name ?? ''}</span
		><button type="button" class="pg-close" id="pg-close" onclick={() => act.unfocusItem?.()}
			>{p?.close ?? ''}</button
		>
	</div>
	<div class="pg-body">
		<p class="pg-kind" id="pg-kind">{p?.kind ?? ''}</p>
		<h1 id="pg-title" tabindex="-1">{p?.title ?? ''}</h1>
		<p class="pg-sum" id="pg-sum">{p?.sum ?? ''}</p>
		<p class="pg-note">{p?.note ?? ''}</p>
	</div>
</div>
