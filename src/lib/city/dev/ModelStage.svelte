<script>
	import { onMount } from 'svelte';
	import {
		Box3,
		CircleGeometry,
		MathUtils,
		Mesh,
		MeshStandardMaterial,
		Object3D,
		OrbitControls,
		PCFShadowMap,
		PerspectiveCamera,
		Scene,
		Sphere,
		Vector3,
		WebGLRenderer
	} from '$lib/city/core/three.js';
	import { skyTexture, cityLights, roomLights } from '$lib/city/core/scene.js';
	import { createContext } from '$lib/city/core/context.js';
	import { drawWindows } from '$lib/city/core/windows.js';

	// One city model on its own, under the city's sky and lights: the stage for Storybook.
	// build is a builder, (ctx, options) => Group, built at the origin (see build/vehicles.js);
	// the stage gives it a build context of its own (core/context.js) and places the model with
	// ctx.place, so its windows are drawn as in the city. A model built on the board's surface
	// says how high that is in userData.base, and the stage stands it on its floor. lights is
	// 'city' or 'room'; ground is the floor's color, or null for no floor (a room brings its own).
	// It draws only when something changes.
	let { build, options = {}, ground = '#4a4f63', lights = 'city' } = $props();

	let host = $state(),
		draw = () => {},
		show = () => {};

	onMount(() => {
		const renderer = new WebGLRenderer({ antialias: true });
		renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
		renderer.shadowMap.enabled = true;
		renderer.shadowMap.type = PCFShadowMap;
		host.appendChild(renderer.domElement);

		const scene = new Scene();
		scene.background = skyTexture();
		// Outdoors the sun keeps the city's direction, with its shadow fitted to the model.
		const sun = lights === 'room' ? null : cityLights(scene).sun;
		if (lights === 'room') roomLights(scene);
		const sunDir = new Vector3(-18, 26, 14).normalize();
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

		const floor = new Mesh(new CircleGeometry(1, 48), new MeshStandardMaterial({ roughness: 0.9 }));
		floor.rotation.x = -Math.PI / 2;
		floor.receiveShadow = true;
		scene.add(floor);

		const camera = new PerspectiveCamera(30, 1, 0.01, 200);
		const controls = new OrbitControls(camera, renderer.domElement);
		controls.enableDamping = true;

		draw = () => {
			if (controls.update()) requestAnimationFrame(draw);
			renderer.render(scene, camera);
		};
		controls.addEventListener('change', () => requestAnimationFrame(draw));

		let model = null,
			ctx = null;
		const box = new Box3(),
			sphere = new Sphere(),
			view = new Vector3(0.75, 0.45, 1).normalize(),
			right = new Vector3().crossVectors(Object3D.DEFAULT_UP, view).normalize(),
			up = new Vector3().crossVectors(view, right),
			center = new Vector3(),
			q = new Vector3();
		// Seen from the front-right and a little above, as close as keeps all eight corners of the
		// model's box in view, whichever way the frame is narrower.
		const frame = () => {
			const tv = Math.tan(MathUtils.degToRad(camera.fov) / 2),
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
		show = (b, o, gr) => {
			if (model) {
				scene.remove(model);
				ctx.dispose();
			}
			// A fresh context each time: the same model built twice is the same model.
			ctx = createContext({ renderer, background: scene.background });
			model = ctx.place(b(ctx, o));
			ctx.add(model);
			drawWindows(ctx);
			// The city pulls its background blocks toward the evening blue once they're built; so
			// does the stage.
			ctx.tintScenery();
			ctx.parts.list.forEach((p) => p !== model && model.add(p));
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
