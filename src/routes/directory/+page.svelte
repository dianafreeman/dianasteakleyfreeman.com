<script>
	import Directory from '$lib/components/Directory.svelte';

	let { data } = $props();
</script>

<Directory sections={data.sections} />
