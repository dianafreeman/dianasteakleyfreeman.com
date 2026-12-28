<script>
	import { page } from '$app/state';
	import { S, say } from '$lib/city/core/copy.js';

	// What each page carries for search and link previews, from the content layer through the
	// page's load (`seo` in page.data, see src/lib/content/seo.js): the title ("Entry · Site
	// name"), the summary as the description, Open Graph and Twitter tags, a canonical link and
	// JSON-LD. The home page carries the site's own.
	const seo = $derived(page.data.seo ?? {});
	const title = $derived(seo.title ? say(S.meta.pageTitle, { title: seo.title }) : S.meta.title);
	const description = $derived(seo.description || S.meta.description);
	const url = $derived(S.meta.url + (seo.canonical ?? page.url.pathname));
	const jsonLd = $derived(
		seo.jsonLd
			? '<script type="application/ld+json">' + JSON.stringify(seo.jsonLd) + '<' + '/script>'
			: ''
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:url" content={url} />
	<meta property="og:type" content={seo.type || 'website'} />
	<meta property="og:site_name" content={S.identity.name} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	{#if seo.image}
		<meta property="og:image" content={seo.image} />
		<meta name="twitter:card" content="summary_large_image" />
		<meta name="twitter:image" content={seo.image} />
	{:else}
		<meta name="twitter:card" content="summary" />
	{/if}
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<!-- The site's own structured data, from the content layer; nothing in it comes from a visitor. -->
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html jsonLd}
</svelte:head>
