import { Scene } from '../core/three.js';
import { createNightSky } from '../build/scenery.js';

// The city's scene and its sky (the kit's night sky, build/scenery.js). The city's lights are
// core/lighting.js (core/renderer.js adds them once the renderer exists). Nothing here touches
// the page, so model builders and their stories can import it without starting the city.
const scene = new Scene();
const skyTexture = createNightSky;

export { scene, skyTexture };
