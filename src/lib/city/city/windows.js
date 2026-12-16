import { scene } from '../core/renderer.js';
import { winDark, winLit } from '../core/materials.js';
import { windowMats, windowMeshes } from '../core/windowmesh.js';
import { envTex } from '../city/terrain.js';

// Every window the builders listed, drawn as four instanced meshes.
const mats = windowMats(envTex);
windowMeshes(winLit, winDark, mats).forEach((m) => scene.add(m));
const { dark: darkWinMat, litDetail: litDetailMat, litPlain: litPlainMat } = mats;

export { darkWinMat, litDetailMat, litPlainMat };
