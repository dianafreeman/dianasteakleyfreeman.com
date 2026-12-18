<script>
	import { S } from '$lib/city/core/copy.js';

	// A boxed list of help lines and organizations, at the end of a piece that needs one. Each
	// item is a name with a phone number, a link, or both.
	let { title = S.reading.support, intro = null, items = [] } = $props();
	const tel = (phone) => 'tel:' + phone.replace(/[^\d]/g, '').slice(0, 11);
	const bare = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');
</script>

<aside class="box" aria-label={title}>
	<p class="title">{title}</p>
	{#if intro}<p>{intro}</p>{/if}
	<ul>
		{#each items as r (r.name)}
			<li>
				<span>{r.name}</span>
				{#if r.phone}<a href={tel(r.phone)}>{r.phone}</a>{/if}
				{#if r.url}<a href={r.url} rel="external">{bare(r.url)}</a>{/if}
			</li>
		{/each}
	</ul>
</aside>

<style>
	.box {
		margin: 2.4em 0 0;
		padding: 22px 24px;
		border-radius: 10px;
		background: var(--paper-box);
		font: 400 16px/1.5 var(--font);
		color: var(--paper-ink);
	}
	p {
		margin: 0 0 12px;
	}
	.title {
		font-weight: 700;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 16px;
		padding: 10px 0;
		border-top: 1px solid var(--paper-rule);
	}
	a {
		color: var(--paper-accent);
		font-weight: 600;
		text-decoration: none;
	}
	a:hover {
		text-decoration: underline;
	}
</style>
