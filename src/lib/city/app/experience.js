import { THREE } from '../core/three.js';
import { $, C, V, reduce } from '../core/env.js';
import { camera, post, renderer, scene } from '../core/renderer.js';
import { TEX, ctx, sceneryMats } from '../core/materials.js';
import { foam, lakeBase, lakeGeo, lakeN, pads, riverN } from '../city/terrain.js';
import { CONTENT, DISTRICTS } from '../content/places.js';
import { boats, clouds, movers, place, stepMovers } from '../city/traffic.js';
import { canMove, updateBridges } from '../city/bridges.js';
import { contentGroups } from '../buildings/build.js';
import { darkWinMat } from '../city/windows.js';
import { RAILC, bulbOff, bulbOn, pins } from '../buildings/signs.js';
import { skylineTex } from '../rooms/textures.js';
import { DATA } from '../content/entries.js';
import { roomCtx } from '../rooms/kit.js';
import { ROOMS } from '../rooms/index.js';

let frame = 0;
const isMobile = () => innerWidth <= 760;
// The card a scripted scroll of the phone card strip is heading for. The caller has already
// previewed it, so ui/mobile.js skips the cards the scroll passes on the way (on a slow phone a
// smooth scroll can pause long enough on each to look settled) and doesn't preview it again.
const steer = { to: null };
const centerCard = (b) => {
	if (!isMobile()) return;
	steer.to = b;
	b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
};
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.target.set(-6.0, 0.5, 0);
controls.enablePan = true;
controls.screenSpacePanning = false;
controls.panSpeed = 0.9;
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minPolarAngle = 0.72;
controls.maxPolarAngle = 0.98;
controls.minDistance = 30;
controls.maxDistance = 110;
controls.rotateSpeed = 0.5;
controls.update();
const OVERVIEW = { p: camera.position.clone(), t: controls.target.clone() };
const OV_DIR = OVERVIEW.p.clone().sub(OVERVIEW.t),
	OV_D = OV_DIR.length();
OV_DIR.normalize();
const fitOverview = () => {
	const railW = innerWidth > 760 ? ($('rail') ? $('rail').offsetWidth : 0) : 0,
		avail = Math.max(320, innerWidth - railW),
		aspect = avail / innerHeight;
	const k = THREE.MathUtils.clamp(1.2 / aspect, 0.82, 1.8),
		d = OV_D * k;
	controls.maxDistance = Math.max(110, d + 12);
	OVERVIEW.p.copy(OVERVIEW.t).add(OV_DIR.clone().multiplyScalar(d));
};
const clampTarget = () => {
	const t = controls.target,
		cx = THREE.MathUtils.clamp(t.x, -19, 10),
		cz = THREE.MathUtils.clamp(t.z, -10.5, 10.5),
		d = V(cx - t.x, 0.5 - t.y, cz - t.z);
	if (d.lengthSq() > 1e-8) {
		t.add(d);
		camera.position.add(d);
	}
};
const OPENING = { p: V(-6.525, 3.6, 17.2), t: V(-8.825, 1.7, 10.6) };
let introDrift = false;

let composer = null,
	renderPass = null,
	bloom = null;
if (post) {
	const hdr = new THREE.WebGLRenderTarget(
		innerWidth * renderer.getPixelRatio(),
		innerHeight * renderer.getPixelRatio(),
		{ type: THREE.HalfFloatType, format: THREE.RGBAFormat }
	);
	composer = new THREE.EffectComposer(renderer, hdr);
	renderPass = new THREE.RenderPass(scene, camera);
	composer.addPass(renderPass);
	bloom = new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0, 0.07, 1.49);
	composer.addPass(bloom);
	composer.addPass(new THREE.ShaderPass(THREE.GammaCorrectionShader));
}

let stageKey = 'launch',
	fade = false,
	focus = null,
	tween = null;
const order = { launch: 0, talks: 1, later: 2 };
const active = (c) => order[c.stage] <= order[stageKey];

const mkBtn = (label, sub, onClick, dot) => {
	const b = document.createElement('button');
	b.type = 'button';
	if (dot) {
		const d = document.createElement('span');
		d.className = 'dot';
		d.style.background = dot;
		b.appendChild(d);
	}
	const t = document.createElement(sub ? 'b' : 'span');
	t.textContent = label;
	b.appendChild(t);
	if (sub) {
		const sm = document.createElement('small');
		sm.textContent = sub;
		b.appendChild(sm);
	}
	b.addEventListener('click', onClick);
	return b;
};
const goContact = () => {
	closeMenus();
	if (mode === 'room' && roomId === 'home') {
		const it = roomItems.find((q) => q.data.id === 'contact');
		if (it) focusItem(it);
		return;
	}
	if (mode === 'room') return;
	pendingItem = 'contact';
	enter('home');
};
let previewId = null,
	previewHome = null,
	intentT = null,
	leaveT = null,
	lastPtr = 'mouse';
