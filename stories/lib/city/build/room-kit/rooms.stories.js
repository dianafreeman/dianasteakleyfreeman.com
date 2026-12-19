import RoomStage from '$lib/city/dev/RoomStage.svelte';
import { entries } from '$lib/content';
import { range } from '$lib/city/dev/stories.js';

// The rooms from the room kit (src/lib/city/build/room-kit), which are to replace the rooms under
// Buildings/Rooms. Each is filled with its place's entries from the content layer (src/lib/content),
// given the shape the kit reads (id, type, title), and stands on RoomStage under the kit's own
// lights. Drag to turn the camera, right-drag to pan, scroll to zoom.

// A place's entries as the kit reads them: its type for each of the site's kinds.
const shaped = (place, types) =>
	entries({ place }).map((e) => ({ id: e.slug, type: types[e.kind], title: e.title }));

const projects = shaped('workshop', { 'case-study': 'project' });
// The Workshop lays out one to six benches. Past the real projects, stand-ins fill the count.
const some = (list, n, type, name) =>
	Array.from(
		{ length: n },
		(_, i) => list[i] ?? { id: `${type}-${i + 1}`, type, title: `[${name} title ${i + 1}]` }
	);

export default {
	title: 'Buildings/New rooms',
	parameters: { layout: 'fullscreen' }
};

export const Workshop = {
	args: { projects: projects.length },
	argTypes: { projects: range(1, 6, 1) },
	render: ({ projects: n }) => ({
		Component: RoomStage,
		props: { room: 'workshop', entries: some(projects, n, 'project', 'Project') }
	})
};

// Research is all shown as journal volumes: the content has no kind for a book chapter, and no
// venue, so each volume's spine says Journal.
export const Library = {
	render: () => ({
		Component: RoomStage,
		props: {
			room: 'library',
			entries: shaped('library', { research: 'journal', essay: 'essay', poem: 'video-poem' })
		}
	})
};
