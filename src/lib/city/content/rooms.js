import { entries } from '$lib/content';
import { S } from '../core/copy.js';

// What each open place's room holds, in the shape the room kit reads (build/room-kit: id, type,
// title and whatever else its room reads), from the place's published entries in room order.
// Each also carries `data`, what the city opens and the rail lists: the entry itself, or for
// City Hall's Directory and Lost & Found, the page it opens. `listed: false` keeps those two out
// of the rail, since they are pages of the site and not entries. The stories fill the rooms from
// here too (stories/lib/city/build/room-kit).

// A place's entries as the kit reads them: its type for each of the site's kinds, and whatever
// else the room reads from an entry (more).
const shaped = (place, types, more = () => ({})) =>
	entries({ place }).map((e) => ({
		id: e.slug,
		type: types[e.kind],
		title: e.title,
		listed: true,
		...more(e),
		data: e
	}));

// The Apartment's rail is the bio, the résumé and the contact letter, found by their slugs (bio,
// resume, contact). The chapters are parts of the résumé: cards on its pinboard that open their
// pages, but not rows in the rail (the résumé's page links them). A chapter's year is apart from
// its name on its card: the content has them as one title, "2019 · Ascent".
const home = () =>
	shaped(
		'home',
		{ about: 'bio', resume: 'resume', contact: 'contact', chapter: 'chapter' },
		(e) => {
			if (e.kind !== 'chapter') return {};
			const [year, name] = e.title.split(' · ');
			return { ...(name && { year, title: name }), listed: false };
		}
	);

// City Hall knows its objects by id. The site's pages are given the ids nearest to them: the
// privacy page is the policy on the notice board, and Configuration, where the settings are,
// is window 2. Feedback has no object here: it is the Community Center's voting booth once its
// entry moves there, and until then it is only in the rail. Nothing on the site is the plaque
// (about-this-site) yet.
const HALL_IDS = { privacy: 'privacy-policy', configuration: 'privacy-settings' };
const page = (id, type, title, url) => ({
	id,
	type,
	title,
	data: { title, url },
	listed: false
});
const cityhall = () => [
	...shaped('services', { page: 'service' }, (e) => ({ id: HALL_IDS[e.slug] ?? e.slug })),
	page('directory', 'notice', S.directory.title, '/directory'),
	page('lost-and-found', 'hidden', S.lost.title, '/404')
];

// Research is all shown as journal volumes: the content has no kind for a book chapter, and no
// venue, so each volume's spine says Journal. The poetry booth shows one video poem at most.
const library = () =>
	shaped('library', { research: 'journal', essay: 'essay', poem: 'video-poem' });

// A talk with no video is one with a program to see instead.
const theatre = () =>
	shaped('hall', { talk: 'talk' }, (e) => ({
		meta: e.venue,
		...(!e.video && { recorded: false })
	}));

// An organization's category is its color and icon on the board.
const community = () =>
	shaped('community', { resource: 'organization' }, (e) => ({ kind: e.category }));

// Each open place's room in the kit, and what fills it.
const ROOMS = {
	home: { room: 'home', content: home },
	services: { room: 'cityhall', content: cityhall },
	workshop: { room: 'workshop', content: () => shaped('workshop', { 'case-study': 'project' }) },
	library: { room: 'library', content: library },
	hall: { room: 'theatre', content: theatre },
	community: { room: 'community', content: community }
};

/**
 * The room behind a place's door: the kit's id for it and what fills it, or null for a place
 * with no room.
 * @param {string} place
 * @returns {{ room: string, content: object[] } | null}
 */
const roomFor = (place) => {
	const r = ROOMS[place];
	return r ? { room: r.room, content: r.content() } : null;
};

export { roomFor };
