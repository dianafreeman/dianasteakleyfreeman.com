import { error } from '@sveltejs/kit';
import { body, paths, resolve } from '$lib/content';
import { seoFor } from '$lib/content/seo.js';

// An entry under its kind's path: /essays/digital-self-care.
export const entries = () =>
	paths()
		.pages.filter((p) => p.split('/').length === 3)
		.map((p) => {
			const [, section, slug] = p.split('/');
			return { section, slug };
		});

export const load = async ({ params }) => {
	const r = resolve(params.section, params.slug);
	if (!r) error(404);
	return {
		view: 'entry',
		entry: r.entry,
		place: r.entry.place,
		body: await body(r.entry),
		seo: seoFor(r)
	};
};
