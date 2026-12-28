import placesJson from '$content/places.json';
import districts from '$content/districts.json';
import kindsJson from '$content/kinds.json';
import { S, say } from '$lib/city/core/copy.js';
import { Entry, Kind, Place, check } from './schema.js';

// The content layer: the only module that reads the markdown under src/content. Each place has a
// folder of entries; an entry's `kind` (kinds.json) says which place holds it, what it is in the
// room, the verb on its button and where its URL is. The routes, the rail and the room builders
// all read from here, so one list feeds all three.
//
// URLs say what the content is, never which building shows it. Each open place shows a section
// (its `path`: the Apartment shows /about, the Library /writing), and a kind's entries live under its
// section (its place's, unless the kind names another), below the kind's own `path` if it has
// one (/about/career/<slug>). A kind with `top: true` serves its entries at /<slug> instead,
// and a kind with `index: true` is its place's own text, at the section's address (the bio at
// /about) rather than an object in the room.
//
// The frontmatter of every file is read with mdsvex's ?metadata import (no body is compiled or
// bundled for a list); an entry's body, a Svelte component, loads on demand with body().

/** @typedef {import('./schema.js').Kind & { url: string | null }} Kind url: its index page's address */
/** @typedef {import('./schema.js').Place & { url: string | null }} Place url: its section's address */
/**
 * @typedef {import('./schema.js').Frontmatter & {
 *   slug: string, file: string, place: string, label: string, verb: string, url: string
 * }} Entry
 */

// Places open in stages; the ones not open yet stay dark and unlisted, and their entries have no
// pages until they open.
const STAGE = 'launch';
const ORDER = { launch: 0, talks: 1, later: 2 };
const active = (c) => ORDER[c.stage] <= ORDER[STAGE];

/** @type {Place[]} */
const PLACES = placesJson.map((p, i) => {
	const c = check(Place, p, `places.json[${i}]`);
	if (active(c) && !c.path) throw new Error(`places.json: ${c.id} is open, so it needs a path`);
	return { ...c, url: c.path ? `/${c.path}` : null };
});
const DISTRICTS = districts;
const placeOf = new Map(PLACES.map((p) => [p.id, p]));
/** @type {Kind[]} */
const KINDS = kindsJson.map((k, i) => {
	const c = check(Kind, k, `kinds.json[${i}]`),
		home = placeOf.get(c.place);
	if (!home)
		throw new Error(`kinds.json: ${c.id} names a place that isn't in places.json: ${c.place}`);
	const section = c.section ?? home.path;
	if (!c.top && !section)
		throw new Error(`kinds.json: ${c.id} needs a section: its place has no path`);
	if (c.index && (c.top || c.path || section !== home.path))
		throw new Error(
			`kinds.json: ${c.id} is its place's own page, so it takes no top, path or section`
		);
	return { ...c, section, url: c.top ? null : `/${[section, c.path].filter(Boolean).join('/')}` };
});
const kindOf = new Map(KINDS.map((k) => [k.id, k]));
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
		const url = kind.top ? `/${slug}` : kind.index ? kind.url : `${kind.url}/${slug}`;
		return {
			...fm,
			slug,
			file,
			place: kind.place,
			label: fm.category ? S.categories[fm.category] : kind.label, // an organization says its category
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
	// One address per thing: a section, a kind's index, an entry and the directory never share a
	// URL. A place's own text shares its section's address on purpose, so it claims its place.
	const seen = new Map();
	const claim = (what, by) => {
		if (seen.has(what)) throw new Error(`${by} and ${seen.get(what)} both want ${what}`);
		seen.set(what, by);
	};
	claim('/directory', 'the directory');
	PLACES.forEach((p) => p.url && claim(p.url, `places.json ${p.id}`));
	KINDS.forEach((k) => k.path && claim(k.url, `kinds.json ${k.id}`));
	ALL.forEach((e) =>
		kindOf.get(e.kind).index ? claim(`the text of ${e.place}`, e.file) : claim(e.url, e.file)
	);
}
/** @type {Entry[]} what is published: no drafts */
const LIVE = ALL.filter((e) => !e.draft);
/** @type {Entry[]} what is published and shown as an object in a room: not a place's own text */
const ITEMS = LIVE.filter((e) => !kindOf.get(e.kind).index);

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
// A kind has an index page when it has a path of its own, its place is open and it has something
// published; a place has a page when it is open. Nothing is shown empty.
const listed = (k) =>
	!!k.path && active(placeOf.get(k.place)) && LIVE.some((e) => e.kind === k.id && open(e));
const kind = (id) => kindOf.get(id);
/**
 * Published entries, in room order (`order`, then newest first). By kind, by place, or all.
 * A room asks for its place's entries; a kind's index page asks for its kind's. A place's own
 * text is not among them (see intro()).
 * @param {{ kind?: string, place?: string }} [by]
 */
const entries = ({ kind: k, place: p } = {}) =>
	ITEMS.filter((e) => (!k || e.kind === k) && (!p || e.place === p));
/** A place's own text (the bio is the Apartment's), published, or undefined. */
const intro = (id) => LIVE.find((e) => e.place === id && kindOf.get(e.kind).index);
/** One published entry by its URL. */
const entry = (url) => LIVE.find((e) => e.url === url);
/** An entry's body: the Svelte component mdsvex compiled from its markdown. */
const body = (e) => bodies[e.file]().then((m) => m.default ?? m);

/**
 * Every page but the home page and the directory, by its address: a place's section, a kind's
 * index, or an entry.
 * @type {Map<string, { view: 'place', place: Place, intro: Entry | undefined, entries: Entry[] } | { view: 'kind', kind: Kind, entries: Entry[] } | { view: 'entry', entry: Entry }>}
 */
const PAGES = new Map([
	...places().map((p) => [
		p.url,
		{ view: 'place', place: p, intro: intro(p.id), entries: entries({ place: p.id }) }
	]),
	...KINDS.filter(listed).map((k) => [
		k.url,
		{ view: 'kind', kind: k, entries: entries({ kind: k.id }) }
	]),
	...ITEMS.filter(open).map((e) => [e.url, { view: 'entry', entry: e }])
]);
/** What an address stands for (see PAGES), or null when there is no such page. */
const resolve = (url) => PAGES.get(url) ?? null;

// The old site's index pages, by their new addresses.
const MOVED = [
	['/blog', '/writing'],
	['/projects/science', '/writing'],
	['/projects/art-and-design', '/art'],
	['/resume', '/about/career']
];
/**
 * Every page to prerender and list in the sitemap, and the redirects from former addresses.
 * @returns {{ pages: string[], redirects: { from: string, to: string }[] }}
 */
const paths = () => {
	const pages = ['/', ...PAGES.keys(), '/directory'];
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
	intro,
	body,
	resolve,
	paths
};
