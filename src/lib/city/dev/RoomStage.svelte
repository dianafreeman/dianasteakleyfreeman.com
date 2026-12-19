<script>
	import { onMount } from 'svelte';
	import { OrbitControls, PerspectiveCamera, Scene, WebGLRenderer } from '$lib/city/core/three.js';
	import { createRoomKit } from '$lib/city/build/room-kit/roomKit.js';
	import {
		configureRenderer,
		createRoomComposer,
		createRoomLights
	} from '$lib/city/build/room-kit/roomLook.js';
	import { VIEWS, applyView } from '$lib/city/build/room-kit/roomCameras.js';

	// One room from the room kit (build/room-kit) on its own, under the kit's own lights, tone
	// mapping and post-processing (roomLook.js), so it looks as its reference images do: the stage
	// for Storybook. room is the kit's id for the room and entries is its content, in menu order
	// (each needs id, type and title). It opens in the kit's desktop view, centered, since there
	// is no rail to make space for. Drag to turn the camera, right-drag (or two fingers) to pan,
	// scroll (or pinch) to zoom. It draws only when something changes.
	let { room, entries = [] } = $props();

	let host = $state(),
		show = () => {};

	onMount(() => {
		const renderer = configureRenderer(new WebGLRenderer({ antialias: false }));
		renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
		host.appendChild(renderer.domElement);

		const scene = new Scene(),
			camera = new PerspectiveCamera(26, 1, 0.5, 80);
		createRoomLights({ scene, renderer });
		const controls = new OrbitControls(camera, renderer.domElement);
		controls.enableDamping = true;

		let composer = null,
			queued = false;
		const frame = () => {
			queued = false;
			if (controls.update()) draw();
			composer?.render();
		};
		const draw = () => {
			if (!queued) requestAnimationFrame(frame);
			queued = true;
		};
		controls.addEventListener('change', draw);

		const view = { ...VIEWS.desktop, shift: 0 };
		const home = () => {
			applyView(camera, view, host.clientWidth, host.clientHeight);
			controls.target.set(...view.t);
		};

		const kit = createRoomKit();
		let current = null,
			showing = 0,
			gone = false;
		show = async (id, content) => {
			const turn = ++showing;
			const { room: build } = await kit;
			if (turn !== showing || gone) return; // another room was asked for meanwhile
			if (current) {
				scene.remove(current.group);
				current.dispose();
			}
			current = build(id, content);
			scene.add(current.group);
			draw();
		};

		const fit = () => {
			const { clientWidth: w, clientHeight: h } = host,
				r = renderer.getPixelRatio();
			renderer.setSize(w, h);
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
			composer?.dispose();
			composer = createRoomComposer({ renderer, scene, camera, width: w * r, height: h * r });
			draw();
		};
		const resized = new ResizeObserver(fit);
		resized.observe(host);
		fit();
		home();
		show(room, entries);

		return () => {
			gone = true;
			resized.disconnect();
			controls.dispose();
			current?.dispose();
			composer?.dispose();
			renderer.dispose();
			renderer.domElement.remove();
		};
	});

	// Storybook's controls change the entries; rebuild the room when they do.
	$effect(() => {
		show(room, [...entries]);
	});
</script>

<div class="stage" bind:this={host}></div>

<style>
	.stage {
		width: 100%;
		height: 100vh;
		min-height: 320px;
	}
</style>
