<script>
	import Icon from '../Icon.svelte';

	// The site's button on the reading surface: an ink pill, with an optional glyph
	// (components/Icon.svelte) before the words. `quiet` is the lighter one, outlined on paper.
	let {
		type = 'button',
		icon = null,
		disabled = false,
		quiet = false,
		onclick,
		children
	} = $props();
</script>

<button {type} {disabled} {onclick} class:quiet>
	{#if icon}<Icon name={icon} size={18} />{/if}
	{@render children?.()}
</button>

<style>
	button {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: 46px;
		padding: 0 24px;
		border-radius: 999px;
		border: 1px solid var(--paper-ink);
		background: var(--paper-ink);
		color: var(--paper);
		font: 600 var(--fs) / 1 var(--font);
		cursor: pointer;
		transition:
			background var(--t-quick),
			border-color var(--t-quick);
	}
	button:hover:not(:disabled) {
		background: var(--paper-accent);
		border-color: var(--paper-accent);
	}
	button.quiet {
		background: #fff;
		border-color: var(--paper-line);
		color: var(--paper-ink);
	}
	button.quiet:hover:not(:disabled) {
		background: #fff;
		border-color: var(--paper-ink);
	}
	button:focus-visible {
		outline: 3px solid var(--paper-accent);
		outline-offset: 2px;
	}
	button:disabled {
		opacity: 0.5;
		cursor: default;
	}
</style>
