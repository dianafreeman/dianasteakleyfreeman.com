import { kind, place } from '$lib/content';
import { S, say } from '$lib/city/core/copy.js';

// What the sheet's bar says for a route: the room the page belongs to (its accent), the
// breadcrumb (the room, then the group: a kind's index, so none for the kinds served at the
// top level) and the way back. From the page's load data
// (src/routes/**/+page.js): an entry, a kind's index, a place, the directory, or nothing (the
// Lost & Found, the home page). The directory and the Lost & Found are City Hall's.
const HALL = 'services';

/** The way back from a room, worded for it: "Back to City Hall", "Back to the library". */
const backLabel = (p) =>
	p.id === HALL ? S.room.backHall : say(S.room.backTo, { place: p.where.toLowerCase() });
/** The way back from an entry: to the entry that lists it (a chapter's résumé), or its room. */
const backFrom = (entry, room) =>
	entry.parent
		? {
				label: say(S.room.backTo, { place: entry.parent.title.toLowerCase() }),
				href: entry.parent.url
			}
		: { label: backLabel(room), href: room.url };

/**
 * @param {object} data the route's data
 * @param {{ inCity: boolean }} o inCity: the page is open over the city, so the way back is the
 *   close button (the city closes it by address); otherwise it is a link.
 * @returns {{ room: object | null, crumb: { label: string, href?: string }[], close: { label: string, href?: string } | null }}
 */
const where = (data, { inCity }) => {
	const view = data?.view;
	if (view === 'city') return { room: null, crumb: [], close: null };
	const room =
		view === 'entry' || view === 'kind' || view === 'place' ? place(data.place) : place(HALL);
	const crumb = [{ label: room.where, href: room.url }];
	if (view === 'entry') {
		const k = kind(data.entry.kind),
			up = data.entry.parent;
		if (up) crumb.push({ label: up.title, href: up.url });
		else if (k.path) crumb.push({ label: k.name, href: k.url });
	} else if (view === 'kind') crumb.push({ label: data.kind.name });
	else if (view === 'directory') crumb.push({ label: S.directory.title });
	else if (view !== 'place') crumb.push({ label: S.lost.title });
	const back = view === 'entry' && backFrom(data.entry, room);
	const close = back ? (inCity ? { label: back.label } : back) : { label: S.lost.city, href: '/' };
	return { room, crumb, close };
};

export { backFrom, backLabel, where };
