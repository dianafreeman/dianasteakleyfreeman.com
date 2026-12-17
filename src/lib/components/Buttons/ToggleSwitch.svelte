<script>
	// An on/off switch. The caller names it (labelledby: the id of its label) and gets the new
	// value from onchange; it never changes itself.
	let { on = false, labelledby, onchange } = $props();
</script>

<button
	type="button"
	role="switch"
	aria-checked={on}
	aria-labelledby={labelledby}
	class="switch"
	class:on
	onclick={() => onchange?.(!on)}
>
	<span class="knob" aria-hidden="true"></span>
</button>

<style>
	.switch {
		--w: 48px;
		--h: 28px;
		--pad: 3px;
		flex: none;
		position: relative;
		width: var(--w);
		height: var(--h);
		padding: 0;
		border-radius: 999px;
		border: 1px solid var(--hairline);
		background: var(--fill);
		cursor: pointer;
		transition:
			background var(--t-quick),
			border-color var(--t-quick);
	}
	.switch.on {
		background: var(--warm-fill);
		border-color: var(--warm);
	}
	.knob {
		position: absolute;
		top: var(--pad);
		left: var(--pad);
		width: calc(var(--h) - 2 * var(--pad) - 2px);
		height: calc(var(--h) - 2 * var(--pad) - 2px);
		border-radius: 50%;
		background: var(--white-dim);
		transition:
			transform var(--t-quick) var(--ease-out),
			background var(--t-quick);
	}
	.switch.on .knob {
		transform: translateX(calc(var(--w) - var(--h)));
		background: var(--warm);
		box-shadow: 0 0 8px var(--warm-glow);
	}
	:global(html.reduce) .knob,
	:global(html.reduce) .switch {
		transition: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.knob,
		.switch {
			transition: none;
		}
	}
</style>
