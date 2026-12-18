<script>
	// A list of entries, each a link with its kind and its summary: a kind's index page, a
	// place's page and the directory are made of these. `kinds` shows each entry's kind beside
	// its title (off when the list is one kind already).
	let { entries = [], kinds = true } = $props();
</script>

<ul class="list">
	{#each entries as e (e.url)}
		<li>
			<a href={e.url}>{e.title}</a>
			{#if kinds}<span class="k">{e.label}</span>{/if}
			{#if e.summary}<p>{e.summary}</p>{/if}
		</li>
	{/each}
</ul>

<style>
	.list {
		list-style: none;
		margin: 0 0 2em;
		padding: 0;
		max-width: 34em;
	}
	li {
		padding: 18px 0;
		border-top: 1px solid var(--paper-rule);
	}
	a {
		font: 600 22px/1.25 var(--font-title);
		color: var(--paper-ink);
		text-decoration: none;
	}
	a:hover {
		color: var(--paper-accent);
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.k {
		margin-left: 10px;
		font: 500 var(--fs-sm) / 1 var(--font);
		letter-spacing: 0.04em;
		color: var(--paper-soft);
	}
	p {
		margin: 6px 0 0;
		font: 400 var(--fs-lg) / 1.5 var(--font-serif);
		color: var(--paper-soft);
	}
</style>
