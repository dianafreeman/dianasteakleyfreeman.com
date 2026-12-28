<script>
	import Entry from '$lib/components/Entry.svelte';
	import Listing from '$lib/components/Listing.svelte';
	import Prose from '$lib/components/reading/Prose.svelte';
	import { S, say } from '$lib/city/core/copy.js';

	let { data } = $props();
	const Body = $derived(data.body);
</script>

{#if data.view === 'entry'}
	<Entry entry={data.entry} body={data.body} />
{:else if data.view === 'kind'}
	<Listing title={data.kind.name} intro={data.kind.summary} entries={data.entries} />
{:else}
	<Listing
		title={data.intro?.title ?? data.thePlace.name}
		intro={data.intro?.summary ?? data.thePlace.desc}
		entries={data.entries}
		kicker={say(S.listing.inPlace, { place: data.thePlace.where.toLowerCase() })}
		byKind
	>
		{#if Body}<Prose><Body /></Prose>{/if}
	</Listing>
{/if}
