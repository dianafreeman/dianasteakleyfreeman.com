<script>
	import { places } from '$lib/content';
	import { S } from '../core/copy.js';
	import { act, input, ui } from '../run/state.svelte.js';
	import { centerCard } from './cards.js';
	import { settle } from './mobile.js';

	// The rail: the places in the city or, inside, what is in the room. Every entry is a real link
	// to its page, so the rail works as plain navigation too; with the city running, following one
	// changes the address and run/route.js moves the city. Pointing at an entry (after a short
	// pause, so passing over doesn't count) or focusing it shows it. On a phone the rail is a
	// bottom sheet of cards, and the centered card drives the camera (ui/mobile.js); a first tap on
	// a card that isn't centered only brings it to the middle. The rail steps aside behind the
	// welcome and while riding.
	const NEON = '#f1e4cc';
	const list = places();

	let rail = $state(),
		title = $state(),
		w = $state(0),
		h = $state(0);
	$effect(() => {
		ui.rail = { w, h };
	});
	// Arriving in a room, the room's title takes the focus, unless a page is open (then the page
	// has it, ui/Page.svelte); closing the page gives it back to the title.
	$effect(() => {
		if (ui.mode === 'room' && !ui.page) title.focus({ preventScroll: true });
	});

	const intent = (show) => (e) => {
		if (e.pointerType !== 'mouse') return;
		clearTimeout(input.intentT);
		input.intentT = setTimeout(show, 170);
	};
	const cancel = () => clearTimeout(input.intentT);
	const peek = (show) => () => {
		if (input.lastPtr === 'mouse' || input.lastPtr === 'kb') show();
	};
	// On a phone, a tap on a card that isn't in the middle looks at its place instead of going in.
	const pickPlace = (c, e) => {
		if (input.lastPtr === 'touch' && ui.previewId !== c.id) {
			e.preventDefault();
			act.startPreview?.(c.id);
			centerCard(e.currentTarget);
			return;
		}
		clearTimeout(input.intentT);
	};
	const pickItem = (i, e) => {
		if (input.lastPtr === 'touch' && ui.roomPreview !== i) {
			e.preventDefault();
			act.startRoomPreview?.(i);
			centerCard(e.currentTarget);
			return;
		}
		clearTimeout(input.intentT);
	};
	const leave = () => {
		act.endPreview?.();
		act.endRoomPreview?.();
	};
</script>

