import { error } from '@sveltejs/kit';
import { body, paths, resolve } from '$lib/content';
import { seoFor } from '$lib/content/seo.js';

// One segment: a kind's index (/essays), a place's page (/library) or a top-level entry (/about).
export const entries = () =>
	paths()
		.pages.filter((p) => p !== '/' && p.split('/').length === 2)
		.map((p) => ({ section: p.slice(1) }));

export const load = async ({ params }) => {
	const r = resolve(params.section);
	if (!r) error(404);
	const seo = seoFor(r);
	if (r.view === 'entry')
		return { view: 'entry', entry: r.entry, place: r.entry.place, body: await body(r.entry), seo };
	if (r.view === 'kind')
		return { view: 'kind', kind: r.kind, entries: r.entries, place: r.kind.place, seo };
	return { view: 'place', thePlace: r.place, entries: r.entries, place: r.place.id, seo };
};
