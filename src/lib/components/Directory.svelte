<script>
	import { S } from '$lib/city/core/copy.js';
	import EntryList from './reading/EntryList.svelte';
	import Head from './reading/Head.svelte';

	// The directory: every open place and everything in it, as plain text, on the reading
	// surface. sections: [{ place, entries }] from the route (src/routes/directory/+page.js).
	let { sections = [] } = $props();
</script>

<article class="directory">
	<Head title={S.directory.title} dek={S.directory.intro} />
	{#each sections as { place, entries } (place.id)}
		<section>
			<h2><a href="/{place.id}">{place.name}</a></h2>
			<p class="desc">{place.desc}</p>
			<EntryList {entries} />
		</section>
	{/each}
</article>

<style>
	h2 {
		margin: 2em 0 4px;
		font: 600 26px/1.2 var(--font-title);
		letter-spacing: -0.01em;
	}
	h2 a {
		color: var(--paper-ink);
		text-decoration: none;
	}
	h2 a:hover {
		color: var(--paper-accent);
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.desc {
		margin: 0 0 14px;
		font: 400 var(--fs-lg) / 1.5 var(--font-serif);
		color: var(--paper-soft);
	}
</style>
