<script>
	import { onMount } from 'svelte';
	import { THREE } from '$lib/city/core/three.js';
	import { skyTexture, cityLights } from '$lib/city/core/scene.js';

	// One city model on its own, under the city's sky and lights: the stage for Storybook.
	// build is a builder that takes an options object and returns a group (see city/vehicles.js).
	// It draws only when something changes.
	let { build, options = {}, ground = '#4a4f63' } = $props();

	let host = $state(),
		draw = () => {},
		show = () => {};

	onMount(() => {
		const renderer = new THREE.WebGLRenderer({ antialias: true });
		renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
		renderer.shadowMap.enabled = true;
		renderer.shadowMap.type = THREE.PCFShadowMap;
		host.appendChild(renderer.domElement);

		const scene = new THREE.Scene();
		scene.background = skyTexture();
		const { sun } = cityLights(scene);
		// Same light direction as the city, with the shadow fitted to one model instead of the board.
		sun.position.set(-18, 26, 14);
		sun.target.position.set(0, 0, 0);
		Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 20, far: 50 });
		sun.shadow.camera.updateProjectionMatrix();
		// The city's shadow offsets are sized for its whole board; these suit a frame a twelfth as wide.
		sun.shadow.bias = -0.0001;
		sun.shadow.normalBias = 0.004;

		const floor = new THREE.Mesh(
			new THREE.CircleGeometry(3, 48),
			new THREE.MeshStandardMaterial({ color: ground, roughness: 0.9 })
		);
		floor.rotation.x = -Math.PI / 2;
		floor.receiveShadow = true;
		scene.add(floor);

		const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
		const controls = new THREE.OrbitControls(camera, renderer.domElement);
		controls.enableDamping = true;

		draw = () => {
			if (controls.update()) requestAnimationFrame(draw);
			renderer.render(scene, camera);
		};
		controls.addEventListener('change', () => requestAnimationFrame(draw));

		let model = null;
		const sphere = new THREE.Sphere(),
			view = new THREE.Vector3(0.75, 0.45, 1).normalize();
		// Fits the model in whichever way the view is narrower, so a tall phone frame doesn't crop it.
		const frame = () => {
			const v = THREE.MathUtils.degToRad(camera.fov) / 2,
				h = Math.atan(Math.tan(v) * camera.aspect);
			controls.target.copy(sphere.center);
			camera.position
				.copy(sphere.center)
				.add(view.clone().multiplyScalar((sphere.radius * 1.15) / Math.sin(Math.min(v, h))));
		};
		show = (b, o, gr) => {
			if (model) scene.remove(model);
			model = b(o);
			model.traverse((m) => {
				if (m.isMesh) m.castShadow = m.receiveShadow = true;
			});
			scene.add(model);
			floor.material.color.set(gr);
			// Seen from the front-right and a little above.
			new THREE.Box3().setFromObject(model).getBoundingSphere(sphere);
			frame();
			draw();
		};

		const fit = () => {
			const { clientWidth: w, clientHeight: h } = host;
			renderer.setSize(w, h);
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
			if (model) frame();
			draw();
		};
		const resized = new ResizeObserver(fit);
		resized.observe(host);
		fit();
		show(build, options, ground);

		return () => {
			resized.disconnect();
			controls.dispose();
			renderer.dispose();
			renderer.domElement.remove();
		};
	});

	// Storybook's controls change the options; rebuild the model when they do.
	$effect(() => {
		show(build, { ...options }, ground);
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
