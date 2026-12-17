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
		color: var(--page-ink);
		cursor: pointer;
	}
	input {
		width: 20px;
		height: 20px;
		margin: 0;
		accent-color: var(--warm);
	}
</style>
