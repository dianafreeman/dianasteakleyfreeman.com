import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createCityComposer } from '../../core/lighting.js';

// The light, tone mapping and post-processing the approved room images were made with.
// Use these for rooms instead of the city's lights: indoors the key comes from the front right,
// because the room's left wall would block the city's front-left key.

export const configureRenderer = (renderer) => {
	renderer.toneMapping = THREE.NeutralToneMapping;
	renderer.toneMappingExposure = 1;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFShadowMap;
	return renderer;
};

// The night sky behind the room, drawn in scene colours (NeutralToneMapping darkens it to #111829 → #333e5c on screen).
export const roomBackground = () => {
	const c = Object.assign(document.createElement('canvas'), { width: 4, height: 512 }),
		g = c.getContext('2d'),
		gr = g.createLinearGradient(0, 0, 0, 512);
	gr.addColorStop(0, '#30333d');
	gr.addColorStop(1, '#4c546b');
	g.fillStyle = gr;
	g.fillRect(0, 0, 4, 512);
	return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace });
};

export const createRoomLights = ({ scene, renderer }) => {
	scene.background = roomBackground();
	const pmrem = new THREE.PMREMGenerator(renderer);
	scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
	scene.environmentIntensity = 0.2;
	pmrem.dispose();
	const key = new THREE.DirectionalLight('#ffd0a0', 2.25);
	key.position.set(6, 10.5, 9.5);
	key.castShadow = true;
	key.shadow.mapSize.set(4096, 4096);
	Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
	key.shadow.bias = -0.0004;
	key.shadow.normalBias = 0.02;
	key.shadow.radius = 4;
	const rim = new THREE.DirectionalLight('#9aaed8', 1.5);
	rim.position.set(-9, 8, -5);
	const fill = new THREE.HemisphereLight('#a9b4cf', '#4a3d39', 0.62);
	scene.add(key, rim, fill);
	return { key, rim, fill };
};

// Drawn as the city is (core/lighting.js): the scene once, multisampled, then occlusion worked out
// from its depth at half size, bloom and tone mapping. The glow halos don't write depth, so lit
// windows and lamps get no dark squares. The occlusion's reach is the room kit's own: the handoff
// drew it at full size with 24 samples and a second drawing of the scene for its normals, which
// cost more than the rest of the frame.
export const createRoomComposer = ({ renderer, scene, camera, width, height }) =>
	createCityComposer({
		renderer,
		scene,
		camera,
		width,
		height,
		occlusion: { radius: 0.5, distanceExponent: 1.4, thickness: 1, scale: 1.2 }
	}).composer;
