<script>
	// The body of a page: a 34em measure of Source Serif, with the look of every plain element
	// a body can hold. The bodies mdsvex compiles from markdown render in here as plain markup,
	// so their paragraphs, headings, lists, quotes, pictures and tables get their look from
	// these rules; the blocks (Points, Stanza, Quote, Figure, Gallery, Video, Article, Abstract,
	// Resources) carry their own. The first paragraph is set larger, as the lead. `el` is the
	// element, for whoever needs to measure the words in it.
	let { el = $bindable(), children } = $props();
</script>

<div class="prose" bind:this={el}>
	{@render children?.()}
</div>

<style>
	.prose {
		max-width: 34em;
		font: 400 20px/1.65 var(--font-serif);
		color: var(--paper-ink);
	}
	.prose :global {
		p,
		ul,
		ol {
			margin: 0 0 1.1em;
		}
		> p:first-child {
			font-size: 23px;
			line-height: 1.5;
		}
		h1,
		h2 {
			margin: 2em 0 0.6em;
			font: 600 26px/1.2 var(--font-title);
			letter-spacing: -0.01em;
		}
		h3 {
			margin: 1.6em 0 0.5em;
			font: 600 21px/1.25 var(--font-title);
		}
		a {
			color: var(--paper-accent);
			text-decoration-color: color-mix(in srgb, var(--paper-accent) 40%, transparent);
			text-decoration-thickness: 1px;
			text-underline-offset: 3px;
		}
		a:hover {
			text-decoration-color: currentColor;
		}
		strong {
			font-weight: 600;
		}
		ul,
		ol {
			padding-left: 1.4em;
		}
		li {
			margin: 0 0 0.4em;
		}
		li::marker {
			color: var(--paper-accent);
		}
		blockquote {
			margin: 1.6em 0;
			padding: 0 0 0 1.2em;
			border-left: 3px solid var(--paper-accent);
			font-style: italic;
		}
		img,
		picture,
		video,
		iframe {
			display: block;
			max-width: 100%;
			height: auto;
			border-radius: 6px;
		}
		img,
		video {
			background: #e9e3d8;
		}
		iframe {
			width: 100%;
			margin: 1.6em 0;
		}
		figure {
			margin: 2em 0;
		}
		figcaption {
			margin-top: 10px;
			font: 500 var(--fs-md) / 1.45 var(--font);
			color: var(--paper-soft);
		}
		hr {
			border: 0;
			border-top: 1px solid var(--paper-rule);
			margin: 2em 0;
		}
		code {
			font-size: 0.85em;
			padding: 0.1em 0.3em;
			border-radius: 4px;
			background: var(--paper-box);
		}
		table {
			border-collapse: collapse;
			width: 100%;
			margin: 1.6em 0;
			font: 400 var(--fs-lg) / 1.4 var(--font);
		}
		th,
		td {
			text-align: left;
			padding: 10px 12px;
			border-bottom: 1px solid var(--paper-rule);
		}
		th {
			font-weight: 600;
		}
		/* Pictures set side by side in an entry's body. */
		.pg-grid {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 8px;
			margin: 0 0 1.1em;
		}
		.pg-grid img {
			margin: 0;
		}
	}
	@media (max-width: 760px) {
		.prose {
			font-size: 19px;
		}
		.prose :global(> p:first-child) {
			font-size: 21px;
		}
	}
</style>
