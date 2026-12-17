<script>
	import { S } from '$lib/city/core/copy.js';

	let { data } = $props();
</script>

<article class="listing">
	<h1 id="pg-title" tabindex="-1">{S.directory.title}</h1>
	<p class="pg-sum">{S.directory.intro}</p>
	{#each data.sections as { place, entries } (place.id)}
		<section>
			<h2><a href="/{place.id}">{place.name}</a></h2>
			<p class="pg-kind">{place.desc}</p>
			<ul>
				{#each entries as e (e.url)}
					<li>
						<a href={e.url}><b>{e.title}</b> <span class="k">{e.label}</span></a>
						<p>{e.summary}</p>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</article>
