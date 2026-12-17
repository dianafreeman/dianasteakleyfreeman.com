<script>
	import { CONTENT, DISTRICTS, active } from '../content/places.js';
	import S from '$content/strings.json';
	import { act, input, ui } from '../app/state.svelte.js';
	import { centerCard } from './cards.js';
	import { settle } from './mobile.js';

	// The rail: the places in the city or, inside, what is in the room. Pointing at an entry (after
	// a short pause, so passing over doesn't count) or focusing it shows it; clicking goes in or
	// opens it. On a phone the rail is a bottom sheet of cards, and the centered card drives the
	// camera (ui/mobile.js); a first tap on a card that isn't centered only brings it to the middle.
	const NEON = '#f1e4cc';
	const rank = (c) => DISTRICTS.findIndex((d) => d.id === c.district);
	// Places are listed in district order, so neighbors in the city sit together in the rail.
	const places = CONTENT.filter(active)
		.map((c, i) => ({ c, i }))
		.sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i)
		.map(({ c }) => c);

	let rail = $state(),
		w = $state(0),
		h = $state(0);
	$effect(() => {
		ui.rail = { w, h };
		if (ui.mobile) document.body.style.setProperty('--sheet', h + 'px');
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
	const pickPlace = (c, e) => {
		if (input.lastPtr === 'touch' && ui.previewId !== c.id) {
			act.startPreview?.(c.id);
			centerCard(e.currentTarget);
			return;
		}
		act.commit?.(c.id);
	};
	const pickItem = (i, e) => {
		if (input.lastPtr === 'touch' && ui.roomPreview !== i) {
			act.startRoomPreview?.(i);
			centerCard(e.currentTarget);
			return;
		}
		act.openItem?.(i);
	};
	const leave = () => {
		act.endPreview?.();
		act.endRoomPreview?.();
	};
</script>

{#snippet entry(id, label, desc, cta, lit, onclick, more = {})}
	<button
		type="button"
		class="r-item"
		class:lit
		data-id={id}
		style:--neon={NEON}
		{onclick}
		{...more}
		><span class="r-bar" aria-hidden="true"></span><span class="r-label">{label}</span><span
			class="r-desc">{desc}</span
		>{#if cta}<span class="r-cta">{cta}<span aria-hidden="true"> →</span></span>{/if}</button
	>
{/snippet}

<aside
	class="rail"
	id="rail"
	aria-label="Site navigation"
	bind:this={rail}
	bind:offsetWidth={w}
	bind:offsetHeight={h}
	onpointerleave={(e) => e.pointerType === 'mouse' && leave()}
	onfocusout={(e) => !rail.contains(e.relatedTarget) && leave()}
>
	<div class="r-top">
		<button type="button" class="r-name" id="brand-btn" onclick={() => act.brand?.()}
			>{S.identity.name}</button
		>
		<p class="r-role">{S.identity.role}</p>
		<p class="r-thru">{S.identity.throughline}</p>
	</div>
	<div class="r-mid">
		<nav id="r-city" aria-label={S.nav.places} hidden={ui.mode === 'room'}>
			<ul
				class="r-list"
				id="r-places"
				use:settle={(b) =>
					b.dataset.id === 'city' ? act.endPreview?.(true) : act.startPreview?.(b.dataset.id)}
			>
				<li class="r-only-m">
					{@render entry('city', S.nav.city, S.nav.cityHint, '', false, (e) => {
						act.endPreview?.(true);
						centerCard(e.currentTarget);
					})}
				</li>
				{#each places as c (c.id)}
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
							}
						)}
					</li>
				{/each}
			</ul>
		</nav>
		<div id="r-room" hidden={ui.mode !== 'room'}>
			<button type="button" class="r-back" id="r-out" onclick={() => act.leaveRoom?.()}
				><span aria-hidden="true">←</span> {S.nav.leaveRoom}</button
			>
			<h2 class="r-roomtitle" id="crumb" tabindex="-1">{ui.room?.where ?? ''}</h2>
			<p class="r-roomdesc" id="r-roomdesc">{ui.room?.desc ?? ''}</p>
			<!-- The place's own invitation (src/content/strings.json). In the city every place says
			     the same thing, since what's inside isn't known until the visitor is there. -->
			{#if ui.room && S.invite[ui.room.id]}<p class="r-invite">{S.invite[ui.room.id]}.</p>{/if}
			<ul
				class="r-list small"
				id="here-menu"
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
								'Open',
								ui.mode === 'room' && (ui.roomPreview === i || ui.hoverItem === i),
								(e) => pickItem(i, e),
								{
									'data-idx': String(i),
									onpointerenter: intent(() => act.startRoomPreview?.(i)),
									onpointerleave: cancel,
									onfocus: peek(() => act.startRoomPreview?.(i))
								}
							)}
						</li>
					{/each}
				{/if}
			</ul>
		</div>
	</div>
	<div class="r-foot">
		<button type="button" class="r-link" id="contact-link" onclick={() => act.goContact?.()}
			>{S.nav.contact}</button
		>
		<button type="button" class="r-link" id="overview-link" onclick={() => act.toOverview?.()}
			>{S.nav.overview}</button
		>
		<button type="button" class="r-link" id="help-btn" onclick={() => act.replayIntro?.()}
			>{S.intro.replay}</button
		>
		<p class="r-hint" id="r-hint">{S.nav.hint}</p>
	</div>
</aside>
