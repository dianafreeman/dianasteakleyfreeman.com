<script>
	import { onMount } from 'svelte';
	import {
		Box3,
		CircleGeometry,
		MathUtils,
		Mesh,
		MeshPhysicalMaterial,
		Object3D,
		OrbitControls,
		PerspectiveCamera,
		Scene,
		Sphere,
		Vector3,
		WebGLRenderer
	} from '$lib/city/core/three.js';
	import { roomLights } from '$lib/city/core/scene.js';
	import {
		configureRenderer,
		createCityComposer,
		createCityLights
	} from '$lib/city/core/lighting.js';
	import { createContext } from '$lib/city/core/context.js';
	import { createBuildingKit } from '$lib/city/build/buildings.js';
	import {
		createNightSky,
		createSceneryKit,
		createSunsetSky,
		createTableShadow
	} from '$lib/city/build/scenery.js';
	import { colors } from '$lib/city/theme.js';

	// One city model on its own, under the city's sky, lights and post-processing (core/lighting.js:
	// the restyle's key, rim and fill, its occlusion and bloom, and tone mapping), so a model's
	// colors and light are as in the city: the stage for Storybook. build is a builder,
	// (ctx, options) => Group, built at the origin (see build/vehicles.js); the stage gives it a
	// build context of its own (core/context.js) and places the model with ctx.place. model is a
	// kit builder instead, (kits, options) => Group, given the building kit and the scenery kit
	// (build/buildings.js, build/scenery.js) as { buildings, scenery }, made once the sign font
	// has loaded. A model built on the board's surface says how high that is in userData.base,
	// and the stage stands it on its floor. lights is 'city' or 'room'; sky is 'night' (the city's)
	// or 'sunset', the handoff's two skies, with the city's table shadow under the model; ground
	// is the floor's color (the lawn), or null for no floor (a set brings its own ground, and so
	// does a room). The key light's shadow is fitted to the model. It draws only when something
	// changes.
	let {
		build = null,
		model = null,
		options = {},
		ground = colors.lawn,
		lights = 'city',
		sky = 'night'
	} = $props();

	let host = $state(),
		draw = () => {},
		show = () => {};

	onMount(() => {
		const renderer = configureRenderer(new WebGLRenderer({ antialias: true }));
		renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
		host.appendChild(renderer.domElement);

		const scene = new Scene();
		const skies = {};
		const setSky = (name) => {
			skies[name] ??= name === 'sunset' ? createSunsetSky() : createNightSky();
			scene.background = skies[name];
		};
		setSky(sky);
		// Outdoors the key light keeps the city's direction, with its shadow fitted to the model.
		const key = lights === 'room' ? null : createCityLights({ scene, renderer }).key;
		if (lights === 'room') roomLights(scene);
		else scene.add(createTableShadow());
		const keyDir = new Vector3(-9, 16, 20).normalize();
		const fitShadow = (s) => {
			const half = Math.max(s.radius * 1.2, 0.4),
				far = 30 + s.radius;
			key.target.position.copy(s.center);
			key.position.copy(s.center).addScaledVector(keyDir, far);
			Object.assign(key.shadow.camera, {
				left: -half,
				right: half,
				top: half,
				bottom: -half,
				near: far - s.radius * 1.5,
				far: far + s.radius * 1.5
			});
			key.shadow.camera.updateProjectionMatrix();
		};

		const floor = new Mesh(
			new CircleGeometry(1, 48),
			new MeshPhysicalMaterial({ roughness: 0.95, clearcoat: 0 })
		);
		floor.rotation.x = -Math.PI / 2;
		floor.receiveShadow = true;
		scene.add(floor);

		const camera = new PerspectiveCamera(30, 1, 0.01, 200);
		const controls = new OrbitControls(camera, renderer.domElement);
		controls.enableDamping = true;
		let fx = null;
		const composer = () => {
			const { clientWidth: w, clientHeight: h } = host,
				r = renderer.getPixelRatio();
			fx?.composer.dispose();
			fx = createCityComposer({ renderer, scene, camera, width: w * r, height: h * r });
		};

		draw = () => {
			if (controls.update()) requestAnimationFrame(draw);
			fx.composer.render();
		};
		controls.addEventListener('change', () => requestAnimationFrame(draw));

		let current = null,
			ctx = null;
		const kits = Promise.all([createBuildingKit(), createSceneryKit()]).then(
			([buildings, scenery]) => ({ buildings, scenery })
		);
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
		let showing = 0;
		show = async (b, m, o, gr, sk) => {
			const turn = ++showing;
			let made;
			if (m) made = m(await kits, o);
			if (turn !== showing) return; // another model was asked for meanwhile
			if (current) {
				scene.remove(current);
				ctx?.dispose();
				ctx = null;
			}
			setSky(sk);
			if (made) current = made;
			else {
				// A fresh context each time: the same model built twice is the same model.
				ctx = createContext({ renderer, background: scene.background });
				current = ctx.place(b(ctx, o));
				ctx.add(current);
				ctx.parts.list.forEach((p) => p !== current && current.add(p));
			}
			current.position.y = -(current.userData.base ?? 0);
			scene.add(current);
			box.setFromObject(current).getBoundingSphere(sphere);
			if (key) fitShadow(sphere);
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
			composer();
			if (current) frame();
			if (fx) draw();
		};
		const resized = new ResizeObserver(fit);
		resized.observe(host);
		fit();
		show(build, model, options, ground, sky);

		return () => {
			resized.disconnect();
			controls.dispose();
			fx?.composer.dispose();
			renderer.dispose();
			renderer.domElement.remove();
		};
	});

	// Storybook's controls change the options; rebuild the model when they do.
	$effect(() => {
		show(build, model, { ...options }, ground, sky);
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
