<script>
	// A list of points, numbered in the accent, each with a bold lead-in. From data (items:
	// { lead, text }) or from markup inside: <Points><li><strong>Lead.</strong> Text</li></Points>.
	let { items = null, children } = $props();
</script>

<ol class="points">
	{#if items}
		{#each items as it, i (i)}
			<li>
				{#if it.lead}<strong>{it.lead}</strong>{/if}
				{it.text}
			</li>
		{/each}
	{:else}
		{@render children?.()}
	{/if}
</ol>

<style>
	.points {
		counter-reset: pt;
		list-style: none;
		margin: 1.6em 0;
		padding: 0;
		font: 400 20px/1.65 var(--font-serif);
	}
	.points :global(li) {
		counter-increment: pt;
		position: relative;
		margin: 0 0 1.2em;
		padding: 0 0 0 3.2rem;
	}
	.points :global(li::before) {
		content: counter(pt);
		position: absolute;
		left: 0;
		top: 0.05em;
		font: 600 30px/1 var(--font-title);
		color: var(--paper-accent);
	}
	.points :global(strong) {
		font-weight: 600;
	}
	@media (max-width: 760px) {
		.points {
			font-size: 19px;
		}
	}
</style>
