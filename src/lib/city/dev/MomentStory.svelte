<script>
	import { untrack } from 'svelte';
	import CityPage from '../threlte/CityPage.svelte';
	import { moment } from '../run/state.svelte.js';

	// A moment (dev/moments.js) on the real page (threlte/CityPage.svelte), for Storybook. The city builds once per page, so a
	// frame that already opened on another moment reloads to start clean; Storybook keeps the
	// chosen story in the frame's address. live keeps the city moving.
	let { id, live = false } = $props();

	const want = untrack(() => id); // the story's moment; a new one comes with a reload
	if (moment.booted && moment.booted !== want) location.reload();
	moment.id = want;
	$effect(() => {
		moment.live = live;
	});
</script>

<CityPage />
