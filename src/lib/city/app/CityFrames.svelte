<script>
	import { useTask, useThrelte } from '@threlte/core';
	import { post, renderer, scene } from '../core/renderer.js';
	import { load } from './load.js';

	// Inside the canvas, so the renderer exists: build the city (it builds as its modules are
	// imported, into core/parts.js), mount it with Threlte (app/CityScene.svelte), then run it each
	// frame. Moving things is a task in Threlte's main stage; drawing what that frame returned is
	// a task in its render stage.
	const { renderStage } = useThrelte();
	let city = null,
		draw = null;
	let Scene = $state(null);
	load()
		.then(async (m) => {
			Scene = (await import('./CityScene.svelte')).default;
			city = m;
		})
		.catch((e) => {
			document.getElementById('boot')?.classList.add('failed');
			throw e;
		});
	useTask(
		() => {
			draw = city ? city.frame(performance.now()) : null;
		},
		{ autoInvalidate: false }
	);
	useTask(
		() => {
			if (!draw) return;
			if (post.city && draw[0] === scene) post.city(...draw);
			else renderer.render(...draw);
		},
		{ stage: renderStage, autoInvalidate: false }
	);
</script>

{#if Scene}<Scene />{/if}