const railItem = (label, desc, neon, cta, id) => {
	const li = document.createElement('li'),
		b = document.createElement('button');
	b.type = 'button';
	b.className = 'r-item';
	b.dataset.id = id;
	b.style.setProperty('--neon', neon);
	const bar = document.createElement('span');
	bar.className = 'r-bar';
	bar.setAttribute('aria-hidden', 'true');
	const l = document.createElement('span');
	l.className = 'r-label';
	l.textContent = label;
	const d = document.createElement('span');
	d.className = 'r-desc';
	d.textContent = desc;
	const c = document.createElement('span');
	c.className = 'r-cta';
	c.setAttribute('aria-hidden', 'true');
	c.textContent = cta;
	b.append(bar, l, d, c);
	li.appendChild(b);
	return { li, b };
};
// Places are listed in district order, so neighbors in the city sit together in the rail.
const renderNav = () => {
	const rank = (c) => DISTRICTS.findIndex((d) => d.id === c.district);
	const places = CONTENT.filter(active)
		.map((c, i) => ({ c, i }))
		.sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i)
		.map(({ c }) => c);
	const cityCard = railItem(
		'The city',
		'Swipe to visit a place. Tap one to step inside.',
		RAILC,
		'',
		'city'
	);
	cityCard.li.classList.add('r-only-m');
	cityCard.b.querySelector('.r-cta').remove();
	cityCard.b.addEventListener('click', () => {
		endPreview(true);
		centerCard(cityCard.b);
	});
	$('r-places').replaceChildren(
		cityCard.li,
		...places.map((c) => {
			const { li, b } = railItem(c.nav, c.desc, RAILC, 'Step inside →', c.id);
			b.setAttribute('aria-label', c.nav + ': ' + c.desc + '. Step inside.');
			b.addEventListener('pointerdown', (e) => {
				lastPtr = e.pointerType;
			});
			b.addEventListener('pointerenter', (e) => {
				if (e.pointerType !== 'mouse') return;
				clearTimeout(intentT);
				intentT = setTimeout(() => startPreview(c.id), 170);
			});
			b.addEventListener('pointerleave', () => clearTimeout(intentT));
			b.addEventListener('focus', () => {
				if (lastPtr === 'mouse' || lastPtr === 'kb') startPreview(c.id);
			});
			b.addEventListener('click', () => {
				if (lastPtr === 'touch' && previewId !== c.id) {
					startPreview(c.id);
					centerCard(b);
					return;
				}
				commit(c.id);
			});
			return li;
		})
	);
};
addEventListener(
	'keydown',
	() => {
		lastPtr = 'kb';
	},
	true
);
addEventListener(
	'pointerdown',
	(e) => {
		lastPtr = e.pointerType || 'mouse';
	},
	true
);
// Home, City Hall and the Library sit behind the L on Cermak, so their views look down over the track.
const PV = {
	workshop: [0.35, 1.0, 1, 12.5],
	library: [0.5, 0.8, 1, 11],
	home: [0.45, 1.5, 1, 11],
	services: [0.35, 1.5, 1, 11],
	community: [0.45, 0.38, 1, 10.5],
	hall: [0.5, 0.36, 1, 13]
};
const previewPose = (c) => {
	const [dx, dy, dz, dist] = PV[c.id] || [0.5, 0.42, 1, 12.5],
		t = V(c.x + 0.3, 1.4, c.z + 0.6),
		dir = V(dx, dy, dz).normalize();
	return { p: t.clone().add(dir.multiplyScalar(innerWidth < 760 ? dist * 1.2 : dist)), t };
};
// A preview from pointing at the rail is a peek: leaving the rail ends it. Clicking a building or hopping with the arrows pins it (sticky),
// so it stays until the visitor clicks away, presses Escape or goes back to the whole city.
let sticky = false;
const startPreview = (id, pin = false) => {
	if (
		mode !== 'city' ||
		focus ||
		document.body.classList.contains('intro-on') ||
		document.body.classList.contains('riding')
	)
		return;
	clearTimeout(leaveT);
	if (pin) sticky = true;
	else if (previewId !== id) sticky = false;
	if (previewId === id) return;
	if (!previewHome) previewHome = { p: camera.position.clone(), t: controls.target.clone() };
	const from = previewId;
	previewId = id;
	hoverPin = id;
	// A deliberate move from one place to another (arrows, clicking another building, swiping cards on a phone) is announced
	// as 'city:hop'; app/ride.js counts them. Pointing along the rail is a peek and doesn't count.
	if (from && (pin || isMobile()))
		document.dispatchEvent(new CustomEvent('city:hop', { detail: { from, to: id } }));
	if (reduce) return;
	controls.enabled = false;
	const c = CONTENT.find((q) => q.id === id),
		pose = previewPose(c);
	flyTo(pose.p, pose.t, 1100);
};
const endPreview = (force = false) => {
	clearTimeout(intentT);
	if (sticky && !force) return;
	clearTimeout(leaveT);
	leaveT = setTimeout(() => {
		if (!previewId || mode !== 'city' || focus) return;
		previewId = null;
		hoverPin = null;
		sticky = false;
		const home = previewHome;
		previewHome = null;
		if (home && !reduce)
			flyTo(home.p, home.t, 1100, () => {
				controls.enabled = true;
			});
		else controls.enabled = true;
	}, 260);
};
const commit = (id) => {
	clearTimeout(intentT);
	clearTimeout(leaveT);
	const home = previewHome;
	previewHome = null;
	previewId = null;
	sticky = false;
	enter(id);
	if (home && saved) saved = { p: home.p.clone(), t: home.t.clone() };
};
$('rail').addEventListener('pointerleave', (e) => {
	if (e.pointerType === 'mouse') {
		endPreview();
		endRoomPreview();
	}
});
$('rail').addEventListener('focusout', (e) => {
	if (!$('rail').contains(e.relatedTarget)) {
		endPreview();
		endRoomPreview();
	}
});
const renderList = renderNav;
const origColors = new Map();
let applyState = () => {
	CONTENT.forEach((c) => {
		const k = contentGroups.get(c.id),
			on = active(c);
		k.g.visible = on;
		k.lot.visible = false;
		k.label.t.textContent = on ? c.name : 'Coming later';
		k.label.sm.textContent = on ? c.desc : '';
		k.label.el.className = 'sign' + (on ? '' : ' lot');
	});
	sceneryMats.forEach((m) => {
		if (!origColors.has(m)) origColors.set(m, m.color.clone());
		m.color.copy(origColors.get(m));
		if (fade) m.color.lerp(C('#59607a'), 0.65);
	});
	darkWinMat.color.copy(C(fade ? '#2c3146' : '#3a4260'));
	document
		.querySelectorAll('[data-stage]')
		.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stage === stageKey)));
	renderList();
};
document.querySelectorAll('[data-stage]').forEach((b) =>
	b.addEventListener('click', () => {
		stageKey = b.dataset.stage;
		applyState();
		$('live').textContent = 'Showing the ' + b.textContent.trim() + ' set';
	})
);

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const flyTo = (pos, target, dur, after) => {
	if (reduce) {
		camera.position.copy(pos);
		controls.target.copy(target);
		after && after();
		return;
	}
	tween = {
		p0: camera.position.clone(),
		t0: controls.target.clone(),
		p1: pos,
		t1: target,
		start: performance.now(),
		dur,
		after
	};
};
let hoverPin = null;
let saved = null,
	openDoor = null,
	mode = 'city',
	roomId = null,
	roomN = 3,
	roomFocusItem = null;
