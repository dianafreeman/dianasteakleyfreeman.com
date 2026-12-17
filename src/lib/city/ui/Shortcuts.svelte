<script>
	import { act, ui } from '../run/state.svelte.js';
	import { S } from '../core/copy.js';
	import { SETTINGS_URL, settings } from '$lib/settings.svelte.js';
	import Icon from '$lib/components/Icon.svelte';

	// Quick buttons in the top-right corner. The steering wheel shows once the visitor has driven
	// (run/rides/offer.js), so the drive can be started again without waiting for the offer. The
	// settings button shows once a setting has been changed (src/lib/settings.svelte.js) and leads
	// to the Configuration page at City Hall.
	const show = $derived(
		ui.mode === 'city' && !ui.riding && !ui.introOn && !ui.focus && !ui.ride.ask
	);
</script>

<div class="shortcuts" class:on={show} role="group" aria-label={S.nav.shortcuts}>
	{#if ui.ride.unlocked}<button
			type="button"
			class="sc"
			id="sc-drive"
			aria-label={S.ride.car.label}
			title={S.ride.car.label}
			onclick={() => act.drive?.()}><Icon name="wheel" size={22} /></button
		>{/if}
	{#if settings.touched}<a
			href={SETTINGS_URL}
			class="sc"
			id="sc-settings"
			aria-label={S.nav.settings}
			title={S.nav.settings}><Icon name="settings" size={22} /></a
		>{/if}
</div>

<style>
	/* Styled like the arrow pad (ui/HopPad.svelte). */
	.shortcuts {
		position: fixed;
		z-index: var(--z-pad);
		top: 16px;
		right: 16px;
		display: flex;
		gap: 8px;
		opacity: 0;
		visibility: hidden;
		transition:
			opacity var(--t-soft) ease,
			visibility 0s linear var(--t-soft);
	}
	.shortcuts.on {
		opacity: 1;
		visibility: visible;
		transition: opacity var(--t-soft) ease;
	}
	.sc {
		width: 44px;
		height: 44px;
		border-radius: 12px;
		border: 1px solid var(--hairline);
		background: var(--dark-soft);
		color: var(--white);
		display: grid;
		place-items: center;
		cursor: pointer;
		box-shadow: var(--shadow);
		transition:
			background 0.2s,
			border-color 0.2s;
	}
	.sc:hover {
		background: var(--dark-firm);
		border-color: var(--warm-line);
	}
	@media (max-width: 760px) {
		.shortcuts {
			top: 12px;
			right: 12px;
		}
		.sc {
			width: 40px;
			height: 40px;
		}
	}
</style>
