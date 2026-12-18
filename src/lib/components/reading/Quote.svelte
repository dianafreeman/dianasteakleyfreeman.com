<script>
	// A pull quote, with who said it. From data (text, cite) or from markup inside.
	let { text = null, cite = null, children } = $props();
</script>

<blockquote class="quote">
	{#if text}<p>{text}</p>{:else}{@render children?.()}{/if}
	{#if cite}<cite>{cite}</cite>{/if}
</blockquote>

<style>
	.quote {
		margin: 2em 0;
		padding: 0;
		border: 0;
		font: italic 400 26px/1.4 var(--font-serif);
	}
	.quote :global(p) {
		margin: 0;
	}
	cite {
		display: block;
		margin-top: 8px;
		font: 600 var(--fs-md) / 1.3 var(--font);
		font-style: normal;
		color: var(--paper-soft);
	}
</style>
