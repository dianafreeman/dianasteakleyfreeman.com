<script>
	// An entry as a page: its head from frontmatter, the link to the work if it lives elsewhere,
	// and its body, the component mdsvex compiled from its markdown (src/lib/content).
	let { entry, body } = $props();
	const Body = $derived(body);
	const year = $derived(entry.date?.slice(0, 4));
</script>

<article class="entry">
	<p class="pg-kind">
		{entry.label}{#if year}
			· <time datetime={entry.date}>{year}</time>{/if}
	</p>
	<h1 id="pg-title" tabindex="-1">{entry.title}</h1>
	<p class="pg-sum">{entry.summary}</p>
	{#if entry.link}
		<p class="pg-link">
			<a href={entry.link} rel="external">{entry.verb} <span aria-hidden="true">→</span></a>
		</p>
	{/if}
	<div class="pg-text">
		<Body />
	</div>
</article>
