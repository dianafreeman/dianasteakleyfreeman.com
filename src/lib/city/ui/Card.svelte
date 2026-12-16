<script>
	import { act, ui } from '../app/state.svelte.js';

	// On a wide screen, an item that isn't a screen opens as this card beside it. The text stays
	// while the card slides away.
	let last = $state({ kind: '', title: '', desc: '', note: '' });
	$effect(() => {
		if (ui.card) last = ui.card;
	});
</script>

<aside id="card" aria-labelledby="c-title" class:open={!!ui.card} inert={!ui.card}>
	<p class="k" id="c-kind">{last.kind}</p>
	<h2 id="c-title" tabindex="-1">{last.title}</h2>
	<p id="c-desc" style="margin:0 0 12px">{last.desc}</p>
	<p class="note" style="margin:0 0 14px" id="c-note">{last.note}</p>
	<button type="button" class="btn" id="c-back" onclick={() => act.unfocusItem?.()}
		>Back to the room</button
	>
</aside>
