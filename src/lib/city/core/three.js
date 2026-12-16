import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// One namespace so modules can keep writing THREE.X, including the example add-ons.
export const THREE = {
	...T,
	OrbitControls,
	RoundedBoxGeometry,
	mergeGeometries
};
