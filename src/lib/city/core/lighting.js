// The light, shadows and post-processing the toy buildings (build/buildings.js) were designed
// under, from the city-buildings handoff. With other lights the same buildings look flat or
// plasticky, so the city, the Storybook stage and the rooms' city view all light with these.
// configureRenderer sets the renderer up; createCityLights adds the lights to a scene and bakes
// its environment; createEntranceLight is the warm pool outside a front door; createCityComposer
// draws a scene through ambient occlusion, bloom and any passes given, then tone-maps it.

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const configureRenderer = (renderer) => {
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFShadowMap;
	renderer.toneMapping = THREE.NeutralToneMapping;
	renderer.toneMappingExposure = 1;
	return renderer;
};

// center: the middle of what's on screen. radius: how far shadows need to reach from there.
// scale: the buildings' scale on the board (plan.js), which scales the shadow's normal offset.
export const createCityLights = ({
	scene,
	renderer,
	center = new THREE.Vector3(),
	radius = 50,
	scale = 1
}) => {
	const directional = (color, intensity, [x, y, z]) => {
		const light = new THREE.DirectionalLight(color, intensity);
		light.position.set(x, y, z).multiplyScalar(2.2).add(center);
		light.target.position.copy(center);
		return light;
	};
	const key = directional('#ffd0a0', 2.25, [-9, 16, 20]);
	key.castShadow = true;
	key.shadow.mapSize.set(4096, 4096);
	Object.assign(key.shadow.camera, {
		left: -radius,
		right: radius,
		top: radius,
		bottom: -radius,
		near: 1,
		far: 170
	});
	key.shadow.bias = -0.0004;
	key.shadow.normalBias = 0.03 * scale;
	key.shadow.radius = 3.5;

	const rim = directional('#9aaed8', 2.1, [4, 14, -24]);
	const fill = new THREE.HemisphereLight('#a9b4cf', '#4a3d39', 0.62);
	scene.add(key, key.target, rim, rim.target, fill);

	const generator = new THREE.PMREMGenerator(renderer);
	scene.environment = generator.fromScene(new RoomEnvironment(), 0.04).texture;
	scene.environmentIntensity = 0.2;
	generator.dispose();
	return { key, rim, fill };
};

// Warm pool outside a front door. Add it to the building's group. The light's reach and
// brightness are in world units, so a scaled building passes its scale.
export const createEntranceLight = (distanceFromCenter = 4.6, scale = 1) => {
	const light = new THREE.PointLight('#ffa53c', 6 * scale ** 1.8, 6.5 * scale, 1.8);
	light.position.set(0, 1.6, distanceFromCenter);
	return light;
};

// Occlusion must ignore the window halos, or they show up as dark squares.
const ignoreHalos = (pass, scene) => {
	const render = pass.render.bind(pass);
	pass.render = (...args) => {
		const hidden = [];
		scene.traverse((object) => {
			if (object.userData.isHalo && object.visible) hidden.push(object);
		});
		hidden.forEach((object) => {
			object.visible = false;
		});
		render(...args);
		hidden.forEach((object) => {
			object.visible = true;
		});
	};
	return pass;
};

// width and height in device pixels. passes go between the bloom and the output (the city's
// tilt-shift blur, run/tiltshift.js); they may read the occlusion pass's depth. The bloom is
// tuned for the buildings at the kit's own size; scale shrinks the occlusion's reach with them.
export const createCityComposer = ({
	renderer,
	scene,
	camera,
	width,
	height,
	scale = 1,
	passes = []
}) => {
	const target = new THREE.WebGLRenderTarget(width, height, {
		type: THREE.HalfFloatType,
		samples: 4
	});
	const composer = new EffectComposer(renderer, target);
	const occlusion = ignoreHalos(new GTAOPass(scene, camera, width, height), scene);
	occlusion.updateGtaoMaterial({
		radius: 1.1 * scale,
		distanceExponent: 1.4,
		thickness: 1.5 * scale,
		scale: 1.25,
		samples: 16
	});
	occlusion.blendIntensity = 0.9;
	const bloom = new UnrealBloomPass(new THREE.Vector2(width, height), 0.26, 0.55, 0.92);

	composer.addPass(new RenderPass(scene, camera));
	composer.addPass(occlusion);
	composer.addPass(bloom);
	passes.forEach((pass) => composer.addPass(pass));
	composer.addPass(new OutputPass()); // applies tone mapping, so it must stay last
	return { composer, occlusion, bloom };
};
