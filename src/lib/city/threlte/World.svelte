<script>
	import { onMount, tick } from 'svelte';
	import { T } from '@threlte/core';
	import { scene } from '../core/renderer.js';
	import { H } from './handles.js';
	import { roomScene } from '../camera/cameras.js';
	import { boot } from './boot.js';
	import { world } from '../run/state.svelte.js';

	// Mounts what the city built (its parts list, already merged) into the city's scene, and the
	// room being visited into the room's scene. The city draws these scenes itself
	// (threlte/CityFrames.svelte), so they are not attached to Threlte's own scene, and the city
	// disposes of what it made, so Threlte doesn't. Once the city is in its scene, the loading
	// cover prepares it for drawing (threlte/boot.js).
	onMount(() => {
		tick().then(boot);
	});
</script>

<T is={scene} attach={false} dispose={false}>
	{#each H.parts.list as part (part.id)}
		<T is={part} dispose={false} />
	{/each}
</T>
<T is={roomScene} attach={false} dispose={false}>
	{#key world.roomGroup}
		{#if world.roomGroup}<T is={world.roomGroup} dispose={false} />{/if}
	{/key}
</T>
