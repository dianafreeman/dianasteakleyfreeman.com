<script>
	import { S } from '$lib/city/core/copy.js';
	import { SETTINGS, set, settings } from '$lib/settings.svelte.js';
	import ToggleSwitch from './Buttons/ToggleSwitch.svelte';

	// The visitor's settings as switches, from the one list in src/lib/settings.svelte.js: all of
	// them on the Configuration page, or the ones named in `only` where a page explains them. Each
	// is kept on this device; the line under a switch says so once it is set.
	let { only = null } = $props();
	const list = $derived(only ? SETTINGS.filter((s) => only.includes(s.key)) : SETTINGS);
	let touched = $state({});
	const isOn = (s) => (s.values ? settings[s.key] === s.values.on : !!settings[s.key]);
	const change = (s) => (on) => {
		set(s.key, s.values ? (on ? s.values.on : s.values.off) : on);
		touched[s.key] = true;
	};
	const status = (s) => {
		const copy = S.settings[s.key],
			v = settings[s.key];
		if (v == null) return copy.unanswered ?? '';
		const said = copy.states?.[v] ?? '';
		return s.values || touched[s.key] ? [said, S.settings.saved].filter(Boolean).join(' ') : '';
	};
</script>

<div class="settings">
	{#each list as s (s.key)}
		{@const copy = S.settings[s.key]}
		<div class="setting">
			<div class="row">
				<span class="label" id="setting-{s.key}">{copy.label}</span>
				<ToggleSwitch on={isOn(s)} labelledby="setting-{s.key}" onchange={change(s)} />
			</div>
			{#if copy.hint}<p class="hint">{copy.hint}</p>{/if}
			<p class="state" role="status">{status(s)}</p>
		</div>
	{/each}
</div>

<style>
	.settings {
		margin: 1.4em 0;
		display: flex;
		flex-direction: column;
		gap: 12px;
		font: 400 16px/1.5 var(--font);
		color: var(--paper-ink);
	}
	.setting {
		padding: 18px 22px;
		border-radius: 10px;
		background: var(--paper-box);
	}
	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}
	.label {
		font-weight: 700;
	}
	.hint {
		margin: 6px 0 0;
		color: var(--paper-soft);
	}
	.state {
		margin: 4px 0 0;
		min-height: 1.5em;
		font-size: var(--fs-md);
		color: var(--paper-soft);
	}
</style>
