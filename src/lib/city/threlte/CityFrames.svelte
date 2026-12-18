<script>
	import { useTask, useThrelte } from '@threlte/core';
	import { post, renderer, scene } from '../core/renderer.js';
	import { createCity } from '../index.js';
	import { createBuildingKit } from '../build/buildings.js';
	import { createSceneryKit } from '../build/scenery.js';
	import { CONTENT } from '../content/places.js';
	import { markReady, setHandles } from './handles.js';
	import { ui } from '../run/state.svelte.js';

	// Inside the canvas, so the renderer exists: make the kits (build/buildings.js,
	// build/scenery.js, once their sign font has loaded), build the city (src/lib/city/index.js), hand its handles to the
	// runtime (threlte/handles.js), load the runtime (run/), mount the city with Threlte
	// (threlte/CityScene.svelte), then run it each frame. Moving things is a task in Threlte's
	// main stage; drawing what that frame returned is a task in its render stage.
	const { renderStage } = useThrelte();
	let frame = null,
		draw = null;
	let Scene = $state(null);
	(async () => {
		// The signs say what the content does: each place's name, and the theatre's line on
		// its marquee.
		const word = (id, field = 'name') =>
			CONTENT.find((c) => c.id === id)
				[field].replace(/\.$/, '')
				.replace(' and ', ' & ')
				.toUpperCase();
		const [kit, scenery] = await Promise.all([
			createBuildingKit({
				labels: {
					theatre: { marquee: word('hall', 'desc'), blade: word('hall') },
					workshop: word('workshop'),
					cityHall: word('services'),
					communityCenter: word('community')
				}
			}),
			createSceneryKit()
		]);
		setHandles(
			createCity({
				renderer,
				background: scene.background,
				content: { places: CONTENT },
				kit,
				scenery
			})
		);
		const [run] = await Promise.all([
			import('../run/frame.js'),
			import('../run/actions.js'),
			import('../run/post.js'),
			import('../ui/mobile.js')
		]);
		Scene = (await import('./CityScene.svelte')).default;
		frame = run.frame;
		markReady();
		// Development only: ?perf exposes window.__city for the checks (see dev/probe.js). The dev
		// panel (?dev) is mounted by the page, once the city is ready (see dev/DevPanel.svelte).
		if (new URLSearchParams(location.search).has('perf')) import('../dev/probe.js');
	})().catch((e) => {
		ui.boot = 'failed';
		throw e;
	});
	useTask(
		() => {
			draw = frame ? frame(performance.now()) : null;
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
