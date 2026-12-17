<script>
	import Entry from '$lib/components/Entry.svelte';

	let { data } = $props();
</script>

<Entry entry={data.entry} body={data.body} />
