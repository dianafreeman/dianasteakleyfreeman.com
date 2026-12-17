<script>
	import { T } from '@threlte/core';
	import { interactivity } from '@threlte/extras';
	import { camera } from '../core/renderer.js';
	import { roomCam } from '../camera/cameras.js';
	import { ui } from '../run/state.svelte.js';
	import World from './World.svelte';
	import Labels from './Labels.svelte';
	import Picking from './Picking.svelte';

	// ?troika tries the places' name plaques as troika text (threlte/Signs.svelte), a trial that
	// loads only with the flag.
	let Signs = $state(null);
	if (new URLSearchParams(location.search).has('troika'))
		import('./Signs.svelte').then((m) => (Signs = m.default));

	// What lives in Threlte's tree once the city has loaded (threlte/CityFrames.svelte mounts it).
	// The camera being drawn (the city's, or the room's) is Threlte's default camera, so the
	// labels (<HTML>) project with it. `manual` keeps Threlte from resizing it: camera/cameras.js
	// does that, with the view offset for the rail.
	const active = $derived(ui.mode === 'room' ? roomCam : camera);

	// Pointer events on the city's objects (threlte/Picking.svelte). The ray goes from the camera being
	// drawn through the pointer. A click counts if the pointer moved less than 5 px since it went
	// down; more than that is a drag that turns the camera.
	//
	// Every event casts a ray through every clickable object, down to their triangles. A moving
	// pointer only matters for hovering, which needs a mouse and is ignored while riding or on the
	// way through a door, so other moves, and the wheel, cast none. On a phone that would be one
	// ray per touch move while dragging the camera.
	const hovers = () => !ui.riding && (ui.mode === 'room' || !ui.focus);
	interactivity({
		clickDistanceThreshold: 5,
		compute: (e, state) => {
			state.enabled.set(
				e.type !== 'wheel' && (e.type !== 'pointermove' || (e.pointerType === 'mouse' && hovers()))
			);
			state.pointer.update((p) =>
				p.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
			);
			state.raycaster.setFromCamera(state.pointer.current, active);
		}
	});
</script>

<T is={active} makeDefault manual attach={false} dispose={false} />
<World />
<Labels />
<Picking />
{#if Signs}<Signs />{/if}
