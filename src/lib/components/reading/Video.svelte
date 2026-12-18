<script>
	import { S, say } from '$lib/city/core/copy.js';
	import { embedUrl, parseVideo } from './video.js';

	// A recording behind a facade: nothing loads from YouTube or Vimeo until the visitor presses
	// play (then: youtube-nocookie with captions on, or Vimeo with do-not-track). `url` is the
	// recording's address; `src` instead is a file of the site's own, played in a <video> with
	// its captions track. The poster is a picture of the site's own, so the facade loads nothing
	// from anywhere else. autoload skips the facade.
	let {
		url = null,
		src = null,
		poster = null,
		captions = null,
		title = '',
		caption = null,
		autoload = false
	} = $props();
	const v = $derived(url ? parseVideo(url) : null);
	let playing = $state(false);
	$effect(() => {
		if (autoload) playing = true;
	});
</script>

<figure class="video">
	<div class="frame">
		{#if src}
			<video controls preload="metadata" {poster} aria-label={title}>
				<source {src} />
				{#if captions}<track
						kind="captions"
						src={captions}
						srclang="en"
						label="English"
						default
					/>{/if}
			</video>
		{:else if v && playing}
			<iframe
				src={embedUrl(v)}
				{title}
				allow="autoplay; fullscreen; picture-in-picture"
				allowfullscreen
			></iframe>
		{:else if v}
			<div class="facade" style:background-image={poster ? `url(${poster})` : null}>
				<button type="button" class="play" onclick={() => (playing = true)}>
					<span class="disc" aria-hidden="true">▶</span>
					<span class="sr">{say(S.reading.playTitle, { title })}</span>
					<span aria-hidden="true">{S.reading.play}</span>
				</button>
				{#if title}<span class="name" aria-hidden="true">{title}</span>{/if}
			</div>
		{/if}
	</div>
	{#if caption}<figcaption>{caption}</figcaption>{/if}
</figure>

<style>
	.video {
		margin: 2em 0;
	}
	.frame {
		position: relative;
		aspect-ratio: 16 / 9;
		border-radius: 6px;
		overflow: hidden;
		background: var(--night);
	}
	.frame video,
	.frame iframe {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
		display: block;
	}
	.facade {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		background: var(--night) center / cover no-repeat;
	}
	.facade::before {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg, rgba(8, 10, 24, 0.15), rgba(8, 10, 24, 0.55));
	}
	.play {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 12px;
		min-height: 52px;
		padding: 0 22px 0 8px;
		border: 1px solid var(--hairline);
		border-radius: 999px;
		background: var(--dark-firm);
		color: var(--white);
		font: 600 var(--fs) / 1 var(--font);
		cursor: pointer;
	}
	.play:hover {
		background: var(--dark);
		border-color: var(--white);
	}
	.play:focus-visible {
		outline: 3px solid var(--white);
		outline-offset: 2px;
	}
	.disc {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background: var(--white);
		color: var(--night);
		font-size: 14px;
		padding-left: 3px;
	}
	.name {
		position: absolute;
		left: 18px;
		bottom: 16px;
		right: 18px;
		font: 600 var(--fs-md) / 1.3 var(--font);
		color: var(--white-soft);
		text-shadow: var(--text-shadow);
	}
	figcaption {
		margin-top: 10px;
		font: 500 var(--fs-md) / 1.45 var(--font);
		color: var(--paper-soft);
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}
</style>
