<script>
	import { S } from '../core/copy.js';
	import { act, ui } from '../run/state.svelte.js';
	import Icon from '$lib/components/Icon.svelte';

	// The ride easter egg's screens (run/rides/ runs the rides): the offer, the heads-up line
	// while riding and the stop card (the driving controls are the arrow pad, ui/HopPad.svelte). The
	// copy is `ride` in src/content/strings.json. The offer is a modal dialog: the browser keeps
	// focus in it, and gives it back where it was when the dialog closes. Escape declines, the
	// same as the link does (run/rides/offer.js fades it out first); a close the browser made on
	// its own (see ui/Intro.svelte) runs the same path.
	let ask = $state(),
		title = $state(),
		go = $state();
	$effect(() => {
		if (!ask) return;
		if (ui.ride.ask && !ask.open) {
			ask.showModal();
			title.focus({ preventScroll: true });
		} else if (!ui.ride.ask && ask.open) ask.close();
	});
	// At a station the stop card's button takes the focus, so Enter rides on. The slim card at a
	// door while driving doesn't: the keys are driving.
	$effect(() => {
		if (ui.ride.stop?.k) go.focus({ preventScroll: true });
	});
</script>

{#key ui.ride.askRun}
	<dialog
		class="ask"
		class:play={!!ui.ride.ask}
		class:out={ui.ride.ask === 'out'}
		id="ride-ask"
		bind:this={ask}
		aria-labelledby="ask-title"
		oncancel={(e) => {
			e.preventDefault();
			act.rideNo?.();
		}}
		onclose={() => ui.ride.ask === 'play' && act.rideNo?.()}
	>
		<div class="inner">
			<h2 id="ask-title" tabindex="-1" bind:this={title}>{S.ride.title}</h2>
			<div class="picks">
				<button type="button" class="pick" id="ask-car" onclick={() => act.rideCar?.()}
					><Icon name="car" size={38} stroke={1.5} /><b>{S.ride.car.label}</b><small
						>{S.ride.car.sub}</small
					></button
				>
				<button type="button" class="pick" id="ask-train" onclick={() => act.rideTrain?.()}
					><Icon name="train" size={38} stroke={1.5} /><b>{S.ride.train.label}</b><small
						>{S.ride.train.sub}</small
					></button
				>
			</div>
			<button type="button" class="link" id="ask-no" onclick={() => act.rideNo?.()}
				>{S.ride.decline}</button
			>
		</div>
	</dialog>
{/key}

<div class="hud" id="ride-hud" hidden={!ui.ride.hud}>
	<p class="hud-title">{ui.ride.hud?.title ?? ''}</p>
	<p class="hud-sub">{ui.ride.hud?.sub ?? ''}</p>
	<div class="hud-btns">
		{#if ui.ride.hud?.views}<button
				type="button"
				class="hud-btn"
				id="rh-view"
				onclick={() => act.rideView?.()}>{S.ride.changeView}</button
			>{/if}
		{#if ui.ride.hud?.exit}<button
				type="button"
				class="hud-btn"
				id="rh-exit"
				onclick={() => act.rideExit?.()}>{ui.ride.hud.exit}</button
			>{/if}
	</div>
</div>
<div
	class="stop"
	class:slim={!ui.ride.stop?.k}
	class:pedals={ui.ride.pedals}
	id="ride-stop"
	hidden={!ui.ride.stop}
>
	<p class="stop-k">{ui.ride.stop?.k ?? ''}</p>
	<h2 class="stop-name">{ui.ride.stop?.name ?? ''}</h2>
	<div class="stop-btns">
		<button type="button" class="enter" id="rs-go" bind:this={go} onclick={() => act.rideGo?.()}
			>{ui.ride.stop?.go ?? ''}</button
		>
		<button type="button" class="link" id="rs-off" onclick={() => act.rideOff?.()}
			>{ui.ride.stop?.off ?? ''}</button
		>
	</div>
</div>

<style>
	/* The offer: the same theatrical overlay as the welcome, lighter so the city stays in view. */
	.ask {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 24px;
		border: 0;
		background: none;
		color: var(--white);
		transition: opacity 0.6s ease;
	}
	.ask[open] {
		display: grid;
		place-items: center;
	}
	.ask::backdrop {
		background: radial-gradient(
			ellipse at 50% 50%,
			var(--overlay-0) 0%,
			var(--overlay-2) 70%,
			var(--overlay-4) 100%
		);
		transition: opacity 0.6s ease;
	}
	.ask.out,
	.ask.out::backdrop {
		opacity: 0;
		pointer-events: none;
	}
	.inner {
		max-width: 620px;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.ask h2 {
		margin: 0 0 30px;
		font: 600 clamp(28px, 4.2vw, 46px) / 1.1 var(--font);
		letter-spacing: -0.025em;
		outline: none;
		text-wrap: balance;
	}
	.picks {
		display: flex;
		gap: 14px;
		flex-wrap: wrap;
		justify-content: center;
		margin: 0 0 18px;
	}
	.pick {
		width: 220px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		padding: 22px 18px 20px;
		border-radius: 18px;
		border: 1px solid rgba(255, 255, 255, 0.3);
		background: rgba(255, 255, 255, 0.04);
		color: var(--white);
		font-family: inherit;
		cursor: pointer;
		transition:
			background var(--t-quick),
			border-color var(--t-quick);
	}
	.pick:hover,
	.pick:focus-visible {
		background: var(--fill-lit);
		border-color: rgba(255, 226, 180, 0.8);
		outline: none;
	}
	.pick :global(svg) {
		margin-bottom: 6px;
		color: var(--warm);
	}
	.pick b {
		font-size: 20px;
		font-weight: 600;
		letter-spacing: -0.01em;
	}
	.pick small {
		font-size: var(--fs-md);
		color: var(--white-dim);
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(html:not(.reduce)) .ask.play h2,
		:global(html:not(.reduce)) .ask.play .pick,
		:global(html:not(.reduce)) .ask.play .link {
			opacity: 0;
			animation: rise 1s var(--ease-out) forwards;
		}
		:global(html:not(.reduce)) .ask.play .pick:nth-child(1) {
			animation-delay: 0.35s;
		}
		:global(html:not(.reduce)) .ask.play .pick:nth-child(2) {
			animation-delay: 0.5s;
		}
		:global(html:not(.reduce)) .ask.play .link {
			animation-delay: 0.8s;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(10px);
			filter: blur(4px);
		}
		to {
			opacity: 1;
			transform: none;
			filter: none;
		}
	}
	@media (max-width: 760px) {
		.pick {
			width: min(100%, 300px);
			flex-direction: row;
			flex-wrap: wrap;
			text-align: left;
			gap: 2px 14px;
			padding: 16px 18px;
		}
		.pick :global(svg) {
			margin: 0;
			width: 32px;
			height: 32px;
		}
		.picks {
			flex-direction: column;
			align-items: center;
			width: 100%;
		}
	}

	/* The heads-up line while riding. */
	.hud {
		position: fixed;
		z-index: var(--z-ride);
		left: 28px;
		top: 24px;
		right: 28px;
		display: flex;
		align-items: flex-start;
		gap: 16px 24px;
		flex-wrap: wrap;
		color: var(--white);
		text-shadow: var(--text-shadow);
		pointer-events: none;
	}
	.hud[hidden] {
		display: none;
	}
	.hud-title {
		margin: 0;
		font: 600 26px/1.1 var(--font);
		letter-spacing: -0.02em;
	}
	.hud-sub {
		margin: 6px 0 0;
		font-size: var(--fs-md);
		color: var(--white-soft);
		flex-basis: 100%;
		order: 2;
	}
	.hud-btns {
		margin-left: auto;
		display: flex;
		gap: 8px;
		pointer-events: auto;
	}
	.hud-btn {
		border: 1px solid rgba(255, 255, 255, 0.4);
		background: rgba(14, 17, 34, 0.55);
		color: var(--white);
		font: 500 var(--fs-md) / 1 var(--font);
		padding: 0 16px;
		min-height: 40px;
		border-radius: 999px;
		cursor: pointer;
		text-shadow: none;
	}
	.hud-btn:hover {
		background: rgba(14, 17, 34, 0.8);
		border-color: var(--white);
	}

	/* The stop card: at a station, or at a door while driving (slim: the button alone). */
	.stop {
		position: fixed;
		z-index: var(--z-ride);
		left: 50%;
		bottom: 36px;
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		color: var(--white);
		padding: 22px 30px 18px;
		border-radius: 20px;
		background: rgba(12, 11, 20, 0.72);
		border: 1px solid rgba(255, 255, 255, 0.14);
		box-shadow: var(--shadow-deep);
		max-width: calc(100vw - 32px);
	}
	.stop[hidden] {
		display: none;
	}
	.stop.slim {
		padding: 0;
		background: none;
		border: 0;
		box-shadow: none;
	}
	.stop-k {
		margin: 0 0 4px;
		font-size: var(--fs-sm);
		font-weight: 600;
		color: var(--warm);
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	.stop-name {
		margin: 0 0 16px;
		font: 600 34px/1.05 var(--font-ui);
		letter-spacing: -0.02em;
	}
	.stop-btns {
		display: flex;
		gap: 6px 20px;
		align-items: center;
		flex-wrap: wrap;
		justify-content: center;
	}
	.stop.slim .stop-k,
	.stop.slim .stop-name,
	.stop.slim .link {
		display: none;
	}
	/* The pill and the quiet link, as in the welcome and the rail. */
	.enter {
		border: 1px solid rgba(255, 255, 255, 0.45);
		background: rgba(14, 17, 34, 0.55);
		color: var(--white);
		font: 500 16px/1 var(--font);
		padding: 0 26px;
		min-height: 50px;
		border-radius: 999px;
		cursor: pointer;
		letter-spacing: 0.01em;
		transition:
			background var(--t-quick),
			border-color var(--t-quick);
	}
	.enter:hover {
		background: rgba(255, 255, 255, 0.14);
		border-color: var(--white);
	}
	.link {
		background: none;
		border: 0;
		color: rgba(255, 255, 255, 0.84);
		font: 500 var(--fs-md) / 1 var(--font);
		padding: 10px 0;
		cursor: pointer;
		text-decoration: underline;
		text-underline-offset: 4px;
		text-decoration-color: rgba(255, 255, 255, 0.35);
	}
	.link:hover {
		color: var(--white);
		text-decoration-color: var(--white);
	}
	@media (max-width: 760px) {
		.hud {
			left: 18px;
			right: 18px;
			top: 16px;
		}
		.hud-title {
			font-size: 21px;
		}
		.hud-sub {
			font-size: var(--fs-sm);
		}
		.hud-btns {
			flex-basis: 100%;
			order: 3;
			margin: 2px 0 0;
		}
		.stop-name {
			font-size: 28px;
		}
		.stop {
			bottom: 28px;
			padding: 18px 20px 14px;
		}
		/* Above the arrow pad while it drives the car. */
		.stop.pedals {
			bottom: calc(260px + env(safe-area-inset-bottom));
		}
	}
</style>
