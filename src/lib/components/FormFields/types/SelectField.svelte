<script>
	// options: [{ value, label }].
	let { id, options = [], required = false, invalid = false, value = $bindable('') } = $props();
</script>

<select {id} name={id} {required} aria-invalid={invalid || undefined} bind:value>
	{#each options as opt (opt.value)}
		<option value={opt.value}>{opt.label}</option>
	{/each}
</select>

<style>
	select {
		width: 100%;
		padding: 12px 14px;
		border-radius: 8px;
		border: 1px solid var(--paper-line);
		background: #fff;
		color: var(--paper-ink);
		font: var(--fs-lg) / 1.4 var(--font);
	}
	select:focus {
		outline: 3px solid var(--paper-accent);
		outline-offset: 1px;
	}
	select[aria-invalid] {
		border-color: var(--paper-alert);
	}
</style>
