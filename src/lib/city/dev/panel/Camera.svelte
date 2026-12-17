<script>
	import { city, room } from '../../camera/cameras.js';
	import { commit, startPreview, toOverview } from '../../run/preview.js';
	import { leaveRoom } from '../../run/enter.js';
	import { replayIntro } from '../../run/welcome.js';
	import { CONTENT, active } from '../../content/places.js';
	import { ui } from '../../run/state.svelte.js';
	import { reduce } from '../../core/env.js';
	import { reloadWith } from '../url.js';

	// Where the camera is (copyable as code), moves to any place or room, and reduced motion.
	const places = CONTENT.filter(active);
	let place = $state('home');
	const f = (v) => +v.toFixed(2);
	const read = () => {
		const inRoom = ui.mode === 'room',
			r = inRoom ? room : city,
			{ p, t } = r.pose();
		return {
			mode: inRoom ? 'room' : ui.riding ? 'ride' : 'city',
			p: [p.x, p.y, p.z].map(f),
			t: [t.x, t.y, t.z].map(f),
			az: f(r.cc.azimuthAngle),
			pol: f(r.cc.polarAngle),
			dist: f(r.cc.distance),
			free: r.enabled
		};
	};
	let cam = $state(read());
	$effect(() => {
		const t = setInterval(() => (cam = read()), 250);
		return () => clearInterval(t);
	});
	let copied = $state(false);
	const copy = async () => {
		const text = `{ p: V(${cam.p.join(', ')}), t: V(${cam.t.join(', ')}) }`;
		try {
			await navigator.clipboard.writeText(text);
			copied = true;
			setTimeout(() => (copied = false), 1500);
		} catch {
			prompt('Copy this pose:', text);
		}
	};
	const systemReduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
</script>

<dl>
	<dt>Camera</dt>
	<dd>{cam.mode}{cam.free ? ' · visitor has it' : ''}</dd>
	<dt>Position</dt>
	<dd>{cam.p.join(', ')}</dd>
	<dt>Looking at</dt>
	<dd>{cam.t.join(', ')}</dd>
	<dt>Turn · tilt · distance</dt>
	<dd>{cam.az} · {cam.pol} · {cam.dist}</dd>
</dl>
{#if cam.mode === 'ride'}<p class="dev-note">
		During a ride the ride moves the camera; this is the city view it returns to.
	</p>{/if}
<div class="dev-row">
	<button type="button" onclick={copy}>{copied ? 'Copied' : 'Copy pose'}</button>
	<button type="button" disabled={cam.mode !== 'city'} onclick={() => toOverview()}>Overview</button
	>
	<button type="button" disabled={cam.mode === 'ride'} onclick={() => replayIntro()}
		>Replay intro</button
	>
</div>

<label class="dev-pick"
	>Place
	<select bind:value={place}>
		{#each places as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
	</select></label
>
<div class="dev-row">
	<button type="button" disabled={cam.mode !== 'city'} onclick={() => startPreview(place, true)}
		>Look at</button
	>
	<button type="button" disabled={cam.mode !== 'city'} onclick={() => commit(place)}
		>Go inside</button
	>
	<button type="button" disabled={cam.mode !== 'room'} onclick={() => leaveRoom()}
		>Leave room</button
	>
</div>

<h4>Motion</h4>
<label class="dev-check"
	><input
		type="checkbox"
		checked={reduce}
		disabled={systemReduce}
		onchange={(e) => reloadWith('reduce', e.currentTarget.checked ? '' : null)}
	/>Reduced motion (reloads)</label
>
{#if systemReduce}<p class="dev-note">On in this device's settings.</p>{/if}
