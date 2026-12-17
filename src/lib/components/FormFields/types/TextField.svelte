<script>
	let { id, type = 'text', required = false, invalid = false, value = $bindable('') } = $props();
</script>

<input {id} name={id} {type} {required} aria-invalid={invalid || undefined} bind:value />

<style>
	input {
		width: 100%;
		padding: 12px 14px;
		border-radius: 8px;
		border: 1px solid var(--page-line);
		background: rgba(232, 236, 247, 0.05);
		color: var(--page-ink);
		font: var(--fs) / 1.4 var(--font);
	}
	input[aria-invalid] {
		border-color: var(--warm);
	}
</style>
