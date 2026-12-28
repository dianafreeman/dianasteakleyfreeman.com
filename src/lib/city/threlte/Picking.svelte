<script>
	import { T } from '@threlte/core';
	import { useInteractivity } from '@threlte/extras';
	import { CONTENT, active } from '../content/places.js';
	import { H } from './handles.js';
	import { act, ui, world } from '../run/state.svelte.js';

	// What can be pointed at: each open place's building (its signs are part of it) in the city,
	// each item in a room. The objects stay where the city put them (attach={false}); this only
	// gives them pointer events. Only the nearest thing under the pointer counts
	// (stopPropagation). A room item may be more than one object (Feedback's booth and ballot box);
	// each answers for the item. run/preview.js and run/room.js decide what pointing and clicking do.
	const places = CONTENT.filter(active).map((c) => ({ id: c.id, o: H.places.get(c.id).g }));
	// A click that hits none of the places. Every place not under the pointer hears about a click
	// it missed, so one listener is enough, and it checks that nothing was hit.
	const hits = useInteractivity();
	const missed = (e) => hits.initialHits.length === 0 && act.missPlace?.(e);
	const objects = $derived(world.roomItems.flatMap((it) => it.groups.map((g) => ({ it, g }))));
</script>

{#if ui.mode === 'city'}
	{#each places as p, i (p.o.uuid)}
		<T
			is={p.o}
			attach={false}
			dispose={false}
			onclick={(e) => {
				e.stopPropagation();
				act.pickPlace?.(p.id);
			}}
			onpointerenter={(e) => {
				e.stopPropagation();
				act.pointPlace?.(p.id);
			}}
			onpointerleave={() => act.leavePlace?.(p.id)}
			onpointermissed={i === 0 ? missed : undefined}
		/>
	{/each}
{:else}
	{#each objects as { it, g } (g.uuid)}
		<T
			is={g}
			attach={false}
			dispose={false}
			onclick={(e) => {
				e.stopPropagation();
				act.pickItem?.(it);
			}}
			onpointermove={(e) => {
				e.stopPropagation();
				act.pointItem?.(it, e.nativeEvent);
			}}
			onpointerleave={() => act.leaveItem?.(it)}
		/>
	{/each}
{/if}
