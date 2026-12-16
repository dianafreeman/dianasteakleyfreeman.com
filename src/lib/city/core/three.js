import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// One namespace so modules can keep writing THREE.X, including the example add-ons.
export const THREE = { ...T, OrbitControls, RoundedBoxGeometry };
