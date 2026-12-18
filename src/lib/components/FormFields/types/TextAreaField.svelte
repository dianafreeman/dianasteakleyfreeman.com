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
		border: 1px solid var(--paper-line);
		background: #fff;
		color: var(--paper-ink);
		font: var(--fs-lg) / 1.5 var(--font);
		resize: vertical;
	}
	textarea:focus {
		outline: 3px solid var(--paper-accent);
		outline-offset: 1px;
	}
	textarea[aria-invalid] {
		border-color: var(--paper-alert);
	}
</style>
