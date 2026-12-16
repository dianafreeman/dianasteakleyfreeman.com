<script>
	import { GROUPS, PRESETS, applyPreset, save, reset, copyText } from '../look.js';

	// The city's lighting, glow, surfaces and filters, and whole-look presets (dev/look.js).
	const CONTROLS = GROUPS.flatMap(([, list]) => list);
	const current = () => Object.fromEntries(CONTROLS.map((c) => [c.id, c.get()]));
	let v = $state(current());
	const set = (c, value) => {
		c.set(value);
		v[c.id] = value;
		save();
	};
	let copied = $state(false);
	const copy = async () => {
		const text = copyText();
		try {
			await navigator.clipboard.writeText(text);
			copied = true;
			setTimeout(() => (copied = false), 1500);
		} catch {
			prompt('Copy these values:', text);
		}
	};
</script>

<label class="field"
	><span>Preset</span>
	<select
		value=""
		onchange={(e) => {
			applyPreset(e.currentTarget.value);
			v = current();
			e.currentTarget.value = '';
		}}
	>
		<option value="" disabled>Apply a look…</option>
		{#each Object.keys(PRESETS) as p (p)}<option value={p}>{p}</option>{/each}
	</select></label
>
{#each GROUPS as [title, list] (title)}
	<h4>{title}</h4>
	{#each list as c (c.id)}
		<label class="field"
			><span>{c.label}</span>
			{#if c.color}
				<input type="color" value={v[c.id]} oninput={(e) => set(c, e.currentTarget.value)} />
			{:else if c.options}
				<select value={v[c.id]} onchange={(e) => set(c, e.currentTarget.value)}>
					{#each c.options as o (o)}<option value={o}>{o}</option>{/each}
				</select>
			{:else}
				<input
					type="range"
					min={c.min}
					max={c.max}
					step="0.01"
					value={v[c.id]}
					oninput={(e) => set(c, Number(e.currentTarget.value))}
				/><output>{Number(v[c.id]).toFixed(2)}</output>
			{/if}</label
		>
	{/each}
{/each}
<div class="dev-row">
	<button type="button" onclick={copy}>{copied ? 'Copied' : 'Copy values'}</button>
	<button
		type="button"
		onclick={() => {
			reset();
			v = current();
		}}>Reset</button
	>
</div>

<style>
	.field {
		display: grid;
		grid-template-columns: 1fr 100px 36px;
		align-items: center;
		gap: 6px;
		margin: 3px 0;
	}
	input[type='range'] {
		width: 100%;
	}
	input[type='color'] {
		grid-column: 3;
		width: 36px;
		height: 20px;
		border: 0;
		padding: 0;
		background: none;
	}
	select {
		grid-column: 2 / 4;
	}
	output {
		text-align: right;
		font-variant-numeric: tabular-nums;
		opacity: 0.8;
	}
</style>
