<script>
	import { HTML } from '@threlte/extras';
	import { CONTENT, active } from '../content/places.js';
	import { contentGroups } from '../buildings/build.js';
	import { act, ui } from './state.svelte.js';

	// Each open place's name sign, anchored just above its building (or its rooftop sign) and kept
	// in #labels (ui/CityUI.svelte), which hides them inside a room and behind the welcome. A sign
	// shows while its place is pointed at in the scene, and clicking it goes in. Only that sign
	// follows the camera each frame (autoRender); the others are placed once, out of sight.
	const into = document.getElementById('labels');
	const places = CONTENT.filter(active).map((c) => {
		const k = contentGroups.get(c.id);
		return { c, at: (k.signTop || k.top).toArray() };
	});
</script>

{#each places as { c, at } (c.id)}
	<HTML position={at} portal={into} autoRender={ui.hoverPin === c.id}>
		<button
			type="button"
			class="sign"
			class:show={ui.hoverPin === c.id && !ui.focus && !ui.previewId}
			class:dim={!!ui.focus}
			tabindex="-1"
			aria-hidden="true"
			style:--c={c.sw}
			onclick={() => act.enter?.(c.id)}><b>{c.name}</b><small>{c.desc}</small></button
		>
	</HTML>
{/each}
