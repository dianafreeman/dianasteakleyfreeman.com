<script>
	let { id, label, required = false, value = $bindable(false) } = $props();
</script>

<label>
	<input type="checkbox" {id} name={id} {required} bind:checked={value} />
	{label}
</label>

<style>
	label {
		display: flex;
		align-items: center;
		gap: 10px;
		font: 500 var(--fs) / 1.4 var(--font);
		color: var(--paper-ink);
		cursor: pointer;
	}
	input {
		width: 20px;
		height: 20px;
		margin: 0;
		accent-color: var(--paper-accent);
	}
</style>
