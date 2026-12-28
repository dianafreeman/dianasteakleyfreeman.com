import * as v from 'valibot';
import kinds from '$content/kinds.json';

// What the content files may say. Every markdown file's frontmatter, kinds.json and places.json
// are checked against these when the content layer loads (at build, since every page is
// prerendered), so a bad field fails the build naming the file and the field.

const KIND_IDS = kinds.map((k) => k.id);
const line = v.pipe(v.string('must be text'), v.trim(), v.minLength(1, 'must not be empty'));
const slug = v.pipe(
	v.string('must be text'),
	v.regex(/^[a-z0-9-]+$/, 'lowercase letters, digits and dashes')
);
const path = v.pipe(v.string('must be text'), v.startsWith('/', 'must start with /'));

/**
 * @typedef {object} Frontmatter
 * @property {string} title
 * @property {string} kind one of kinds.json's ids: the object in the room and the verb on its button
 * @property {string} [date] YYYY-MM-DD
 * @property {string} summary one or two sentences: the rail, the card, the page head and the search snippet
 * @property {string} [link] the work itself, if it lives elsewhere
 * @property {string} [image] a file in static/images
 * @property {number} [order] position in the room's spatial sweep; unordered entries follow, newest first
 * @property {boolean} draft
 * @property {string[]} was former paths, redirected to the entry
 * @property {string[]} [tags]
 * @property {string} [venue] where it was published or given: the journal, publisher, conference
 * @property {string} [doi] a research article's DOI
 * @property {string} [citation] how to cite it (APA), copied by the page's button
 * @property {string} [video] a recording on YouTube or Vimeo, by its URL; the page shows it behind a facade
 * @property {string} [note] a closing line under the body (where it first ran, a disclaimer)
 * @property {'cause'|'community'|'resource'} [category] an organization's color and icon at the Community Center, and its label in the rail, tray and page
 */
const Entry = v.strictObject({
	title: line,
	kind: v.picklist(KIND_IDS, `must be one of ${KIND_IDS.join(', ')}`),
	date: v.optional(v.pipe(v.string('must be text'), v.isoDate('a date as YYYY-MM-DD'))),
	summary: v.pipe(line, v.maxLength(300, 'at most 300 characters')),
	link: v.optional(v.pipe(v.string('must be text'), v.url('a full URL'))),
	image: v.optional(line),
	order: v.optional(v.pipe(v.number('must be a number'), v.integer('must be whole'))),
	draft: v.optional(v.boolean('true or false'), false),
	was: v.optional(
		v.pipe(
			v.union([path, v.array(path)]),
			v.transform((w) => [].concat(w))
		),
		[]
	),
	tags: v.optional(v.array(line)),
	venue: v.optional(line),
	doi: v.optional(line),
	citation: v.optional(line),
	video: v.optional(v.pipe(v.string('must be text'), v.url('a full URL'))),
	note: v.optional(line),
	category: v.optional(
		v.picklist(['cause', 'community', 'resource'], 'cause, community or resource')
	)
});

/**
 * @typedef {object} Kind
 * @property {string} id what frontmatter's `kind` says
 * @property {string} label shown in the rail and on the page
 * @property {string} verb the button's label ("Read the essay"); {n} is the entry's order
 * @property {string} place the place whose room shows entries of this kind
 * @property {boolean} top entries are served at /<slug>, with no index page
 * @property {boolean} intro the entry also leads its place's page (the bio, on /about)
 * @property {string} [lists] a kind with a path whose entries this one lists: the entry is at that
 *   kind's address in place of its index page, and those entries come back to it (the résumé)
 * @property {string} [section] the first segment of entries' URLs, when not the place's path
 * @property {string} [path] a segment under the section, for entries' URLs and the index page
 * @property {string} [name] the index page's title
 * @property {string} [summary] the index page's description
 * @property {string} [schema] the schema.org type for the page's JSON-LD
 */
const Kind = v.strictObject({
	id: slug,
	label: line,
	verb: line,
	place: slug,
	top: v.optional(v.boolean('true or false'), false),
	intro: v.optional(v.boolean('true or false'), false),
	lists: v.optional(slug),
	section: v.optional(slug),
	path: v.optional(slug),
	name: v.optional(line),
	summary: v.optional(line),
	schema: v.optional(line)
});

/**
 * @typedef {object} Place
 * @property {string} id
 * @property {string} [path] the section it shows, by its address (/about); needed once it opens
 * @property {string} nav the rail label
 * @property {'launch'|'talks'|'later'} stage places not open yet stay dark and unlisted
 * @property {string} district
 * @property {string} name
 * @property {string} where the room title
 * @property {string} kind the building (build/places.js)
 * @property {number} x
 * @property {number} z
 * @property {number} w the front's width
 * @property {number} d the depth behind it
 * @property {number} h
 * @property {string} color
 * @property {string} sw the sign's color
 * @property {string} desc
 * @property {'south'|'east'|'north'|'west'} [face] which way the front faces (south when not given)
 * @property {string} [accent] the color its pages use for the kicker, links and rules
 */
const Place = v.looseObject({
	id: slug,
	path: v.optional(slug),
	nav: line,
	stage: v.picklist(['launch', 'talks', 'later'], 'launch, talks or later'),
	district: slug,
	name: line,
	where: line,
	kind: line,
	x: v.number(),
	z: v.number(),
	w: v.number(),
	d: v.number(),
	h: v.number(),
	color: line,
	sw: line,
	desc: line,
	face: v.optional(v.picklist(['south', 'east', 'north', 'west'], 'south, east, north or west')),
	accent: v.optional(v.pipe(v.string('must be text'), v.hexColor('a hex color')))
});

// Checks a value, or throws naming where it came from and the field at fault.
const check = (schema, value, where) => {
	const r = v.safeParse(schema, value);
	if (r.success) return r.output;
	const i = r.issues[0],
		at = i.path?.map((p) => p.key).join('.');
	throw new Error(`${where}: ${at ? at + ' ' : ''}${i.message}`);
};

export { Entry, Kind, Place, check };
