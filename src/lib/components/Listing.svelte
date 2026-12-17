<script>
	// A list of entries with a description: a kind's index page (/essays) or a place's page
	// (/library), where the list is grouped by kind.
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
	{#if kicker}<p class="pg-kind">{kicker}</p>{/if}
	<h1 id="pg-title" tabindex="-1">{title}</h1>
	{#if intro}<p class="pg-sum">{intro}</p>{/if}
	{#each groups as g (g.label)}
		{#if g.label}<h2>{g.label}</h2>{/if}
		<ul>
			{#each g.entries as e (e.url)}
				<li>
					<a href={e.url}
						><b>{e.title}</b>{#if !g.label}
							<span class="k">{e.label}</span>{/if}</a
					>
					<p>{e.summary}</p>
				</li>
			{/each}
		</ul>
	{/each}
</article>
