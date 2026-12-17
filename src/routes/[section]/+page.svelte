<script>
	import Entry from '$lib/components/Entry.svelte';
	import Listing from '$lib/components/Listing.svelte';
	import { S, say } from '$lib/city/core/copy.js';

	let { data } = $props();
</script>

{#if data.view === 'entry'}
	<Entry entry={data.entry} body={data.body} />
{:else if data.view === 'kind'}
	<Listing title={data.kind.name} intro={data.kind.summary} entries={data.entries} />
{:else}
	<Listing
		title={data.thePlace.name}
		intro={data.thePlace.desc}
		entries={data.entries}
		kicker={say(S.listing.inPlace, { place: data.thePlace.where.toLowerCase() })}
		byKind
	/>
{/if}
