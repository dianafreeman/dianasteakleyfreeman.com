<script>
	import { S } from '$lib/city/core/copy.js';

	// A card for published research: where and when it came out (the year only with the journal,
	// since the meta line has it too), its DOI, the link to the article, and a button that copies
	// the citation (APA) as text. The citation is also shown, so it can be selected where copying
	// is blocked.
	let {
		href,
		label = S.reading.readArticle,
		journal = null,
		year = null,
		doi = null,
		citation = null
	} = $props();
	let said = $state('');
	const copy = async () => {
		try {
			await navigator.clipboard.writeText(citation);
			said = S.reading.copied;
		} catch {
			said = S.reading.copyFailed;
		}
	};
</script>

<aside class="article">
	{#if journal}
		<p class="where">
			<span class="journal">{journal}</span>
			{#if year}<span>{year}</span>{/if}
		</p>
	{/if}
	{#if doi}
		<p class="doi">
			<span>{S.reading.doi}</span>
			<a href="https://doi.org/{doi}" rel="external">{doi}</a>
		</p>
	{/if}
	<p class="acts">
		<a class="go" {href} rel="external">{label} <span aria-hidden="true">→</span></a>
		{#if citation}
			<button type="button" class="copy" onclick={copy}>{S.reading.copyCitation}</button>
		{/if}
	</p>
	{#if citation}
		<p class="cite">{citation}</p>
		<p class="said" role="status">{said}</p>
	{/if}
</aside>

<style>
	.article {
		margin: 0 0 2.4em;
		padding: 22px 24px;
		border-radius: 10px;
		background: var(--paper-box);
		font: 400 16px/1.5 var(--font);
		color: var(--paper-ink);
	}
	.article p {
		margin: 0 0 12px;
	}
	.where {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 14px;
		color: var(--paper-soft);
	}
	.journal {
		font-weight: 700;
		color: var(--paper-ink);
	}
	.doi span {
		font-weight: 600;
		margin-right: 8px;
	}
	.doi a {
		color: var(--paper-accent);
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 10px 14px;
		align-items: center;
		margin-top: 16px;
	}
	.go,
	.copy {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 44px;
		padding: 0 20px;
		border-radius: 999px;
		font: 600 var(--fs) / 1 var(--font);
		text-decoration: none;
		cursor: pointer;
	}
	.go {
		background: var(--paper-ink);
		color: var(--paper);
		border: 1px solid var(--paper-ink);
	}
	.go:hover {
		background: var(--paper-accent);
		border-color: var(--paper-accent);
	}
	.copy {
		background: #fff;
		color: var(--paper-ink);
		border: 1px solid var(--paper-line);
	}
	.copy:hover {
		border-color: var(--paper-ink);
	}
	.cite {
		margin: 16px 0 0 !important;
		padding-top: 14px;
		border-top: 1px solid var(--paper-rule);
		font-size: var(--fs-md);
		color: var(--paper-soft);
	}
	.said {
		margin: 6px 0 0 !important;
		min-height: 1.5em;
		font-size: var(--fs-md);
		color: var(--paper-soft);
	}
</style>
