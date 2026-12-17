<script>
	import RIDE from '../content/ride.json';
	import { act, ui } from '../app/state.svelte.js';

	// The ride easter egg's screens (app/ride.js runs the rides): the offer, the heads-up line
	// while riding, the stop card, and the pedals on touch screens. The copy is in
	// src/lib/city/content/ride.json.
	let car = $state(),
		train = $state(),
		no = $state();
	let down = $state({});
	const pedal = (k, on) => (e) => {
		down[k] = on;
		act.pedal?.(k, on);
		if (on)
			try {
				e.currentTarget.setPointerCapture(e.pointerId);
			} catch {
				// Capture is a nicety; the pedal still works without it.
			}
		e.preventDefault();
	};
	const PEDALS = [
		[
			'pd-steer',
			[
				['left', 'M15 5l-7 7 7 7'],
				['right', 'M9 5l7 7-7 7']
			]
		],
		[
			'pd-go',
			[
				['back', 'M12 5v14M6 13l6 6 6-6'],
				['gas', 'M12 19V5M6 11l6-6 6 6']
			]
		]
	];
</script>

{#key ui.ride.askRun}
	<div
		class="ask"
		class:play={!!ui.ride.ask}
		class:out={ui.ride.ask === 'out'}
		id="ride-ask"
		role="dialog"
		tabindex="-1"
		aria-modal="true"
		aria-labelledby="ask-title"
		hidden={!ui.ride.ask}
		onkeydown={(e) => {
			if (e.key !== 'Tab') return;
			const stops = [car, train, no],
				i = stops.indexOf(document.activeElement);
			e.preventDefault();
			stops[(i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
		}}
	>
		<div class="ask-inner">
			<h2 id="ask-title" tabindex="-1">{RIDE.title}</h2>
			<div class="ask-picks">
				<button
					type="button"
					class="ask-pick"
					id="ask-car"
					bind:this={car}
					onclick={() => act.rideCar?.()}
					><svg viewBox="0 0 24 24" aria-hidden="true"
						><path
							d="M5 16h14M3.5 16v-3.2l2.2-4.3A2 2 0 0 1 7.5 7.4h9a2 2 0 0 1 1.8 1.1l2.2 4.3V16M3.5 12.8h17"
						/><circle cx="7.5" cy="16.5" r="1.8" /><circle cx="16.5" cy="16.5" r="1.8" /></svg
					><b>{RIDE.car.label}</b><small>{RIDE.car.sub}</small></button
				>
				<button
					type="button"
					class="ask-pick"
					id="ask-train"
					bind:this={train}
					onclick={() => act.rideTrain?.()}
					><svg viewBox="0 0 24 24" aria-hidden="true"
						><rect x="5" y="3.5" width="14" height="13" rx="3" /><path
							d="M5 10.5h14M9 20l-1.5 1.5M15 20l1.5 1.5M8.5 13.5h.01M15.5 13.5h.01"
						/></svg
					><b>{RIDE.train.label}</b><small>{RIDE.train.sub}</small></button
				>
			</div>
			<button type="button" class="r-link" id="ask-no" bind:this={no} onclick={() => act.rideNo?.()}
				>{RIDE.decline}</button
			>
		</div>
	</div>
{/key}

<div class="ride-hud" id="ride-hud" hidden={!ui.ride.hud}>
	<p class="rh-title" id="rh-title">{ui.ride.hud?.title ?? ''}</p>
	<p class="rh-sub" id="rh-sub">{ui.ride.hud?.sub ?? ''}</p>
	<div class="rh-btns">
		{#if ui.ride.hud?.views}<button
				type="button"
				class="rh-btn"
				id="rh-view"
				onclick={() => act.rideView?.()}>Change view</button
			>{/if}
		<button type="button" class="rh-btn" id="rh-exit" onclick={() => act.rideExit?.()}
			>{ui.ride.hud?.exit ?? ''}</button
		>
	</div>
</div>
<div class="ride-stop" class:slim={!ui.ride.stop?.k} id="ride-stop" hidden={!ui.ride.stop}>
	<p class="rs-k" id="rs-k">{ui.ride.stop?.k ?? ''}</p>
	<h2 class="rs-name" id="rs-name" tabindex="-1">{ui.ride.stop?.name ?? ''}</h2>
	<div class="rs-btns">
		<button type="button" class="enter" id="rs-go" onclick={() => act.rideGo?.()}
			>{ui.ride.stop?.go ?? ''}</button
		>
		<button type="button" class="r-link" id="rs-off" onclick={() => act.rideOff?.()}
			>{ui.ride.stop?.off ?? ''}</button
		>
	</div>
</div>
<div class="pedals" id="pedals" hidden={!ui.ride.pedals} aria-hidden="true">
	{#each PEDALS as [cls, pair] (cls)}
		<div class={cls}>
			{#each pair as [k, d] (k)}<button
					type="button"
					data-k={k}
					aria-label={k}
					class:down={down[k]}
					onpointerdown={pedal(k, true)}
					onpointerup={pedal(k, false)}
					onpointercancel={pedal(k, false)}
					onlostpointercapture={pedal(k, false)}
					oncontextmenu={(e) => e.preventDefault()}
					><svg viewBox="0 0 24 24" aria-hidden="true"><path {d} /></svg></button
				>{/each}
		</div>
	{/each}
</div>
