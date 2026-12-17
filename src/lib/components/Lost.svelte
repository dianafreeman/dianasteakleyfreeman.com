<script>
	import { S } from '$lib/city/core/copy.js';

	// Lost & Found: the page for an address that isn't one (the voice guide's default 404). Every
	// variant ends with the same two links.
	let { status = 404 } = $props();
</script>

<article class="lost">
	<p class="pg-kind">{status}</p>
	<h1 id="pg-title" tabindex="-1">{S.lost.title}</h1>
	<p class="pg-sum">{S.lost.line}</p>
	<p class="pg-link">
		<a href="/directory">{S.lost.directory} <span aria-hidden="true">→</span></a>
	</p>
	<p class="pg-link"><a href="/">{S.lost.city} <span aria-hidden="true">→</span></a></p>
</article>
