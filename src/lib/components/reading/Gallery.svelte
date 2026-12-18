<script>
	import { S, say } from '$lib/city/core/copy.js';

	// Several pictures in two or three columns, by their count, so none is left alone on the
	// last row. Each opens in a full-screen viewer (a dialog: Escape closes it, the arrow keys
	// move between the pictures). images: [{ src, alt, caption }]; alt text is required.
	let { images = [], columns = null } = $props();
	const cols = $derived(columns ?? (images.length < 3 || images.length % 3 === 1 ? 2 : 3));
	let dialog = $state(),
		at = $state(0);
	const open = (i) => {
		at = i;
		dialog.showModal();
	};
	const step = (d) => (at = (at + d + images.length) % images.length);
	const keys = (e) => {
		if (e.key === 'ArrowRight') step(1);
		else if (e.key === 'ArrowLeft') step(-1);
		else return;
		e.preventDefault();
	};
	const shown = $derived(images[at]);
</script>

<ul class="gallery" style:--cols={cols} aria-label={S.reading.pictures}>
	{#each images as im, i (im.src)}
		<li>
			<button type="button" class="pic" onclick={() => open(i)}>
				<img src={im.src} alt={im.alt} loading="lazy" />
				{#if im.caption}<span class="cap">{im.caption}</span>{/if}
			</button>
		</li>
	{/each}
</ul>

<dialog class="viewer" bind:this={dialog} aria-label={S.reading.viewer} onkeydown={keys}>
	{#if shown}
		<figure>
			<img src={shown.src} alt={shown.alt} />
			<figcaption>
				{#if shown.caption}<span>{shown.caption}</span>{/if}
				<span class="n">{say(S.reading.pictureOf, { n: at + 1, total: images.length })}</span>
			</figcaption>
		</figure>
		{#if images.length > 1}
			<button type="button" class="arrow prev" onclick={() => step(-1)}
				><span class="sr">{S.reading.prevPicture}</span><span aria-hidden="true">‹</span></button
			>
			<button type="button" class="arrow next" onclick={() => step(1)}
				><span class="sr">{S.reading.nextPicture}</span><span aria-hidden="true">›</span></button
			>
		{/if}
	{/if}
	<button type="button" class="shut" onclick={() => dialog.close()}>{S.reading.closeViewer}</button>
</dialog>

<style>
	.gallery {
		display: grid;
		grid-template-columns: repeat(var(--cols), 1fr);
		gap: 10px;
		margin: 2em 0;
		padding: 0;
		list-style: none;
	}
	.pic {
		width: 100%;
		display: grid;
		gap: 6px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--paper-soft);
		font: 500 var(--fs-sm) / 1.4 var(--font);
		text-align: left;
		cursor: zoom-in;
	}
	.pic img {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 6px;
		background: #e9e3d8;
	}
	.pic:focus-visible {
		outline: 3px solid var(--paper-accent);
		outline-offset: 2px;
	}
	.viewer {
		width: 100vw;
		height: 100vh;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background: var(--overlay-5);
		color: var(--white);
	}
	.viewer::backdrop {
		background: none;
	}
	.viewer figure {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-rows: 1fr auto;
		margin: 0;
		padding: 56px 72px 28px;
		gap: 14px;
	}
	.viewer img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.viewer figcaption {
		display: flex;
		justify-content: center;
		gap: 16px;
		font: 500 var(--fs) / 1.4 var(--font);
		color: var(--white-soft);
	}
	.n {
		color: var(--white-faint);
	}
	.arrow,
	.shut {
		position: absolute;
		border: 1px solid var(--hairline);
		background: var(--fill);
		color: var(--white);
		font: 600 var(--fs-md) / 1 var(--font);
		cursor: pointer;
	}
	.arrow {
		top: 50%;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		transform: translateY(-50%);
		font-size: 28px;
		line-height: 44px;
		padding: 0;
	}
	.prev {
		left: 14px;
	}
	.next {
		right: 14px;
	}
	.shut {
		top: 12px;
		right: 14px;
		min-height: 40px;
		padding: 0 14px;
		border-radius: 999px;
	}
	.arrow:hover,
	.shut:hover {
		background: var(--fill-lit);
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}
	@media (max-width: 760px) {
		.gallery {
			grid-template-columns: 1fr 1fr;
		}
		.viewer figure {
			padding: 56px 12px 20px;
		}
	}
</style>
