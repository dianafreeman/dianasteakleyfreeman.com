<script>
	// One picture with its caption. From data (src, alt, caption) or with the picture as markup
	// inside (an <enhanced:img>, say), captioned the same way.
	let { src = null, alt = '', caption = null, children } = $props();
</script>

<figure class="figure">
	{#if src}<img {src} {alt} loading="lazy" />{:else}{@render children?.()}{/if}
	{#if caption}<figcaption>{caption}</figcaption>{/if}
</figure>

<style>
	.figure {
		margin: 2em 0;
	}
	.figure :global(img),
	.figure :global(picture) {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 6px;
		background: #e9e3d8;
	}
	figcaption {
		margin-top: 10px;
		font: 500 var(--fs-md) / 1.45 var(--font);
		color: var(--paper-soft);
	}
</style>
