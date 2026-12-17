<script>
	import Icon from '../Icon.svelte';

	// The site's button: a pill, with an optional glyph (components/Icon.svelte) before the words.
	let { type = 'button', icon = null, disabled = false, onclick, children } = $props();
</script>

<button {type} {disabled} {onclick}>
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
		border: 1px solid rgba(255, 255, 255, 0.45);
		background: rgba(255, 255, 255, 0.06);
		color: var(--page-ink);
		font: 500 16px/1 var(--font);
		cursor: pointer;
		transition:
			background var(--t-quick),
			border-color var(--t-quick);
	}
	button:hover:not(:disabled) {
		background: rgba(255, 255, 255, 0.14);
		border-color: var(--white);
	}
	button:disabled {
		opacity: 0.5;
		cursor: default;
	}
</style>