const roomScene = new THREE.Scene();
roomScene.background = scene.background;
const roomCam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.3, 120);
const roomControls = new THREE.OrbitControls(roomCam, renderer.domElement);
roomControls.enabled = false;
roomControls.enablePan = false;
roomControls.enableDamping = true;
roomControls.dampingFactor = 0.08;
roomControls.minPolarAngle = 0.78;
roomControls.maxPolarAngle = 1.12;
roomControls.minAzimuthAngle = 0.12;
roomControls.maxAzimuthAngle = 1.42;
roomControls.minDistance = 9;
roomControls.maxDistance = 19;
roomControls.rotateSpeed = 0.45;
roomControls.target.set(0, 1.1, 0);
roomScene.add(new THREE.HemisphereLight(C('#ffe9d2'), C('#4a3a40'), 0.6));
const roomKey = new THREE.DirectionalLight(C('#ffe4c4'), 0.9);
roomKey.position.set(7, 11, 8);
roomKey.castShadow = true;
roomKey.shadow.mapSize.set(2048, 2048);
Object.assign(roomKey.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
roomKey.shadow.bias = -0.0008;
roomKey.shadow.normalBias = 0.04;
roomScene.add(roomKey);
let roomGroup = null,
	roomItems = [];

const labels = $('labels');
CONTENT.forEach((c) => {
	const b = document.createElement('button');
	b.type = 'button';
	b.className = 'sign';
	b.setAttribute('tabindex', '-1');
	b.setAttribute('aria-hidden', 'true');
	b.style.setProperty('--c', c.sw);
	const t = document.createElement('b'),
		sm = document.createElement('small');
	b.append(t, sm);
	b.addEventListener('click', () => {
		if (active(c)) enter(c.id);
	});
	labels.appendChild(b);
	contentGroups.get(c.id).label = { el: b, t, sm };
});

const buildRoom = (id) => {
	if (roomGroup) {
		roomScene.remove(roomGroup);
		roomGroup.traverse((o) => {
			if (
				o.material &&
				o.material.map &&
				o.material.map !== skylineTex &&
				!Object.values(TEX).some((t) => t.map === o.material.map)
			)
				o.material.map.dispose();
		});
	}
	roomItems = [];
	roomCtx.items = roomItems;
	roomGroup = new THREE.Group();
	roomScene.add(roomGroup);
	ctx.ownMats = true;
	const entries = DATA[id] || [];
	(ROOMS[id] || ROOMS.gallery)(roomGroup, entries);
	ctx.ownMats = false;
	roomGroup.traverse((o) => {
		if (o.isMesh) {
			o.castShadow = o.castShadow || false;
			o.receiveShadow = true;
			if (o.geometry.type !== 'PlaneGeometry') o.castShadow = true;
		}
	});
	const c = CONTENT.find((q) => q.id === id);
	$('crumb').textContent = c.where;
	$('r-roomdesc').textContent = c.desc;
	const roomCard = railItem(
		'The room',
		'Swipe through what’s here. Tap one to open it.',
		RAILC,
		'',
		'room'
	);
	roomCard.li.classList.add('r-only-m');
	roomCard.b.dataset.idx = '-1';
	roomCard.b.querySelector('.r-cta').remove();
	roomCard.b.addEventListener('click', () => {
		endRoomPreview();
		centerCard(roomCard.b);
	});
	$('here-menu').replaceChildren(
		roomCard.li,
		...roomItems.map((it, i) => {
			const { li, b } = railItem(it.data.title, it.data.kind, RAILC, 'Open →', 'item' + i);
			b.dataset.idx = String(i);
			b.addEventListener('pointerenter', (e) => {
				if (e.pointerType !== 'mouse') return;
				clearTimeout(intentT);
				intentT = setTimeout(() => startRoomPreview(it), 170);
			});
			b.addEventListener('pointerleave', () => clearTimeout(intentT));
			b.addEventListener('focus', () => {
				if (lastPtr === 'mouse' || lastPtr === 'kb') startRoomPreview(it);
			});
			b.addEventListener('click', () => {
				if (lastPtr === 'touch' && roomPreview !== it) {
					startRoomPreview(it);
					centerCard(b);
					return;
				}
				roomPreview = null;
				clearTimeout(intentT);
				focusItem(it);
			});
			it.railBtn = b;
			return li;
		})
	);
};

let rTween = null;
const screenRect = (scr) => {
	scr.updateWorldMatrix(true, false);
	const g = scr.geometry.parameters,
		pts = [
			[-g.width / 2, -g.height / 2],
			[g.width / 2, -g.height / 2],
			[g.width / 2, g.height / 2],
			[-g.width / 2, g.height / 2]
		]
			.map(([x, y]) => V(x, y, 0).applyMatrix4(scr.matrixWorld).project(roomCam))
			.map((v) => [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]);
	const xs = pts.map((q) => q[0]),
		ys = pts.map((q) => q[1]);
	return {
		left: Math.min(...xs),
		top: Math.min(...ys),
		width: Math.max(...xs) - Math.min(...xs),
		height: Math.max(...ys) - Math.min(...ys)
	};
};
const boxRect = (obj) => {
	const b = new THREE.Box3().setFromObject(obj),
		pts = [];
	[b.min.x, b.max.x].forEach((x) =>
		[b.min.y, b.max.y].forEach((y) =>
			[b.min.z, b.max.z].forEach((z) => pts.push(V(x, y, z).project(roomCam)))
		)
	);
	const xs = pts.map((v) => ((v.x + 1) / 2) * innerWidth),
		ys = pts.map((v) => ((1 - v.y) / 2) * innerHeight);
	return {
		left: Math.min(...xs),
		top: Math.min(...ys),
		width: Math.max(...xs) - Math.min(...xs),
		height: Math.max(...ys) - Math.min(...ys)
	};
};
const itemRect = (it) => (it.g.userData.screen ? screenRect(it.g.userData.screen) : boxRect(it.g));
const setRect = (el, r) =>
	Object.assign(el.style, {
		left: r.left + 'px',
		top: r.top + 'px',
		width: r.width + 'px',
		height: r.height + 'px'
	});
const openScreenPage = (it) => {
	roomFocusItem = it;
	setHover(null);
	closeMenus();
	roomControls.enabled = false;
	const scr = it.g.userData.screen;
	let pos, tgt;
	if (scr) {
		const c = scr.getWorldPosition(V(0, 0, 0));
		const vf = THREE.MathUtils.degToRad(roomCam.fov) / 2,
			hf = Math.atan(Math.tan(vf) * roomCam.aspect);
		const dist = Math.max(0.225 / Math.tan(vf), 0.37 / Math.tan(hf)) / 0.62;
		pos = c.clone().add(V(0, 0, dist));
		tgt = c.clone();
	} else {
		const pz = itemPose(it);
		pos = pz.p;
		tgt = pz.t;
	}
	roomFly(pos, tgt, 1500, () => {
		{
			const w = (CONTENT.find((q) => q.id === roomId) || {}).where || 'room';
			$('pg-close').textContent = w === 'Home' ? 'Back home' : 'Back to the ' + w.toLowerCase();
		}
		document.querySelector('.pg-note').textContent = scr
			? 'The full case study is on its way.'
			: 'A full page for this opens here in the finished site.';
		const pg = $('page');
		$('pg-name').textContent = it.data.title;
		$('pg-dot').style.background = it.g.userData.color || '#ffcf87';
		$('pg-kind').textContent = it.data.kind;
		$('pg-title').textContent = it.data.title;
		$('pg-sum').textContent = it.data.summary;
		setRect(pg, itemRect(it));
		pg.classList.remove('full', 'closing');
		pg.hidden = false;
		requestAnimationFrame(() => requestAnimationFrame(() => pg.classList.add('full')));
		$('live').textContent = 'Opened ' + it.data.title;
		setTimeout(() => $('pg-title').focus({ preventScroll: true }), reduce ? 0 : 800);
	});
};
const closeScreenPage = () => {
	const pg = $('page'),
		it = roomFocusItem;
	pg.classList.add('closing');
	setRect(pg, itemRect(it));
	pg.classList.remove('full');
	setTimeout(
		() => {
			pg.hidden = true;
			pg.classList.remove('closing');
			roomFocusItem = null;
			const h = roomHome();
			roomFly(h.p, h.t, 1300, () => {
				roomControls.enabled = true;
			});
		},
		reduce ? 0 : 780
	);
};
const sph = (az, pol, r, t) =>
	V(
		t.x + Math.sin(az) * Math.sin(pol) * r,
		t.y + Math.cos(pol) * r,
		t.z + Math.cos(az) * Math.sin(pol) * r
	);
const roomFly = (pos, target, dur, after) => {
	if (reduce) {
		roomCam.position.copy(pos);
		roomControls.target.copy(target);
		after && after();
		return;
	}
	rTween = {
		p0: roomCam.position.clone(),
		t0: roomControls.target.clone(),
		p1: pos,
		t1: target,
		start: performance.now(),
		dur,
		after
	};
};
const roomHome = () => ({
	p: sph(0.78, 0.98, innerWidth < 700 ? 18 : 14.5, V(0, 1.0, 0)),
	t: V(0, 1.0, 0)
});

const veil = (on) => $('veil').classList.toggle('on', on);
let pendingItem = null;
const goInside = (id) => {
	veil(true);
	setTimeout(
		() => {
			roomId = id;
			buildRoom(id);
			mode = 'room';
			document.body.dataset.mode = 'room';
			$('r-city').hidden = true;
			$('r-room').hidden = false;
			if (renderPass) {
				renderPass.scene = roomScene;
				renderPass.camera = roomCam;
			}
			const h = roomHome();
			roomCam.position.copy(sph(0.78, 1.25, 4.5, V(1.6, 1.3, 2.6)));
			roomControls.target.set(0.6, 1.2, 0);
			roomControls.enabled = false;
			veil(false);
			roomFly(h.p, h.t, 2000, () => {
				roomControls.enabled = true;
				if (pendingItem) {
					const it = roomItems.find((q) => q.data.id === pendingItem);
					pendingItem = null;
					if (it) focusItem(it);
				}
			});
			$('live').textContent = 'Inside the ' + CONTENT.find((q) => q.id === id).where.toLowerCase();
			setTimeout(() => $('crumb').focus({ preventScroll: true }), reduce ? 0 : 600);
		},
		reduce ? 0 : 400
	);
};
const enter = (id) => {
	const k = contentGroups.get(id);
	if (!k || focus) return;
	focus = id;
	saved = { p: camera.position.clone(), t: controls.target.clone() };
	controls.enabled = false;
	camera.near = 0.15;
	camera.updateProjectionMatrix();
	const target = k.door.clone().add(V(0, 0.15, 0));
	const pos = k.door.clone().add(V(0.9, 1.1, 3.6));
	flyTo(pos, target, 2000, () => {
		openDoor = { k, start: performance.now() };
		flyTo(k.door.clone().add(V(0.1, 0.25, 0.9)), target, reduce ? 0 : 1100, () => goInside(id));
	});
};
const closeCard = () => {
	$('card').classList.remove('open');
	$('card').setAttribute('inert', '');
};
let roomPreview = null,
	roomLeaveT = null;
const itemPose = (it) => {
	const box = new THREE.Box3().setFromObject(it.g),
		c = box.getCenter(V(0, 0, 0)),
		size = box.getSize(V(0, 0, 0)).length();
	const dist = Math.max(3.2, size * 2.8),
		dir = V(0.55, 0.45, 1).normalize();
	if (c.x < -3.5) dir.set(1, 0.4, 0.35).normalize();
	return { p: c.clone().add(dir.multiplyScalar(dist)), t: c.clone() };
};
const startRoomPreview = (it) => {
	if (mode !== 'room' || roomFocusItem) return;
	clearTimeout(roomLeaveT);
	roomPreview = it;
	setHover(it);
	if (reduce) return;
	roomControls.enabled = false;
	const pz = itemPose(it);
	roomFly(pz.p, pz.t, 1000);
};
const endRoomPreview = () => {
	clearTimeout(roomLeaveT);
	roomLeaveT = setTimeout(() => {
		if (!roomPreview || roomFocusItem || mode !== 'room') return;
		roomPreview = null;
		setHover(null);
		const h = roomHome();
		if (!reduce)
			roomFly(h.p, h.t, 1000, () => {
				roomControls.enabled = true;
			});
		else roomControls.enabled = true;
	}, 260);
};
const unfocusItem = () => {
	if (!roomFocusItem) return;
	if (!$('page').hidden) {
		closeScreenPage();
		return;
	}
	closeCard();
	roomFocusItem = null;
	const h = roomHome();
	roomControls.enabled = false;
	roomFly(h.p, h.t, 1200, () => {
		roomControls.enabled = true;
	});
};
const focusItem = (it) => {
	if (it.g.userData.screen || isMobile()) {
		openScreenPage(it);
		return;
	}
	roomFocusItem = it;
	setHover(null);
	const box = new THREE.Box3().setFromObject(it.g),
		c = box.getCenter(V(0, 0, 0)),
		size = box.getSize(V(0, 0, 0)).length();
	roomControls.enabled = false;
	const wide = innerWidth > 700,
		dist = Math.max(2.6, size * 2.4);
	const dir = V(0.55, 0.45, 1).normalize();
	if (c.x < -3.5) dir.set(1, 0.4, 0.35).normalize();
	const pos = c.clone().add(dir.multiplyScalar(dist));
	const tgt = c.clone();
	if (wide) {
		const right = V(0, 1, 0)
			.cross(pos.clone().sub(tgt))
			.normalize()
			.multiplyScalar(-dist * 0.28);
		pos.add(right);
		tgt.add(right);
	} else tgt.y -= dist * 0.18;
	roomFly(pos, tgt, 1300);
	$('c-kind').textContent = it.data.kind;
	$('c-title').textContent = it.data.title;
	$('c-desc').textContent = it.data.summary;
	$('c-note').textContent = 'A full page for this opens here in the finished site.';
	$('card').classList.add('open');
	$('card').removeAttribute('inert');
	$('live').textContent = 'Looking at ' + it.data.title;
	setTimeout(() => $('c-title').focus({ preventScroll: true }), reduce ? 0 : 500);
};
const leaveRoom = () => {
	if (mode !== 'room') return;
	closeCard();
	$('page').hidden = true;
	roomFocusItem = null;
	setHover(null);
	veil(true);
	setTimeout(
		() => {
			mode = 'city';
			document.body.dataset.mode = 'city';
			closeMenus();
			$('r-room').hidden = true;
			$('r-city').hidden = false;
			roomPreview = null;
			roomControls.enabled = false;
			if (renderPass) {
				renderPass.scene = scene;
				renderPass.camera = camera;
			}
			const k = contentGroups.get(focus);
			openDoor = null;
			k.hinge.rotation.y = 0;
			k.doorLight.intensity = 0;
			camera.position.copy(k.door.clone().add(V(0.9, 1.1, 3.6)));
			controls.target.copy(k.door.clone().add(V(0, 0.15, 0)));
			veil(false);
			flyTo(saved.p, saved.t, 1700, () => {
				controls.enabled = true;
				camera.near = 1;
				camera.updateProjectionMatrix();
			});
			focus = null;
		},
		reduce ? 0 : 400
	);
};
$('c-back').addEventListener('click', unfocusItem);
$('pg-close').addEventListener('click', unfocusItem);
$('r-out').addEventListener('click', leaveRoom);
const closeMenus = () => {};
$('contact-link').addEventListener('click', goContact);
$('overview-link').addEventListener('click', () => {
	if (mode !== 'city' || focus) return;
	previewId = null;
	sticky = false;
	previewHome = null;
	hoverPin = null;
	controls.enabled = false;
	flyTo(OVERVIEW.p, OVERVIEW.t, 1400, () => {
		controls.enabled = true;
	});
});
const intro = $('intro');
const welcome = intro;
const atOpening = () => {
	camera.position.copy(OPENING.p);
	controls.target.copy(OPENING.t);
	camera.lookAt(OPENING.t);
};
const openWelcome = (instant) => {
	closeMenus();
	if (mode === 'room') return;
	document.body.classList.add('intro-on');
	controls.enabled = false;
	intro.hidden = false;
	intro.classList.remove('out', 'play');
	void intro.offsetWidth;
	intro.classList.add('play');
	const settle = () => {
		introDrift = true;
		setTimeout(() => $('w-title').focus({ preventScroll: true }), 50);
	};
	if (instant || reduce) {
		atOpening();
		settle();
	} else flyTo(OPENING.p, OPENING.t, 2200, settle);
};
const closeWelcome = () => {
	if (intro.hidden) return;
	try {
		localStorage.setItem('dsf-welcomed', '1');
	} catch {
		// Storage can be blocked (private mode); the intro just shows again.
	}
	introDrift = false;
	intro.classList.add('out');
	setTimeout(
		() => {
			intro.hidden = true;
		},
		reduce ? 0 : 1400
	);
	flyTo(OVERVIEW.p, OVERVIEW.t, reduce ? 0 : 4200, () => {
		controls.enabled = true;
		document.body.classList.remove('intro-on');
	});
};
$('w-go').addEventListener('click', closeWelcome);
intro.addEventListener('keydown', (e) => {
	if (e.key === 'Tab') {
		e.preventDefault();
		$('w-go').focus();
	}
});
$('help-btn').addEventListener('click', () => {
	previewId = null;
	sticky = false;
	previewHome = null;
	hoverPin = null;
	openWelcome(false);
});
$('brand-btn').addEventListener('click', () => {
	closeMenus();
	if (mode === 'room') leaveRoom();
	else if (!focus) {
		previewId = null;
		previewHome = null;
		hoverPin = null;
		sticky = false;
		controls.enabled = false;
		flyTo(OVERVIEW.p, OVERVIEW.t, 1400, () => {
			controls.enabled = true;
		});
	}
});
{
	let seen = false;
	try {
		seen = localStorage.getItem('dsf-welcomed') === '1';
	} catch {
		// Storage can be blocked (private mode); the intro just shows again.
	}
	atOpening();
	if (!seen) openWelcome(true);
	else {
		document.body.classList.add('intro-on');
		controls.enabled = false;
		setTimeout(
			() =>
				flyTo(OVERVIEW.p, OVERVIEW.t, reduce ? 0 : 3200, () => {
					controls.enabled = true;
					document.body.classList.remove('intro-on');
				}),
			400
		);
	}
}
addEventListener('keydown', (e) => {
	if (e.key !== 'Escape') return;
	if (!welcome.hidden) {
		closeWelcome();
		return;
	}
	if (mode === 'city' && previewId) {
		endPreview(true);
		return;
	}
	if (![...document.querySelectorAll('.menu')].every((m) => m.hidden)) {
		closeMenus();
		return;
	}
	if (roomFocusItem) unfocusItem();
	else if (mode === 'room') leaveRoom();
});

let hoverItem = null;
const setHover = (it) => {
	if (hoverItem === it) return;
	const paint = (x, v) =>
		x &&
		x.g.traverse((o) => {
			if (!o.isMesh || !o.material || !o.material.emissive || o.material.isMeshBasicMaterial)
				return;
			const m = o.material;
			if (o.userData.e === undefined) o.userData.e = [m.emissive.getHex(), m.emissiveIntensity];
			if (v) {
				if (o.userData.e[0] === 0) {
					m.emissive.copy(C('#ffcf87'));
					m.emissiveIntensity = 0.22;
				} else m.emissiveIntensity = o.userData.e[1] + 0.35;
			} else {
				m.emissive.setHex(o.userData.e[0]);
				m.emissiveIntensity = o.userData.e[1];
			}
		});
	paint(hoverItem, false);
	hoverItem = it;
	paint(it, true);
};
const roomStep = (now) => {
	if (rTween) {
		const t = Math.min(1, (now - rTween.start) / rTween.dur),
			e = ease(t);
		roomCam.position.lerpVectors(rTween.p0, rTween.p1, e);
		roomControls.target.lerpVectors(rTween.t0, rTween.t1, e);
		if (t === 1) {
			const a = rTween.after;
			rTween = null;
			a && a();
		}
	}
	if (roomControls.enabled) roomControls.update();
	else roomCam.lookAt(roomControls.target);
	if (roomGroup && roomGroup.userData.leds && !reduce)
		roomGroup.userData.leds.forEach((l, i) => {
			l.visible = Math.sin(now * 0.004 + i * 1.7) > -0.6;
		});
};

let rotTween = null;
const rotate = (dir) => {
	if (focus) return;
	const off = camera.position.clone().sub(controls.target);
	const from = Math.atan2(off.x, off.z),
		to = Math.round((from + (dir * Math.PI) / 2) / (Math.PI / 2)) * (Math.PI / 2);
	if (reduce) {
		setAz(to);
		return;
	}
	rotTween = { from, to, start: performance.now(), dur: 900 };
};
const setAz = (az) => {
	const off = camera.position.clone().sub(controls.target),
		r = Math.hypot(off.x, off.z);
	camera.position.set(
		controls.target.x + Math.sin(az) * r,
		camera.position.y,
		controls.target.z + Math.cos(az) * r
	);
};

const ray = new THREE.Raycaster(),
	ptr = new THREE.Vector2();
let downAt = null;
renderer.domElement.addEventListener('pointerdown', (e) => {
	downAt = [e.clientX, e.clientY];
});
let dragging = false;
const endDrag = (id) => {
	if (!dragging) return;
	dragging = false;
	document.dispatchEvent(
		new PointerEvent('pointerup', { pointerId: id ?? 1, pointerType: 'mouse', bubbles: true })
	);
};
renderer.domElement.addEventListener('pointerdown', () => {
	dragging = true;
});
document.addEventListener(
	'pointerup',
	() => {
		dragging = false;
	},
	true
);
document.addEventListener(
	'pointermove',
	(e) => {
		if (dragging && e.pointerType === 'mouse' && e.buttons === 0) endDrag(e.pointerId);
	},
	true
);
addEventListener('blur', () => endDrag());
document.addEventListener('mouseleave', () => endDrag());
const pickRoom = (e) => {
	ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
	ray.setFromCamera(ptr, roomCam);
	const hit = ray.intersectObjects(
		roomItems.map((i) => i.g),
		true
	)[0];
	if (!hit) return null;
	let o = hit.object;
	while (o && !o.userData.item) o = o.parent;
	return o ? roomItems.find((i) => i.g === o) : null;
};
renderer.domElement.addEventListener('pointerup', (e) => {
	if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
	if (mode === 'room') {
		if (rTween) return;
		const it = pickRoom(e);
		if (it) focusItem(it);
		return;
	}
	if (focus) return;
	ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
	ray.setFromCamera(ptr, camera);
	const groups = CONTENT.filter(active)
		.map((c) => contentGroups.get(c.id).g)
		.concat(pins.filter((q) => active(q.c)).map((q) => q.pin));
	const hit = ray.intersectObjects(groups, true)[0];
	// First click focuses a building (same view as pointing at it in the rail); a second click on it goes inside.
	let o = hit && hit.object;
	while (o && !o.userData.content) o = o.parent;
	if (o) {
		const id = o.userData.content;
		if (previewId === id) {
			commit(id);
			return;
		}
		startPreview(id, true);
		const card = document.querySelector(`#r-places .r-item[data-id="${id}"]`);
		if (card) centerCard(card);
	} else if (previewId) endPreview(true);
});
renderer.domElement.addEventListener('pointermove', (e) => {
	const tip = $('tip');
	if (mode === 'room') {
		const it = e.pointerType === 'mouse' && !rTween ? pickRoom(e) : null;
		setHover(it);
		renderer.domElement.style.cursor = it ? 'pointer' : 'grab';
		if (it) {
			tip.textContent = it.data.title;
			tip.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 16}px)`;
			tip.classList.add('on');
		} else tip.classList.remove('on');
		return;
	}
	tip.classList.remove('on');
	if (focus || document.body.classList.contains('riding')) return;
	ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
	ray.setFromCamera(ptr, camera);
	const groups = CONTENT.filter(active)
		.map((c) => contentGroups.get(c.id).g)
		.concat(pins.filter((q) => active(q.c)).map((q) => q.pin));
	const hit = ray.intersectObjects(groups, true)[0];
	let o = hit && hit.object;
	while (o && !o.userData.content) o = o.parent;
	hoverPin = o ? o.userData.content : null;
	renderer.domElement.style.cursor = hoverPin ? 'pointer' : 'grab';
});

// While a building is focused, the arrow keys (or the arrow pad) hop to the nearest place in that direction on screen.
// Each hop is announced as a 'city:hop' event; app/ride.js counts them.
const DIRS = {
	ArrowLeft: [-1, 0, 'left'],
	ArrowRight: [1, 0, 'right'],
	ArrowUp: [0, 1, 'ahead'],
	ArrowDown: [0, -1, 'back']
};
const neighbor = (from, [dx, dy]) => {
	const c0 = CONTENT.find((q) => q.id === from),
		f = V(0, 0, 0);
	// Snap the view direction to the nearest compass axis: focused views look slightly north-west, and that tilt hid the Workshop.
	camera.getWorldDirection(f);
	f.y = 0;
	if (Math.abs(f.x) > Math.abs(f.z)) f.set(Math.sign(f.x), 0, 0);
	else f.set(0, 0, Math.sign(f.z));
	const r = V(-f.z, 0, f.x);
	let best = null,
		bestS = Infinity;
	CONTENT.filter(active).forEach((c) => {
		if (c.id === from) return;
		const d = V(c.x - c0.x, 0, c.z - c0.z),
			vx = d.dot(r),
			vy = d.dot(f);
		const along = vx * dx + vy * dy,
			across = Math.abs(vx * dy - vy * dx);
		if (along <= 0 || across > along * 1.5) return;
		const score = along + across * 2;
		if (score < bestS) {
			bestS = score;
			best = c.id;
		}
	});
	return best;
};
const canHop = () =>
	!!previewId &&
	mode === 'city' &&
	!focus &&
	!document.body.classList.contains('riding') &&
	!document.body.classList.contains('modal') &&
	!document.body.classList.contains('intro-on');
const hop = (key) => {
	if (!canHop()) return false;
	const to = neighbor(previewId, DIRS[key]);
	if (!to) return false;
	const card = document.querySelector(`#r-places .r-item[data-id="${to}"]`);
	startPreview(to, true);
	if (card && $('rail').contains(document.activeElement)) card.focus({ preventScroll: true });
	if (card) centerCard(card);
	$('live').textContent = CONTENT.find((q) => q.id === to).name;
	return true;
};
addEventListener('keydown', (e) => {
	if (!DIRS[e.key] || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
	if (hop(e.key)) e.preventDefault();
});
const hopPad = $('hop');
hopPad
	.querySelectorAll('[data-key]')
	.forEach((b) => b.addEventListener('click', () => hop(b.dataset.key)));
let padTick = 0;
const updatePad = () => {
	const on = canHop() && (sticky || isMobile());
	hopPad.classList.toggle('on', on);
	if (!on || padTick++ % 15) return;
	hopPad.querySelectorAll('[data-key]').forEach((b) => {
		const to = neighbor(previewId, DIRS[b.dataset.key]),
			c = to && CONTENT.find((q) => q.id === to);
		b.disabled = !c;
		b.setAttribute(
			'aria-label',
			c ? `Go ${DIRS[b.dataset.key][2]} to ${c.name}` : `Nothing ${DIRS[b.dataset.key][2]}`
		);
		b.title = c ? c.name : '';
	});
};

// Rides (app/ride.js) take over the city camera. ride.step runs each frame in place of the orbit controls.
const ride = { step: null, fov: 0 };
const lens = () => {
	camera.fov = ride.fov || (camera.aspect < 0.8 ? 34 : 24);
	camera.updateProjectionMatrix();
};
const beginRide = () => {
	clearTimeout(intentT);
	clearTimeout(leaveT);
	const back = previewHome
		? { p: previewHome.p.clone(), t: previewHome.t.clone() }
		: { p: camera.position.clone(), t: controls.target.clone() };
	previewId = null;
	previewHome = null;
	hoverPin = null;
	sticky = false;
	tween = null;
	rotTween = null;
	introDrift = false;
	controls.enabled = false;
	document.body.classList.add('riding');
	camera.near = 0.02;
	camera.updateProjectionMatrix();
	return back;
};
const stopRide = () => {
	ride.step = null;
	ride.fov = 0;
	document.body.classList.remove('riding');
	lens();
};
// Leave a ride: start from a close pose and fly out to a normal city view.
const endRide = (close, far) => {
	stopRide();
	camera.position.copy(close.p);
	controls.target.copy(close.t);
	camera.lookAt(close.t);
	flyTo(far.p, far.t, reduce ? 0 : 2200, () => {
		camera.near = 1;
		camera.updateProjectionMatrix();
		controls.enabled = true;
	});
};
// Pull up to a building and go in: coming back out returns to the view from before the ride.
const rideInto = (id, close, back) => {
	stopRide();
	camera.position.copy(close.p);
	controls.target.copy(close.t);
	camera.lookAt(close.t);
	enter(id);
	saved = { p: back.p.clone(), t: back.t.clone() };
};

const resize = () => {
	renderer.setSize(innerWidth, innerHeight);
	camera.aspect = innerWidth / innerHeight;
	lens();
	roomCam.aspect = camera.aspect;
	roomCam.fov = camera.aspect < 0.8 ? 44 : 30;
	roomCam.updateProjectionMatrix();
	if (composer) composer.setSize(innerWidth, innerHeight);
	fitOverview();
	const m = isMobile();
	controls.enablePan = !m;
	controls.enableZoom = !m;
	controls.minPolarAngle = m ? 0.84 : 0.72;
	controls.maxPolarAngle = m ? 0.84 : 0.98;
	roomControls.enableRotate = !m;
	roomControls.enableZoom = !m;
	roomControls.enablePan = false;
	document.body.classList.toggle('is-mobile', m);
};
addEventListener('resize', resize);
resize();

const proj = V(0, 0, 0);
const placeLabel = (el, p) => {
	proj.copy(p).project(camera);
	if (proj.z > 1) {
		el.style.display = 'none';
		return;
	}
	el.style.display = '';
	el.style.transform = `translate(${((proj.x + 1) / 2) * innerWidth}px, ${((1 - proj.y) / 2) * innerHeight}px) translate(-50%, -100%)`;
};
const clock = new THREE.Clock();
const vOff = { x: 0, y: 0 };
const loop = (now) => {
	const dt = Math.min(clock.getDelta(), 0.05);
	if (tween) {
		const t = Math.min(1, (now - tween.start) / tween.dur),
			e = ease(t);
		camera.position.lerpVectors(tween.p0, tween.p1, e);
		controls.target.lerpVectors(tween.t0, tween.t1, e);
		if (t === 1) {
			const a = tween.after;
			tween = null;
			a && a();
		}
	}
	if (rotTween) {
		const t = Math.min(1, (now - rotTween.start) / rotTween.dur);
		setAz(rotTween.from + (rotTween.to - rotTween.from) * ease(t));
		if (t === 1) rotTween = null;
	}
	if (openDoor) {
		const t = Math.min(1, (now - openDoor.start) / 900),
			e = ease(t);
		openDoor.k.hinge.rotation.y = -1.25 * e;
		openDoor.k.doorLight.intensity = 1.6 * e;
	}
	if (!reduce) {
		stepMovers(dt, canMove);
		updateBridges(dt);
		clouds.forEach((c, i) => {
			c.position.y += Math.sin(now * 0.0004 + i) * 0.002;
		});
	} else if (!loop.placed) {
		movers.forEach((m) => place(m, m.t));
		loop.placed = true;
	}
	if (!reduce) {
		const t = now * 0.001,
			pa = lakeGeo.attributes.position,
			arr = pa.array;
		for (let i = 0; i < arr.length; i += 3) {
			const x = lakeBase[i],
				z = lakeBase[i + 2];
			arr[i + 1] =
				Math.sin(x * 2.3 + t * 1.3) * 0.012 +
				Math.sin(z * 1.4 - t * 0.9) * 0.016 +
				Math.sin((x + z) * 3.1 + t * 2.1) * 0.006;
		}
		pa.needsUpdate = true;
		if ((frame = (frame + 1) % 2) === 0) lakeGeo.computeVertexNormals();
		lakeN.offset.x += dt * 0.012;
		lakeN.offset.y += dt * 0.007;
		riverN.offset.x -= dt * 0.04;
		foam.material.opacity = 0.4 + Math.sin(t * 1.7) * 0.18;
		boats.forEach((b, i) => {
			b.position.y = 0.03 + Math.sin(t * 1.4 + i) * 0.02;
			b.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.06;
			b.rotation.x = Math.sin(t * 0.9 + i) * 0.05;
		});
	}
	{
		const desk = innerWidth > 760,
			railEl = $('rail'),
			intro =
				document.body.classList.contains('intro-on') || document.body.classList.contains('riding');
		const wantX = intro ? 0 : desk ? -railEl.offsetWidth * 0.5 : 0,
			wantY = intro ? 0 : desk ? 0 : railEl.offsetHeight * 0.42;
		vOff.x += (wantX - vOff.x) * (reduce ? 1 : 0.06);
		vOff.y += (wantY - vOff.y) * (reduce ? 1 : 0.06);
		[camera, roomCam].forEach((cm) =>
			cm.setViewOffset(innerWidth, innerHeight, vOff.x, vOff.y, innerWidth, innerHeight)
		);
		if (!desk && railEl.offsetHeight !== vOff.sheet) {
			vOff.sheet = railEl.offsetHeight;
			document.body.style.setProperty('--sheet', vOff.sheet + 'px');
		}
		document
			.querySelectorAll('#r-places .r-item')
			.forEach((b) => b.classList.toggle('lit', hoverPin === b.dataset.id && mode === 'city'));
		roomItems.forEach(
			(it) =>
				it.railBtn &&
				it.railBtn.classList.toggle(
					'lit',
					(roomPreview === it || hoverItem === it) && mode === 'room'
				)
		);
	}
	if (mode === 'room') {
		roomStep(now);
		composer ? composer.render() : renderer.render(roomScene, roomCam);
		requestAnimationFrame(loop);
		return;
	}
	pins.forEach(({ c, pin, neon, bulbs, glowL, base, isNeon }) => {
		pin.visible = active(c);
		const hov = hoverPin === c.id && !focus,
			live = (hov || focus === c.id) && !reduce;
		let f = 1;
		// The theatre's sign stays steady until it's highlighted, so it doesn't read as the centerpiece.
		if (isNeon && live) {
			const r =
				Math.sin(now * 0.013 + pin.userData.phase * 7) +
				Math.sin(now * 0.0047 + pin.userData.phase * 3);
			if (r > 1.93) f = 0.3;
		}
		const v = (isNeon ? (hov ? 3.2 : 2.0) : hov ? base * 1.45 : base) * f;
		neon.color.setRGB(v, v, v);
		if (glowL) glowL.intensity = (hov ? 1.6 : 0.9) * f;
		const fl = contentGroups.get(c.id).g.userData.flag;
		if (fl && !reduce) fl.rotation.y = Math.sin(now * 0.002) * 0.25;
		const step = Math.floor(now / (hov ? 90 : 160));
		bulbs.forEach((bl, i) => {
			bl.material = !live || (step + Math.floor(i / 2)) % 3 !== 0 ? bulbOn : bulbOff;
		});
	});
	if (introDrift && !reduce && !tween) {
		const off = camera.position.clone().sub(controls.target),
			a = dt * 0.025,
			c0 = Math.cos(a),
			s0 = Math.sin(a);
		camera.position.set(
			controls.target.x + off.x * c0 - off.z * s0,
			camera.position.y,
			controls.target.z + off.x * s0 + off.z * c0
		);
	}
	if (ride.step) ride.step(dt, now);
	else if (controls.enabled) {
		controls.update();
		clampTarget();
	} else camera.lookAt(controls.target);
	updatePad();
	CONTENT.forEach((c) => {
		const k = contentGroups.get(c.id);
		if (!active(c)) {
			k.label.el.style.display = 'none';
			return;
		}
		placeLabel(k.label.el, k.signTop || k.top);
		k.label.el.classList.toggle('show', hoverPin === c.id && !focus && !previewId);
		k.label.el.classList.toggle('dim', !!focus);
	});
	{
		if (document.body.classList.contains('ui-map')) {
			const off = camera.position.clone().sub(controls.target);
			$('mm').setAttribute('transform', `rotate(${(Math.atan2(off.x, off.z) * 180) / Math.PI})`);
		}
	}
	composer ? composer.render() : renderer.render(scene, camera);
	requestAnimationFrame(loop);
};
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, parent) => {
	const e = document.createElementNS(NS, tag);
	Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
	parent.appendChild(e);
	return e;
};
const drawMinimap = () => {
	const g = $('mm');
	if (!g) return;
	g.replaceChildren();
	el('rect', { x: -12.7, y: -12.7, width: 25.4, height: 25.4, rx: 1.2, fill: '#cfc4ad' }, g);
	el('rect', { x: 7.3, y: -12.7, width: 5.4, height: 25.4, fill: '#7fb3c2' }, g);
	el('rect', { x: -12.6, y: -4.55, width: 19.9, height: 1.1, fill: '#7fb3c2' }, g);
	pads.forEach((q) =>
		el(
			'rect',
			{
				x: q.x0,
				y: q.z0,
				width: q.x1 - q.x0,
				height: q.z1 - q.z0,
				rx: 0.3,
				fill: q.kind === 'park' ? '#b9cfa8' : '#efe6d2'
			},
			g
		)
	);
	el(
		'path',
		{
			d: 'M -4 -11.2 L -4 3.5 L 4.2 3.5',
			fill: 'none',
			stroke: '#6b6150',
			'stroke-width': 0.35,
			'stroke-dasharray': '0.6 0.4'
		},
		g
	);
	el('rect', { x: -9.2, y: -9.8, width: 2.5, height: 2.5, fill: '#6b6150' }, g);
	el('rect', { x: -0.95, y: -11.15, width: 3.1, height: 3.1, fill: '#6b6150' }, g);
	CONTENT.forEach((c, i) => {
		const on = active(c),
			m = el('g', { transform: `translate(${c.x} ${c.z})`, style: on ? 'cursor:pointer' : '' }, g);
		el(
			'circle',
			{ r: 1.0, fill: on ? '#c9583e' : '#b3a993', stroke: '#fff', 'stroke-width': 0.2 },
			m
		);
		const t = el(
			'text',
			{
				'text-anchor': 'middle',
				'dominant-baseline': 'central',
				'font-size': 1.1,
				'font-weight': 700,
				fill: '#fff',
				'font-family': 'Instrument Sans, sans-serif'
			},
			m
		);
		t.textContent = String(i + 1);
		if (on) m.addEventListener('click', () => enter(c.id));
	});
	const n = el('g', {}, g);
	el(
		'text',
		{
			x: 10,
			y: -10.6,
			'text-anchor': 'middle',
			'font-size': 1.2,
			'font-weight': 700,
			fill: '#2a4f5c',
			'font-family': 'Instrument Sans, sans-serif'
		},
		n
	).textContent = 'Lake';
};
const setUI = (k) => {
	document.body.classList.remove('ui-sign', 'ui-map', 'ui-clay');
	document.body.classList.add('ui-' + k);
	document
		.querySelectorAll('[data-ui]')
		.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ui === k)));
};
document
	.querySelectorAll('[data-ui]')
	.forEach((b) => b.addEventListener('click', () => setUI(b.dataset.ui)));