{#snippet entry(id, label, desc, cta, lit, onclick, more = {}, href = null)}
	<svelte:element
		this={href ? 'a' : 'button'}
		type={href ? undefined : 'button'}
		{href}
		class="r-item"
		class:lit
		data-id={id}
		style:--neon={NEON}
		{onclick}
		{...more}
		><span class="r-bar" aria-hidden="true"></span><span class="r-label">{label}</span><span
			class="r-desc">{desc}</span
		>{#if cta}<span class="r-cta">{cta}<span aria-hidden="true"> →</span></span
			>{/if}</svelte:element
	>
{/snippet}

<aside
	class="rail"
	class:away={ui.introOn || ui.riding}
	id="rail"
	aria-label={S.nav.site}
	bind:this={rail}
	bind:offsetWidth={w}
	bind:offsetHeight={h}
	onpointerleave={(e) => e.pointerType === 'mouse' && leave()}
	onfocusout={(e) => !rail.contains(e.relatedTarget) && leave()}
>
	<div class="r-top">
		<a
			href="/"
			class="r-name"
			id="brand-btn"
			onclick={(e) => {
				if (!ui.booted) return;
				e.preventDefault();
				act.brand?.();
			}}>{S.identity.name}</a
		>
		<p class="r-role">{S.identity.role}</p>
		<p class="r-thru">{S.identity.throughline}</p>
	</div>
	<div class="r-mid">
		<nav id="r-city" aria-label={S.nav.places} hidden={ui.mode === 'room'}>
			<ul
				class="r-list"
				id="r-places"
				tabindex="-1"
				use:settle={(b) =>
					b.dataset.id === 'city' ? act.endPreview?.(true) : act.startPreview?.(b.dataset.id)}
			>
				<li class="r-only-m">
					{@render entry('city', S.nav.city, S.nav.cityHint, '', false, (e) => {
						act.endPreview?.(true);
						centerCard(e.currentTarget);
					})}
				</li>
				{#each list as c (c.id)}
					<li>
						{@render entry(
							c.id,
							c.nav,
							c.desc,
							S.enter,
							ui.mode === 'city' && ui.hoverPin === c.id,
							(e) => pickPlace(c, e),
							{
								onpointerenter: intent(() => act.startPreview?.(c.id)),
								onpointerleave: cancel,
								onfocus: peek(() => act.startPreview?.(c.id))
							},
							'/' + c.id
						)}
					</li>
				{/each}
			</ul>
		</nav>
		<div class="r-room" id="r-room" hidden={ui.mode !== 'room'}>
			<a href="/" class="r-back" id="r-out"><span aria-hidden="true">←</span> {S.nav.leaveRoom}</a>
			<h2 class="r-roomtitle" id="crumb" tabindex="-1" bind:this={title}>{ui.room?.where ?? ''}</h2>
			<p class="r-roomdesc" id="r-roomdesc">{ui.room?.desc ?? ''}</p>
			<!-- The place's own invitation (src/content/strings.json). In the city every place says
			     the same thing, since what's inside isn't known until the visitor is there. -->
			{#if ui.room && S.invite[ui.room.id]}<p class="r-invite">{S.invite[ui.room.id]}.</p>{/if}
			<ul
				class="r-list small"
				id="here-menu"
				tabindex="-1"
				aria-label={S.nav.inRoom}
				use:settle={(b) => {
					const i = Number(b.dataset.idx);
					return i >= 0 ? act.startRoomPreview?.(i) : act.endRoomPreview?.();
				}}
			>
				{#if ui.room}
					<li class="r-only-m">
						{@render entry(
							'room',
							S.nav.room,
							S.nav.roomHint,
							'',
							false,
							(e) => {
								act.endRoomPreview?.();
								centerCard(e.currentTarget);
							},
							{ 'data-idx': '-1' }
						)}
					</li>
					{#each ui.room.items as it, i (ui.room.id + i)}
						<li>
							{@render entry(
								'item' + i,
								it.title,
								it.kind,
								it.cta,
								ui.mode === 'room' && (ui.roomPreview === i || ui.hoverItem === i),
								(e) => pickItem(i, e),
								{
									'data-idx': String(i),
									onpointerenter: intent(() => act.startRoomPreview?.(i)),
									onpointerleave: cancel,
									onfocus: peek(() => act.startRoomPreview?.(i))
								},
								it.href
							)}
						</li>
					{/each}
				{/if}
			</ul>
		</div>
	</div>
	<div class="r-foot">
		<a href="/contact" class="r-link" id="contact-link">{S.nav.contact}</a>
		<a href="/directory" class="r-link" id="directory-link">{S.nav.directory}</a>
		<button
			type="button"
			class="r-link"
			id="overview-link"
			hidden={ui.mode === 'room'}
			onclick={() => act.toOverview?.()}>{S.nav.overview}</button
		>
		<button
			type="button"
			class="r-link r-help"
			id="help-btn"
			hidden={ui.mode === 'room'}
			onclick={() => act.replayIntro?.()}>{S.intro.replay}</button
		>
		<p class="r-hint" id="r-hint">{S.nav.hint}</p>
	</div>
</aside>

<style>
	.rail {
		position: fixed;
		left: 0;
		top: 0;
		bottom: 0;
		z-index: var(--z-rail);
		width: var(--rail-w);
		padding: 28px 28px 24px 30px;
		display: flex;
		flex-direction: column;
		gap: 18px;
		color: var(--white);
		background: linear-gradient(
			90deg,
			rgba(12, 11, 20, 0.84) 0%,
			rgba(12, 11, 20, 0.7) 55%,
			rgba(12, 11, 20, 0.28) 85%,
			rgba(12, 11, 20, 0) 100%
		);
		text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
		transition: opacity var(--t-slow) ease;
	}
	.rail.away {
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
		transition:
			opacity var(--t-slow) ease,
			visibility 0s linear var(--t-slow);
	}
	.r-name {
		display: block;
		font: 600 20px/1.15 var(--font);
		letter-spacing: -0.01em;
		color: var(--white);
		padding: 4px 0;
		text-decoration: none;
	}
	.r-role {
		margin: 4px 0 0;
		font-size: var(--fs-md);
		color: var(--white-dim);
	}
	.r-thru {
		margin: 3px 0 0;
		font-size: var(--fs-xs);
		letter-spacing: 0.04em;
		color: rgba(255, 255, 255, 0.55);
	}
	.r-mid {
		flex: 1;
		min-height: 0;
		overflow: auto;
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding: 4px 0;
	}
	.r-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0;
		max-width: 290px;
	}
	/* An entry: a link to its page (or a button for the phone's "whole city" card), looking the same. */
	.r-item {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		width: 100%;
		text-align: left;
		background: none;
		border: 0;
		color: var(--white);
		text-decoration: none;
		padding: 7px 0 7px 22px;
		cursor: pointer;
		font-family: inherit;
		border-radius: 8px;
	}
	.r-item:focus-visible {
		outline-offset: 4px;
	}
	.r-bar {
		position: absolute;
		left: 0;
		top: 12px;
		bottom: 12px;
		width: 3px;
		border-radius: 3px;
		background: var(--neon);
		opacity: 0.5;
		transition:
			opacity var(--t-quick),
			box-shadow var(--t-quick),
			top var(--t-quick),
			bottom var(--t-quick);
	}
	.r-label {
		font: 600 clamp(21px, 1.8vw, 26px) / 1.08 var(--font);
		letter-spacing: -0.02em;
		color: rgba(255, 255, 255, 0.88);
		transition:
			transform 0.35s var(--ease-out),
			color var(--t-quick);
	}
	.r-desc {
		margin-top: 3px;
		font-size: var(--fs-md);
		line-height: 1.4;
		color: rgba(255, 255, 255, 0.68);
		transition: color var(--t-quick);
	}
	.r-cta {
		max-height: 0;
		overflow: hidden;
		opacity: 0;
		font-size: var(--fs-md);
		font-weight: 600;
		color: var(--white);
		transition:
			max-height 0.35s,
			opacity 0.35s,
			margin 0.35s;
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.r-cta::before,
	.r-invite::before {
		content: '';
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--warm);
		box-shadow: 0 0 8px var(--warm-glow);
	}
	.r-item.lit .r-label {
		transform: translateX(6px);
		color: var(--white);
	}
	.r-item.lit .r-bar {
		opacity: 1;
		top: 6px;
		bottom: 6px;
		box-shadow: 0 0 10px rgba(255, 214, 160, 0.7);
	}
	.r-item.lit .r-desc {
		color: rgba(255, 255, 255, 0.9);
	}
	.r-item.lit .r-cta {
		max-height: 28px;
		opacity: 1;
		margin-top: 10px;
	}
	/* The room's list, denser. */
	.small .r-item {
		padding: 9px 0 9px 18px;
	}
	.small .r-label {
		font-size: 21px;
		line-height: 1.15;
	}
	.small .r-desc {
		font-size: var(--fs-sm);
		margin-top: 4px;
	}
	.small .r-bar {
		top: 13px;
		bottom: 13px;
	}
	.r-back {
		align-self: flex-start;
		color: var(--white-soft);
		font: 600 var(--fs-md) / 1 var(--font);
		padding: 10px 0;
		margin: 0 0 12px;
		text-decoration: none;
	}
	.r-back:hover {
		color: var(--white);
	}
	.r-roomtitle {
		margin: 0;
		font: 600 clamp(30px, 2.8vw, 40px) / 1.04 var(--font);
		letter-spacing: -0.025em;
		outline: none;
	}
	.r-roomdesc {
		margin: 10px 0 20px;
		font-size: var(--fs);
		line-height: 1.45;
		color: var(--white-dim);
		max-width: 300px;
	}
	/* The place's invitation, with the same lit dot as the calls to action. */
	.r-invite {
		margin: -8px 0 20px;
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: var(--fs-md);
		font-weight: 600;
		color: var(--white);
	}
	.r-foot {
		display: flex;
		flex-wrap: wrap;
		gap: 2px 20px;
		align-items: center;
	}
	.r-link {
		display: inline-block;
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
	.r-link:hover {
		color: var(--white);
		text-decoration-color: var(--white);
	}
	.r-link[hidden] {
		display: none;
	}
	.r-hint {
		flex-basis: 100%;
		margin: 4px 0 0;
		font-size: var(--fs-sm);
		color: var(--white-faint);
	}
	.r-only-m {
		display: none;
	}
	/* Phones (760px is MOBILE in ui/breakpoints.js): a bottom sheet of swipeable cards. The
	   centered card (ui/mobile.js marks it) drives the camera. */
	@media (max-width: 760px) {
		.r-only-m {
			display: block;
		}
		.rail {
			top: auto;
			right: 0;
			width: auto;
			max-height: none;
			padding: 56px 0 calc(12px + env(safe-area-inset-bottom));
			gap: 8px;
			background: linear-gradient(
				0deg,
				rgba(12, 11, 20, 0.94) 0%,
				rgba(12, 11, 20, 0.82) 70%,
				rgba(12, 11, 20, 0) 100%
			);
		}
		.r-top {
			padding: 0 20px;
			display: flex;
			align-items: baseline;
			gap: 10px;
			flex-wrap: wrap;
		}
		.r-name {
			font-size: 16px;
			padding: 0;
		}
		.r-role {
			font-size: 12px;
			margin: 0;
		}
		.r-thru {
			flex-basis: 100%;
			margin: 0;
			font-size: 10px;
		}
		.r-mid {
			justify-content: flex-start;
			overflow: visible;
		}
		.r-room {
			display: flex;
			flex-direction: column;
		}
		.r-room[hidden] {
			display: none;
		}
		.r-back {
			margin: 0 20px 2px;
			padding: 6px 0;
		}
		.r-roomtitle {
			font-size: 26px;
			padding: 0 20px;
		}
		.r-roomdesc,
		.r-invite {
			display: none;
		}
		.r-list {
			flex-direction: row;
			overflow-x: auto;
			gap: 12px;
			max-width: none;
			scroll-snap-type: x mandatory;
			padding: 6px 14vw 6px;
			scrollbar-width: none;
			-webkit-overflow-scrolling: touch;
		}
		.r-list::-webkit-scrollbar {
			display: none;
		}
		.r-list li {
			flex: none;
			width: 72vw;
			max-width: 300px;
			scroll-snap-align: center;
		}
		.r-item {
			height: 100%;
			padding: 16px 18px 16px 20px;
			background: var(--fill);
			border: 1px solid var(--hairline-soft);
			border-radius: 16px;
			transition:
				background var(--t-quick),
				border-color var(--t-quick);
		}
		.r-item:global(.centered),
		.r-item.lit {
			background: rgba(255, 255, 255, 0.11);
			border-color: rgba(255, 226, 180, 0.45);
		}
		.r-bar {
			display: none;
		}
		.r-label,
		.small .r-label {
			font-size: 24px;
		}
		.r-item.lit .r-label {
			transform: none;
		}
		.r-desc {
			margin-top: 5px;
			font-size: var(--fs-sm);
		}
		.r-item .r-cta {
			max-height: 28px;
			opacity: 0.85;
			margin-top: 10px;
		}
		.r-foot {
			padding: 0 20px;
			gap: 0 18px;
		}
		.r-hint,
		.r-help {
			display: none;
		}
	}
</style>
