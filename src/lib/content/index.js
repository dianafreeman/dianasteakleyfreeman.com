import placesJson from '$content/places.json';
import districts from '$content/districts.json';
import kindsJson from '$content/kinds.json';
import { say } from '$lib/city/core/copy.js';
import { Entry, Kind, Place, check } from './schema.js';

// The content layer: the only module that reads the markdown under src/content. Each place has a
// folder of entries; an entry's `kind` (kinds.json) says which place holds it, what it is in the
// room, the verb on its button and the first segment of its URL. The routes, the rail and the
// room builders all read from here, so one list feeds all three.
//
// The frontmatter of every file is read with mdsvex's ?metadata import (no body is compiled or
// bundled for a list); an entry's body, a Svelte component, loads on demand with body().

/** @typedef {import('./schema.js').Kind} Kind */
/** @typedef {import('./schema.js').Place} Place */
/**
 * @typedef {import('./schema.js').Frontmatter & {
 *   slug: string, file: string, place: string, label: string, verb: string, url: string
 * }} Entry
 */

const PLACES = placesJson.map((p, i) => check(Place, p, `places.json[${i}]`));
const DISTRICTS = districts;
const KINDS = kindsJson.map((k, i) => check(Kind, k, `kinds.json[${i}]`));
const kindOf = new Map(KINDS.map((k) => [k.id, k])),
	placeOf = new Map(PLACES.map((p) => [p.id, p]));
KINDS.forEach((k) => {
	if (!placeOf.has(k.place))
		throw new Error(`kinds.json: ${k.id} names a place that isn't in places.json: ${k.place}`);
	if (!k.top && !k.path) throw new Error(`kinds.json: ${k.id} needs a path, or top: true`);
});

// Places open in stages; the ones not open yet stay dark and unlisted, and their entries have no
// pages until they open.
const STAGE = 'launch';
const ORDER = { launch: 0, talks: 1, later: 2 };
const active = (c) => ORDER[c.stage] <= ORDER[STAGE];
const open = (e) => active(placeOf.get(e.place));

const metas = import.meta.glob('/src/content/*/*.md', {
	eager: true,
	import: 'metadata',
	query: '?metadata'
});
const bodies = import.meta.glob('/src/content/*/*.md', { import: 'default' });

/** @type {Entry[]} every entry, drafts included, in room order */
const ALL = Object.entries(metas)
	.map(([file, meta]) => {
		const [, folder, slug] = file.match(/^\/src\/content\/([^/]+)\/([^/]+)\.md$/);
		const fm = check(Entry, meta ?? {}, file);
		const kind = kindOf.get(fm.kind);
		if (kind.place !== folder)
			throw new Error(`${file}: kind ${fm.kind} belongs in ${kind.place}/, not ${folder}/`);
		const url = kind.top ? `/${slug}` : `/${kind.path}/${slug}`;
		return {
			...fm,
			slug,
			file,
			place: kind.place,
			label: kind.label,
			verb: say(kind.verb, { n: fm.order }),
			url
		};
	})
	.sort(
		(a, b) =>
			(a.order ?? Infinity) - (b.order ?? Infinity) ||
			(b.date ?? '').localeCompare(a.date ?? '') ||
			a.title.localeCompare(b.title)
	);
{
	// One address per thing: no two entries at one URL, and the first segment of a URL is a kind's
	// path, a place's id, a top-level entry's slug or the directory, never two of those.
	const seen = new Map();
	const claim = (what, by) => {
		if (seen.has(what)) throw new Error(`${by} and ${seen.get(what)} both want ${what}`);
		seen.set(what, by);
	};
	claim('/directory', 'the directory');
	PLACES.forEach((p) => claim(`/${p.id}`, `places.json ${p.id}`));
	KINDS.forEach((k) => k.path && claim(`/${k.path}`, `kinds.json ${k.id}`));
	ALL.forEach((e) => claim(e.url, e.file));
}
/** @type {Entry[]} what is published: no drafts */
const LIVE = ALL.filter((e) => !e.draft);

/** Every place, in the order of places.json (the city builds from this). */
const allPlaces = () => PLACES;
/** The open places in rail order: by district, so neighbors in the city sit together. */
const places = () => {
	const rank = (c) => DISTRICTS.findIndex((d) => d.id === c.district);
	return PLACES.filter(active)
		.map((c, i) => ({ c, i }))
		.sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i)
		.map(({ c }) => c);
};
const place = (id) => placeOf.get(id);
/** The kinds, each with its place. */
const kinds = () => KINDS;
// A kind has an index page when its place is open and it has something published; a place has
// a page when it is open. Nothing is shown empty.
const listed = (k) =>
	!!k.path && active(placeOf.get(k.place)) && LIVE.some((e) => e.kind === k.id && open(e));
const kind = (id) => kindOf.get(id);
/**
 * Published entries, in room order (`order`, then newest first). By kind, by place, or all.
 * A room asks for its place's entries; a kind's index page asks for its kind's.
 * @param {{ kind?: string, place?: string }} [by]
 */
const entries = ({ kind: k, place: p } = {}) =>
	LIVE.filter((e) => (!k || e.kind === k) && (!p || e.place === p));
/** One published entry by its URL. */
const entry = (url) => LIVE.find((e) => e.url === url);
/** An entry's body: the Svelte component mdsvex compiled from its markdown. */
const body = (e) => bodies[e.file]().then((m) => m.default ?? m);

/**
 * What a URL's segments stand for: a kind's index, a place's page, or an entry (at the top
 * level, or under its kind's path). null when there is no such page.
 * @returns {{ view: 'kind', kind: Kind, entries: Entry[] } | { view: 'place', place: Place, entries: Entry[] } | { view: 'entry', entry: Entry } | null}
 */
const resolve = (section, slug) => {
	if (slug) {
		const k = KINDS.find((q) => q.path === section && !q.top && active(placeOf.get(q.place)));
		const e = k && LIVE.find((q) => q.kind === k.id && q.slug === slug);
		return e ? { view: 'entry', entry: e } : null;
	}
	const top = LIVE.find((e) => kindOf.get(e.kind).top && e.slug === section && open(e));
	if (top) return { view: 'entry', entry: top };
	const k = KINDS.find((q) => q.path === section && listed(q));
	if (k) return { view: 'kind', kind: k, entries: entries({ kind: k.id }) };
	const p = placeOf.get(section);
	if (p && active(p)) return { view: 'place', place: p, entries: entries({ place: p.id }) };
	return null;
};

// The old site's index pages, by their new addresses.
const MOVED = [
	['/blog', '/essays'],
	['/projects/science', '/research'],
	['/projects/art-and-design', '/art']
];
/**
 * Every page to prerender and list in the sitemap, and the redirects from former addresses.
 * @returns {{ pages: string[], redirects: { from: string, to: string }[] }}
 */
const paths = () => {
	const pages = [
		'/',
		...places().map((p) => `/${p.id}`),
		...KINDS.filter(listed).map((k) => `/${k.path}`),
		...places().flatMap((p) => entries({ place: p.id }).map((e) => e.url)),
		'/directory'
	];
	const has = new Set(pages);
	const redirects = [
		...MOVED.map(([from, to]) => ({ from, to })),
		...LIVE.filter(open).flatMap((e) => e.was.map((from) => ({ from, to: e.url })))
	].filter((r) => has.has(r.to) && !has.has(r.from));
	return { pages, redirects };
};

export {
	DISTRICTS,
	active,
	allPlaces,
	places,
	place,
	kinds,
	kind,
	entries,
	entry,
	body,
	resolve,
	paths
};
