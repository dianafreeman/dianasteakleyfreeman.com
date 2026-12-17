import { entries, places } from '$lib/content';
import { S } from '$lib/city/core/copy.js';

// Every open place and everything in it, as plain text. The city shows behind, nothing else.
export const load = () => ({
	view: 'directory',
	sections: places().map((p) => ({ place: p, entries: entries({ place: p.id }) })),
	seo: { title: S.directory.title, description: S.directory.intro }
});
