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
		border: 1px solid var(--page-line);
		background: rgba(232, 236, 247, 0.05);
		color: var(--page-ink);
		font: var(--fs) / 1.4 var(--font);
	}
	select[aria-invalid] {
		border-color: var(--warm);
	}
	option {
		color: var(--ink);
	}
</style>
