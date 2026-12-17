<script>
	import { page } from '$app/state';
	import Lost from '$lib/components/Lost.svelte';
	import { S } from '$lib/city/core/copy.js';
</script>

<svelte:head>
	<title>{S.lost.title} · {S.identity.name}</title>
</svelte:head>

<Lost status={page.status} />
