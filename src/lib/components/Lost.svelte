<script>
	import { S } from '$lib/city/core/copy.js';
	import Head from './reading/Head.svelte';

	// Lost & Found: the page for an address that isn't one (the voice guide's default 404). Every
	// variant ends with the same two links.
	let { status = 404 } = $props();
</script>

<article class="lost">
	<Head kicker={String(status)} title={S.lost.title} dek={S.lost.line} />
	<p class="link">
		<a href="/directory">{S.lost.directory} <span aria-hidden="true">→</span></a>
	</p>
	<p class="link"><a href="/">{S.lost.city} <span aria-hidden="true">→</span></a></p>
</article>

<style>
	.link {
		margin: 0 0 14px;
		font: 600 var(--fs-lg) / 1.3 var(--font);
	}
	.link a {
		color: var(--paper-accent);
		text-decoration: none;
	}
	.link a:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
</style>
