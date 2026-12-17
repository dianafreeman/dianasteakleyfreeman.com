<script>
	import { T } from '@threlte/core';
	import { useInteractivity } from '@threlte/extras';
	import { CONTENT, active } from '../content/places.js';
	import { contentGroups } from '../buildings/build.js';
	import { pins } from '../buildings/signs.js';
	import { act, ui, world } from './state.svelte.js';

	// What can be pointed at: each open place (its building and its rooftop sign) in the city, each
	// item in a room. The objects stay where the city put them (attach={false}); this only gives
	// them pointer events. Only the nearest thing under the pointer counts (stopPropagation).
	// app/experience.js decides what pointing and clicking do.
	const places = [
		...CONTENT.filter(active).map((c) => ({ id: c.id, o: contentGroups.get(c.id).g })),
		...pins.filter((q) => active(q.c)).map((q) => ({ id: q.c.id, o: q.pin }))
	];
	// A click that hits none of the places. Every place not under the pointer hears about a click
	// it missed, so one listener is enough, and it checks that nothing was hit.
	const hits = useInteractivity();
	const missed = (e) => hits.initialHits.length === 0 && act.missPlace?.(e);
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
	{#each world.roomItems as it (it.g.uuid)}
		<T
			is={it.g}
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
