<script>
	let { id, required = false, invalid = false, value = $bindable('') } = $props();
</script>

<textarea {id} name={id} {required} aria-invalid={invalid || undefined} rows="7" bind:value
></textarea>

<style>
	textarea {
		width: 100%;
		min-height: 180px;
		padding: 12px 14px;
		border-radius: 8px;
		border: 1px solid var(--page-line);
		background: rgba(232, 236, 247, 0.05);
		color: var(--page-ink);
		font: var(--fs) / 1.5 var(--font);
		resize: vertical;
	}
	textarea[aria-invalid] {
		border-color: var(--warm);
	}
</style>
