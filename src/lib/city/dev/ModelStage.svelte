<script>
	import { onMount } from 'svelte';
	import { THREE } from '$lib/city/core/three.js';
	import { skyTexture, cityLights, roomLights, cityEnv } from '$lib/city/core/scene.js';
	import { sceneryMats, tintScenery, windowsInto } from '$lib/city/core/materials.js';
	import { windowMats, windowMeshes } from '$lib/city/core/windowmesh.js';

	// One city model on its own, under the city's sky and lights: the stage for Storybook.
	// build is a builder that takes an options object and returns a group (see city/vehicles.js).
	// A model built on the board's surface says how high that is in userData.base, and the stage
	// stands it on its floor. lights is 'city' or 'room'; ground is the floor's color, or null for
	// no floor (a room brings its own). It draws only when something changes.
	let { build, options = {}, ground = '#4a4f63', lights = 'city' } = $props();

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
		const panes = windowMats(cityEnv(renderer, scene.background));
		// Outdoors the sun keeps the city's direction, with its shadow fitted to the model.
		const sun = lights === 'room' ? null : cityLights(scene).sun;
		if (lights === 'room') roomLights(scene);
		const sunDir = new THREE.Vector3(-18, 26, 14).normalize();
		const fitShadow = (s) => {
			const half = Math.max(s.radius * 1.2, 0.4),
				far = 30 + s.radius;
			sun.target.position.copy(s.center);
			sun.position.copy(s.center).addScaledVector(sunDir, far);
			Object.assign(sun.shadow.camera, {
				left: -half,
				right: half,
				top: half,
				bottom: -half,
				near: far - s.radius * 1.5,
				far: far + s.radius * 1.5
			});
			sun.shadow.camera.updateProjectionMatrix();
			// Offsets of about two shadow-map texels: the city's own are sized for its whole board.
			sun.shadow.bias = -0.0001;
			sun.shadow.normalBias = half / 512;
		};

		const floor = new THREE.Mesh(
			new THREE.CircleGeometry(1, 48),
			new THREE.MeshStandardMaterial({ roughness: 0.9 })
		);
		floor.rotation.x = -Math.PI / 2;
		floor.receiveShadow = true;
		scene.add(floor);

		const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 200);
		const controls = new THREE.OrbitControls(camera, renderer.domElement);
		controls.enableDamping = true;

		draw = () => {
			if (controls.update()) requestAnimationFrame(draw);
			renderer.render(scene, camera);
		};
		controls.addEventListener('change', () => requestAnimationFrame(draw));

		let model = null;
		const box = new THREE.Box3(),
			sphere = new THREE.Sphere(),
			view = new THREE.Vector3(0.75, 0.45, 1).normalize(),
			right = new THREE.Vector3().crossVectors(THREE.Object3D.DEFAULT_UP, view).normalize(),
			up = new THREE.Vector3().crossVectors(view, right),
			center = new THREE.Vector3(),
			q = new THREE.Vector3();
		// Seen from the front-right and a little above, as close as keeps all eight corners of the
		// model's box in view, whichever way the frame is narrower.
		const frame = () => {
			const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2),
				th = tv * camera.aspect;
			box.getCenter(center);
			let d = 0;
			for (let i = 0; i < 8; i++) {
				q.set(
					i & 1 ? box.max.x : box.min.x,
					i & 2 ? box.max.y : box.min.y,
					i & 4 ? box.max.z : box.min.z
				);
				q.sub(center);
				const z = q.dot(view);
				d = Math.max(d, z + Math.abs(q.dot(right)) / th, z + Math.abs(q.dot(up)) / tv);
			}
			controls.target.copy(center);
			camera.position.copy(center).addScaledVector(view, d * 1.08);
		};
		// The city pulls its background blocks toward the evening blue once they're built; the
		// stage does the same to copies, so the shared materials stay as they are.
		const tinted = new Map();
		const tint = (m) => {
			if (!tinted.has(m)) {
				const t = m.clone();
				tintScenery(t);
				tinted.set(m, t);
			}
			return tinted.get(m);
		};
		show = (b, o, gr) => {
			if (model) scene.remove(model);
			const panesOf = { lit: [], dark: [] };
			model = windowsInto(panesOf, () => b(o));
			if (panesOf.lit.length + panesOf.dark.length)
				model.add(...windowMeshes(panesOf.lit, panesOf.dark, panes));
			model.traverse((m) => {
				if (m.isMesh && sceneryMats.has(m.material)) m.material = tint(m.material);
			});
			model.position.y = -(model.userData.base ?? 0);
			scene.add(model);
			box.setFromObject(model).getBoundingSphere(sphere);
			if (sun) fitShadow(sphere);
			floor.visible = gr != null;
			if (floor.visible) floor.material.color.set(gr);
			floor.scale.setScalar(Math.max(3, sphere.radius * 1.6));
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
