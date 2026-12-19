<script>
	import { HTML } from '@threlte/extras';
	import { CONTENT, active } from '../content/places.js';
	import { H } from './handles.js';
	import { HIGHLIGHT } from '../look.js';
	import { act, ui, world } from '../run/state.svelte.js';

	// Each open place's name sign, anchored just above its building, as high as it rises while
	// pointed at (run/highlight.js), and kept in the labels layer (ui/CityUI.svelte, world.labels),
	// which steps aside behind the welcome and while riding. A sign shows while its place is
	// pointed at in the scene, and clicking it goes in. Only that sign follows the camera each
	// frame (autoRender); the others are placed once, out of sight.
	const places = CONTENT.filter(active).map((c) => {
		const k = H.places.get(c.id);
		return { c, at: [k.top.x, k.top.y + HIGHLIGHT.raise, k.top.z] };
	});
</script>

{#each places as { c, at } (c.id)}
	<HTML position={at} portal={world.labels} autoRender={ui.hoverPin === c.id}>
		<button
			type="button"
			class="sign"
			class:show={ui.hoverPin === c.id && !ui.focus && !ui.previewId}
			class:dim={!!ui.focus}
			tabindex="-1"
			aria-hidden="true"
			style:--c={c.sw}
			onclick={() => act.visit?.(c.id)}><b>{c.name}</b><small>{c.desc}</small></button
		>
	</HTML>
{/each}

<style>
	/* Placed by <HTML> at its anchor; the sign sits centered above it, with a point below. */
	.sign {
		position: absolute;
		left: 0;
		top: 0;
		translate: -50% -100%;
		transform-origin: 50% 100%;
		display: flex;
		flex-direction: column;
		line-height: 1.2;
		text-align: left;
		white-space: nowrap;
		padding: 8px 12px;
		border: 1px solid rgba(255, 255, 255, 0.18);
		border-radius: 12px;
		background: var(--dark);
		color: var(--white);
		font-family: inherit;
		box-shadow: 0 10px 24px rgba(4, 6, 18, 0.4);
		cursor: pointer;
		opacity: 0;
		pointer-events: none;
		transition: opacity var(--t-fast);
	}
	.sign.show {
		opacity: 1;
		pointer-events: auto;
	}
	.sign.dim {
		opacity: 0;
	}
	.sign::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: -6px;
		width: 12px;
		height: 12px;
		background: var(--dark);
		transform: translateX(-50%) rotate(45deg);
		border-right: 1px solid rgba(255, 255, 255, 0.18);
		border-bottom: 1px solid rgba(255, 255, 255, 0.18);
	}
	.sign b {
		font-family: var(--font-ui);
		font-size: var(--fs-sm);
	}
	.sign small {
		font-size: var(--fs-xs);
		color: var(--white-dim);
	}
</style>
