<script>
	import { place } from '$lib/content';
	import Surface from '../Surface.svelte';
	import { backLabel } from '../where.js';

	// A page as Storybook shows it: the sheet over a stand-in for the blurred room, with the bar
	// as the page's (on the site reading/where.js makes it from the route; here it is made from
	// the room and the group the story names; a page served at the top level has the room as its
	// group, so no second crumb). The stories' decorator (stories/lib/components/
	// reading/). The phone layout shows with Storybook's viewport toolbar.
	let { room = 'library', group = null, children } = $props();
	const p = $derived(place(room) ?? place('library'));
	const crumb = $derived([
		{ label: p.where, href: '#' },
		...(group && group !== p.where ? [{ label: group }] : [])
	]);
	const close = $derived({ label: backLabel(p), href: '#' });
</script>

<div class="stage">
	<div class="room" aria-hidden="true"></div>
	<div class="page">
		<div class="scroll">
			<Surface accent={p.accent} {crumb} {close}>
				{@render children?.()}
			</Surface>
		</div>
	</div>
</div>

<style>
	.stage {
		position: fixed;
		inset: 0;
		overflow: hidden;
		background: #1a1512;
	}
	/* Lamplight on dark wood, out of focus: what a room looks like behind the veil. */
	.room {
		position: absolute;
		inset: -40px;
		background: radial-gradient(
				ellipse 30% 40% at 72% 38%,
				rgba(255, 214, 150, 0.9),
				transparent 70%
			),
			radial-gradient(ellipse 22% 30% at 18% 62%, rgba(255, 196, 120, 0.55), transparent 70%),
			radial-gradient(ellipse 50% 35% at 50% 95%, rgba(120, 80, 50, 0.9), transparent 70%),
			linear-gradient(180deg, #2a2320 0%, #3a2c24 55%, #1d1714 100%);
		filter: blur(14px) saturate(0.8);
	}
	.page {
		position: absolute;
		inset: 0;
		background: var(--paper-veil);
	}
	.scroll {
		position: absolute;
		inset: 0;
		overflow: auto;
	}
</style>
