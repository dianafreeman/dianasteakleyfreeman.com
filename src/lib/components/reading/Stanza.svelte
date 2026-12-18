<script>
	// Lines set off from the prose, each on its own: verse, or a closing refrain. From data
	// (lines) or from markup inside, with <br> between the lines.
	let { lines = null, children } = $props();
</script>

<p class="stanza">
	{#if lines}
		{#each lines as l, i (i)}{#if i}<br />{/if}{l}{/each}
	{:else}
		{@render children?.()}
	{/if}
</p>

<style>
	.stanza {
		margin: 2em 0;
		padding: 0.2em 0 0.2em 1.2em;
		border-left: 3px solid var(--paper-accent);
		font: italic 400 23px/1.55 var(--font-serif);
	}
	@media (max-width: 760px) {
		.stanza {
			font-size: 21px;
		}
	}
</style>