const _applyState = applyState;
applyState = () => {
	_applyState();
	drawMinimap();
};
applyState();
requestAnimationFrame(loop);

export {
	lens,
	ride,
	beginRide,
	endRide,
	rideInto,
	hop,
	neighbor,
	sticky,
	bloom,
	isMobile,
	centerCard,
	steer,
	boxRect,
	itemRect,
	frame,
	controls,
	OVERVIEW,
	OV_DIR,
	OV_D,
	fitOverview,
	clampTarget,
	OPENING,
	introDrift,
	composer,
	renderPass,
	stageKey,
	fade,
	focus,
	tween,
	order,
	active,
	mkBtn,
	goContact,
	previewId,
	previewHome,
	intentT,
	leaveT,
	lastPtr,
	railItem,
	renderNav,
	PV,
	previewPose,
	startPreview,
	endPreview,
	commit,
	renderList,
	origColors,
	applyState,
	ease,
	flyTo,
	hoverPin,
	saved,
	openDoor,
	mode,
	roomId,
	roomN,
	roomFocusItem,
	roomScene,
	roomCam,
	roomControls,
	roomKey,
	roomGroup,
	roomItems,
	labels,
	buildRoom,
	rTween,
	screenRect,
	setRect,
	openScreenPage,
	closeScreenPage,
	sph,
	roomFly,
	roomHome,
	veil,
	pendingItem,
	goInside,
	enter,
	closeCard,
	roomPreview,
	roomLeaveT,
	itemPose,
	startRoomPreview,
	endRoomPreview,
	unfocusItem,
	focusItem,
	leaveRoom,
	closeMenus,
	intro,
	welcome,
	atOpening,
	openWelcome,
	closeWelcome,
	hoverItem,
	setHover,
	roomStep,
	rotTween,
	rotate,
	setAz,
	ray,
	ptr,
	downAt,
	dragging,
	endDrag,
	pickRoom,
	resize,
	proj,
	placeLabel,
	clock,
	vOff,
	loop,
	NS,
	el,
	drawMinimap,
	setUI,
	_applyState
};
