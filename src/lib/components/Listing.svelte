<script>
	import EntryList from './reading/EntryList.svelte';
	import Head from './reading/Head.svelte';

	// A list of entries with a description, on the reading surface: a kind's index page
	// (/essays) or a place's page (/library), where the list is grouped by kind.
	let { title, intro, entries, kicker = null, byKind = false } = $props();
	const groups = $derived(
		byKind
			? [...new Set(entries.map((e) => e.label))].map((label) => ({
					label,
					entries: entries.filter((e) => e.label === label)
				}))
			: [{ label: null, entries }]
	);
</script>

<article class="listing">
	<Head {kicker} {title} dek={intro} />
	{#each groups as g (g.label)}
		{#if g.label}<h2>{g.label}</h2>{/if}
		<EntryList entries={g.entries} kinds={!g.label} />
	{/each}
</article>

<style>
	h2 {
		margin: 2em 0 0.4em;
		font: 600 12px/1 var(--font);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--paper-accent);
	}
</style>
