import { THREE } from '../core/three.js';
import { mat, rbox } from '../core/materials.js';
import { artTex, basicPlane } from '../rooms/textures.js';
import { itemGroup, lampLight, shell } from '../rooms/kit.js';

const galleryRoom = (g, entries) => {
	shell(g, '#d8c3a5', 'planks', '#f1ede6', 'plaster');
	const spots = [
		[-2.4, -2.93, 0],
		[0.2, -2.93, 0],
		[2.8, -2.93, 0],
		[-3.93, -1.2, Math.PI / 2],
		[-3.93, 1.0, Math.PI / 2],
		[-3.93, 2.4, Math.PI / 2]
	];
	entries.slice(0, 6).forEach((e, i) => {
		const ig = itemGroup(g, e),
			[x, z, ry] = spots[i],
			fw = i < 3 ? 1.5 : 1.0,
			fh = i < 3 ? 1.85 : 1.25;
		const f = rbox(fw, fh, 0.07, mat('#2a2826'), x, 1.6 - fh / 2 + 0.3, z, ig, 0.03);
		f.rotation.y = ry;
		basicPlane(
			fw - 0.18,
			fh - 0.18,
			artTex(i),
			ig,
			x + (ry ? 0.045 : 0),
			1.6 + 0.3,
			z + (ry ? 0 : 0.045),
			ry
		);
		rbox(
			ry ? 0.03 : 0.3,
			0.14,
			ry ? 0.3 : 0.03,
			mat('#f4ede2'),
			x + (ry ? 0.02 : fw / 2 + 0.3),
			1.1,
			z + (ry ? fw / 2 + 0.3 : 0.02),
			ig,
			0.01
		);
	});
	rbox(1.8, 0.45, 0.55, mat('#e3d8c6', { tex: 'stone' }), 0.6, 0, 1.2, g, 0.06);
	rbox(7, 0.06, 0.08, mat('#2f3346'), 0.2, 3.05, -1.6, g, 0.02);
	lampLight(g, -1, 2.6, -1.4, 0.8, 6);
	lampLight(g, 2.2, 2.6, -1.4, 0.8, 6);
};

export { galleryRoom };
