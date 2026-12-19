import * as THREE from 'three';

// Cameras orbit a target: az is the angle around, pol the angle down from straight up (radians), r the distance.
export const FOV = 26;
export const orbit = ({ az, pol, r, t }) =>
	new THREE.Vector3(
		t[0] + Math.sin(az) * Math.sin(pol) * r,
		t[1] + Math.cos(pol) * r,
		t[2] + Math.cos(az) * Math.sin(pol) * r
	);

// Desktop room view (16:10). The rail covers the left of the window, so the view is shifted right by
// `shift` of the width with camera.setViewOffset. Phone: the canvas is only the area above the tray.
export const VIEWS = {
	desktop: { az: 0.74, pol: 1.07, r: 23.6, t: [-0.1, 0.8, 0], shift: 0.085 },
	phoneTrayClosed: { az: 0.74, pol: 1.07, r: 44, t: [-0.1, 0.5, 0], shift: 0 },
	phoneTrayOpen: { az: 0.74, pol: 1.07, r: 29, t: [-0.1, 0.9, 0], shift: 0 }
};

export const applyView = (camera, view, width, height) => {
	camera.fov = FOV;
	camera.aspect = width / height;
	camera.position.copy(orbit(view));
	camera.lookAt(...view.t);
	if (view.shift) camera.setViewOffset(width, height, -width * view.shift, 0, width, height);
	else camera.clearViewOffset();
	camera.updateProjectionMatrix();
	return camera;
};

// Desktop only: the close-up when a visitor points at or focuses an item. Frames the item's
// bounding box so it fills about `fill` of the picture, looking along the direction it faces.
export const focusView = (object, { aspect = 16 / 10, fill = 0.7, lift = 0.32 } = {}) => {
	object.updateWorldMatrix(true, true); // the room may not have been drawn yet
	const box = new THREE.Box3().setFromObject(object),
		center = box.getCenter(new THREE.Vector3()),
		radius = Math.max(box.getSize(new THREE.Vector3()).length() / 2, 0.35);
	const half = THREE.MathUtils.degToRad(FOV / 2),
		fit = Math.min(Math.tan(half), Math.tan(half) * aspect);
	const face = new THREE.Vector3(...(object.userData.face ?? [0, 0, 1])).normalize();
	const dir = face
		.clone()
		.add(new THREE.Vector3(0.22, lift, 0.22))
		.normalize();
	return { position: center.clone().addScaledVector(dir, radius / (fill * fit)), target: center };
};
