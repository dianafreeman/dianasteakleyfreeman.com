<script>
	// The top of a page, in order: the kicker (the group: Essays, Research, Talks), the title,
	// the dek (one or two sentences on what this is), and the meta line (the byline, then
	// whatever else is known: the kind, the venue, the year, the reading time). The title takes
	// the focus when the page opens (ui/Page.svelte looks for the h1), and labels the dialog.
	let { kicker = null, title, dek = null, byline = null, meta = [], id = 'pg-title' } = $props();
	const items = $derived(meta.filter(Boolean));
</script>

<header class="head">
	{#if kicker}<p class="kicker">{kicker}</p>{/if}
	<h1 {id} tabindex="-1">{title}</h1>
	{#if dek}<p class="dek">{dek}</p>{/if}
	{#if byline || items.length}
		<p class="meta">
			{#if byline}<span class="byline">{byline}</span>{/if}
			{#each items as m, i (i)}<span>{m}</span>{/each}
		</p>
	{/if}
</header>

<style>
	.head {
		max-width: 34em;
		margin: 0 0 40px;
		font-size: 20px;
	}
	.kicker {
		margin: 0 0 14px;
		font: 600 12px/1 var(--font);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--paper-accent);
	}
	h1 {
		margin: 0;
		font: 600 clamp(32px, 5vw, 50px) / 1.08 var(--font-title);
		letter-spacing: -0.015em;
		text-wrap: balance;
		outline: none;
	}
	.dek {
		margin: 18px 0 0;
		font: 400 21px/1.45 var(--font-serif);
		color: var(--paper-soft);
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 16px;
		margin: 22px 0 0;
		padding-top: 18px;
		border-top: 1px solid var(--paper-rule);
		font: 500 var(--fs-md) / 1.3 var(--font);
		color: var(--paper-soft);
	}
	.byline {
		color: var(--paper-ink);
		font-weight: 600;
	}
</style>
