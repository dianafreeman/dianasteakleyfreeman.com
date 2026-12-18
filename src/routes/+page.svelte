<script>
	import { S } from '$lib/city/core/copy.js';
	import Head from '$lib/components/reading/Head.svelte';

	// The home page is the city itself, with the rail as its navigation; this is what the address
	// says when the picture is off (no WebGL, or no script).
</script>

<Head title="{S.intro.hi} {S.intro.name}" dek={S.intro.line} />
<p class="link"><a href="/directory">{S.lost.directory} <span aria-hidden="true">→</span></a></p>

<style>
	.link {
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
