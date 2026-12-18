<script>
	let { id, type = 'text', required = false, invalid = false, value = $bindable('') } = $props();
</script>

<input {id} name={id} {type} {required} aria-invalid={invalid || undefined} bind:value />

<style>
	input {
		width: 100%;
		padding: 12px 14px;
		border-radius: 8px;
		border: 1px solid var(--paper-line);
		background: #fff;
		color: var(--paper-ink);
		font: var(--fs-lg) / 1.4 var(--font);
	}
	input:focus {
		outline: 3px solid var(--paper-accent);
		outline-offset: 1px;
	}
	input[aria-invalid] {
		border-color: var(--paper-alert);
	}
</style>
