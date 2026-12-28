import { error } from '@sveltejs/kit';
import { body, paths, resolve } from '$lib/content';
import { seoFor } from '$lib/content/seo.js';

// Every page but the home page and the directory, at any depth: a place's section (/writing), a
// kind's index (/about/career) or an entry (/writing/digital-self-care, /about/career/ascent,
// /privacy). The content layer says what each address means, so adding content adds pages and
// this file never changes.
export const entries = () =>
	paths()
		.pages.filter((p) => p !== '/' && p !== '/directory')
		.map((p) => ({ path: p.slice(1) }));

export const load = async ({ params }) => {
	const r = resolve('/' + params.path);
	if (!r) error(404);
	const seo = seoFor(r);
	if (r.view === 'entry')
		return { view: 'entry', entry: r.entry, place: r.entry.place, body: await body(r.entry), seo };
	if (r.view === 'kind')
		return { view: 'kind', kind: r.kind, entries: r.entries, place: r.kind.place, seo };
	return {
		view: 'place',
		thePlace: r.place,
		intro: r.intro,
		body: r.intro && (await body(r.intro)),
		entries: r.entries,
		place: r.place.id,
		seo
	};
};
