import Stage from '$lib/components/reading/dev/Stage.svelte';
import Directory from '$lib/components/Directory.svelte';
import Listing from '$lib/components/Listing.svelte';
import Lost from '$lib/components/Lost.svelte';
import { S, say } from '$lib/city/core/copy.js';
import { entries, kind, place, places } from '$lib/content';

// The pages that list things, with the real content (src/lib/content): a kind's index, a
// place's page grouped by kind, the directory, and the Lost & Found. Without 3D these are the
// documents beside the rail; with the city running only the directory and the Lost & Found show.

export default {
	title: 'Reading/Lists',
	parameters: { layout: 'fullscreen' },
	decorators: [
		(_, { args }) => ({ Component: Stage, props: { room: args.room, group: args.group } })
	],
	argTypes: {
		room: { table: { disable: true } },
		group: { table: { disable: true } }
	}
};

const essays = kind('essay'),
	library = place('library');

export const KindIndex = {
	name: "A kind's index",
	render: (args) => ({ Component: Listing, props: args }),
	args: {
		room: 'library',
		group: essays.name,
		title: essays.name,
		intro: essays.summary,
		entries: entries({ kind: 'essay' })
	}
};
export const Place = {
	name: "A place's page",
	render: (args) => ({ Component: Listing, props: args }),
	args: {
		room: 'library',
		group: null,
		title: library.name,
		intro: library.desc,
		kicker: say(S.listing.inPlace, { place: library.where.toLowerCase() }),
		entries: entries({ place: 'library' }),
		byKind: true
	}
};
export const TheDirectory = {
	name: 'Directory',
	render: (args) => ({ Component: Directory, props: args }),
	args: {
		room: 'services',
		group: S.directory.title,
		sections: places().map((p) => ({ place: p, entries: entries({ place: p.id }) }))
	}
};
export const LostAndFound = {
	name: 'Lost & Found',
	render: (args) => ({ Component: Lost, props: args }),
	args: { room: 'services', group: S.lost.title, status: 404 },
	argTypes: { status: { control: 'number' } }
};
