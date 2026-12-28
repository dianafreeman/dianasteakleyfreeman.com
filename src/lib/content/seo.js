import { S } from '$lib/city/core/copy.js';
import { kind, place } from './index.js';

// What a page carries for search and link previews, from the content layer's view of a URL
// (resolve() in index.js): the <title>, the description, the social image, JSON-LD, and the
// canonical address when it isn't the page's own (the bio's is /about, the page it leads).
// src/lib/components/Seo.svelte puts it in <svelte:head>.

const person = () => ({
	'@type': 'Person',
	name: S.identity.name,
	jobTitle: S.identity.role,
	url: S.meta.url
});
const seoFor = (r) => {
	if (!r) return {};
	if (r.view === 'entry') {
		const e = r.entry,
			k = kind(e.kind),
			image = e.image && `${S.meta.url}/images/${e.image}`,
			canonical = k.intro ? place(e.place).url : undefined;
		if (k.schema === 'Person')
			return {
				title: e.title,
				description: e.summary,
				type: 'profile',
				image,
				canonical,
				jsonLd: { '@context': 'https://schema.org', ...person(), description: e.summary }
			};
		return {
			title: e.title,
			description: e.summary,
			type: 'article',
			image,
			canonical,
			jsonLd: {
				'@context': 'https://schema.org',
				'@type': k.schema || 'WebPage',
				name: e.title,
				headline: e.title,
				description: e.summary,
				url: S.meta.url + e.url,
				...(e.date && { datePublished: e.date }),
				...(image && { image }),
				...(e.link && { sameAs: e.link }),
				author: person()
			}
		};
	}
	if (r.view === 'kind') return { title: r.kind.name, description: r.kind.summary };
	if (r.view === 'place')
		return r.intro
			? seoFor({ view: 'entry', entry: r.intro })
			: { title: r.place.name, description: r.place.desc };
	return {};
};

export { seoFor };
