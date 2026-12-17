<script>
	import { act, ui } from '../app/state.svelte.js';
	import RIDE from '../content/ride.json';

	// Quick buttons in the top-right corner. The steering wheel shows once the visitor has driven
	// (app/ride.js), so the drive can be started again without waiting for the offer.
	const show = $derived(
		ui.mode === 'city' && !ui.riding && !ui.introOn && !ui.focus && !ui.ride.ask
	);
</script>

<div class="shortcuts" class:on={show} role="group" aria-label="Shortcuts">
	{#if ui.ride.unlocked}<button
			type="button"
			id="sc-drive"
			aria-label={RIDE.car.label}
			title={RIDE.car.label}
			onclick={() => act.drive?.()}
			><svg viewBox="0 0 24 24" aria-hidden="true"
				><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2" /><path
					d="M3.2 10.6 10 12M20.8 10.6 14 12M12 14v7"
				/></svg
			></button
		>{/if}
</div>
