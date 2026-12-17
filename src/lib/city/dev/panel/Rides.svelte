<script>
	import { finish, rideState } from '../../run/rides/ride.js';
	import { openAsk } from '../../run/rides/offer.js';
	import { startDrive } from '../../run/rides/drive.js';
	import { startTrain } from '../../run/rides/train.js';
	import { H } from '../../threlte/handles.js';
	import { CONTENT, active } from '../../content/places.js';
	import { ui } from '../../run/state.svelte.js';

	// Start a ride from any place, hurry the train along, and show or reset the ride offer (reset
	// also hides the steering wheel again).
	const places = CONTENT.filter(active);
	let from = $state('home');
	const read = () => {
		const c = rideState();
		return {
			mode: ui.mode,
			kind: c?.kind ?? null,
			view: c?.view ?? null,
			state: c?.state ?? null,
			wait: c?.wait ?? 0
		};
	};
	let now = $state(read());
	$effect(() => {
		const t = setInterval(() => (now = read()), 250);
		return () => clearInterval(t);
	});
	const riding = $derived(!!now.kind);
	const canStart = $derived(!riding && now.mode === 'city');
	// The train waits at each station; this ends the wait.
	const leaveNow = () => {
		const c = rideState();
		if (c?.state === 'dwell') c.wait = 0;
	};
	// Moves the train to just short of the next station, so it brakes into it.
	const nextStop = () => {
		const c = rideState();
		if (c?.state !== 'run') return;
		const lead = H.train[0];
		lead.t = Math.max(lead.t, c.target - 1);
		c.v = Math.min(c.v, Math.sqrt(1.8));
		c.snap = true;
	};
	const resetOffer = () => {
		try {
			sessionStorage.removeItem('dsf-ride-offered');
			localStorage.removeItem('dsf-drive-unlocked');
		} catch {
			// Storage blocked: the offer already repeats.
		}
		location.reload();
	};
</script>

<label class="dev-pick"
	>From
	<select bind:value={from}>
		{#each places as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
	</select></label
>
<div class="dev-row">
	<button type="button" disabled={!canStart} onclick={() => startTrain(from)}>Ride the L</button>
	<button type="button" disabled={!canStart} onclick={() => startDrive(from)}>Drive</button>
	<button type="button" disabled={!riding} onclick={() => finish()}>End ride</button>
</div>

<h4>Train</h4>
<dl>
	<dt>State</dt>
	<dd>
		{#if now.kind === 'train'}{now.state}{now.state === 'dwell'
				? ` (${Math.max(0, now.wait).toFixed(1)} s)`
				: ''} · {now.view}{:else if now.kind}driving · {now.view}{:else}not riding{/if}
	</dd>
</dl>
<div class="dev-row">
	<button type="button" disabled={now.state !== 'dwell'} onclick={leaveNow}>Leave station</button>
	<button type="button" disabled={now.state !== 'run'} onclick={nextStop}>Next stop</button>
</div>

<h4>Ride offer</h4>
<div class="dev-row">
	<button type="button" disabled={riding} onclick={() => openAsk()}>Show offer</button>
	<button type="button" onclick={resetOffer}>Reset (reloads)</button>
</div>
