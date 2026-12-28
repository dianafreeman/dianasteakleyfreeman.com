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
// one (/about/career/<slug>). A kind with `top: true` serves its entries at /<slug> instead. A
// kind that `lists` another is at that kind's address in place of its index page, and the listed
// entries are its children: the résumé is /about/career, and each chapter under it comes back to
// it. A kind with `intro: true` also leads its place's page (the bio, on /about).
//
// The frontmatter of every file is read with mdsvex's ?metadata import (no body is compiled or
// bundled for a list); an entry's body, a Svelte component, loads on demand with body().

/** @typedef {import('./schema.js').Kind & { url: string | null }} Kind url: its index page's address */
/** @typedef {import('./schema.js').Place & { url: string | null }} Place url: its section's address */
/**
 * @typedef {import('./schema.js').Frontmatter & {
 *   slug: string, file: string, place: string, label: string, verb: string, url: string,
 *   parent: { title: string, url: string } | null
 * }} Entry parent: the entry that lists it (a chapter's résumé)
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
	return { ...c, section, url: c.top ? null : `/${[section, c.path].filter(Boolean).join('/')}` };
});
const kindOf = new Map(KINDS.map((k) => [k.id, k]));
KINDS.forEach((k) => {
	if (!k.lists) return;
	const of = kindOf.get(k.lists);
	if (!of?.path) throw new Error(`kinds.json: ${k.id} lists ${k.lists}, which needs a path`);
	if (k.top || k.path)
		throw new Error(
			`kinds.json: ${k.id} is at the address of ${k.lists}, so it takes no top or path`
		);
	of.listedBy = k.id;
});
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
		const url = kind.top
			? `/${slug}`
			: kind.lists
				? kindOf.get(kind.lists).url
				: `${kind.url}/${slug}`;
		return {
			...fm,
			slug,
			file,
			place: kind.place,
			label: fm.category ? S.categories[fm.category] : kind.label, // an organization says its category
			verb: say(kind.verb, { n: fm.order }),
			url,
			parent: null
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
	// URL, and a place has one intro and a listed kind one entry listing it.
	const seen = new Map();
	const claim = (what, by) => {
		if (seen.has(what)) throw new Error(`${by} and ${seen.get(what)} both want ${what}`);
		seen.set(what, by);
	};
	claim('/directory', 'the directory');
	PLACES.forEach((p) => p.url && claim(p.url, `places.json ${p.id}`));
	KINDS.forEach((k) => k.path && !k.listedBy && claim(k.url, `kinds.json ${k.id}`));
	ALL.forEach((e) => {
		claim(e.url, e.file);
		if (kindOf.get(e.kind).intro) claim(`the intro of ${e.place}`, e.file);
	});
}
/** @type {Entry[]} what is published: no drafts */
const LIVE = ALL.filter((e) => !e.draft);
// Each listed entry knows the published entry that lists it.
LIVE.forEach((e) => {
	const by = kindOf.get(e.kind).listedBy,
		p = by && LIVE.find((q) => q.kind === by);
	if (p) e.parent = { title: p.title, url: p.url };
});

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
// A kind has an index page when it has a path of its own, no entry lists it, its place is open and
// it has something published; a place has a page when it is open. Nothing is shown empty.
const listed = (k) =>
	!!k.path &&
	!k.listedBy &&
	active(placeOf.get(k.place)) &&
	LIVE.some((e) => e.kind === k.id && open(e));
const kind = (id) => kindOf.get(id);
/**
 * Published entries, in room order (`order`, then newest first). By kind, by place, or all.
 * A room asks for its place's entries; a kind's index page asks for its kind's.
 * @param {{ kind?: string, place?: string }} [by]
 */
const entries = ({ kind: k, place: p } = {}) =>
	LIVE.filter((e) => (!k || e.kind === k) && (!p || e.place === p));
/** The entry that leads a place's page (the Apartment's bio), published, or undefined. */
const intro = (id) => LIVE.find((e) => e.place === id && kindOf.get(e.kind).intro);
/** One published entry by its URL. */
const entry = (url) => LIVE.find((e) => e.url === url);
/** An entry's body: the Svelte component mdsvex compiled from its markdown. */
const body = (e) => bodies[e.file]().then((m) => m.default ?? m);

/**
 * Every page but the home page and the directory, by its address: a place's section, a kind's
 * index, or an entry. A place's page lists its entries but its intro, which leads it, and the
 * entries another lists (the chapters are on the résumé).
 * @type {Map<string, { view: 'place', place: Place, intro: Entry | undefined, entries: Entry[] } | { view: 'kind', kind: Kind, entries: Entry[] } | { view: 'entry', entry: Entry }>}
 */
const PAGES = new Map([
	...places().map((p) => {
		const i = intro(p.id);
		return [
			p.url,
			{
				view: 'place',
				place: p,
				intro: i,
				entries: entries({ place: p.id }).filter((e) => e !== i && !e.parent)
			}
		];
	}),
	...KINDS.filter(listed).map((k) => [
		k.url,
		{ view: 'kind', kind: k, entries: entries({ kind: k.id }) }
	]),
	...LIVE.filter(open).map((e) => [e.url, { view: 'entry', entry: e }])
]);
/** What an address stands for (see PAGES), or null when there is no such page. */
const resolve = (url) => PAGES.get(url) ?? null;

// The old site's index pages, by their new addresses.
const MOVED = [
	['/blog', '/writing'],
	['/projects/science', '/writing'],
	['/projects/art-and-design', '/art']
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
