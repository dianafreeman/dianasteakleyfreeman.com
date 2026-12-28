import RoomStage from '$lib/city/dev/RoomStage.svelte';
import { roomFor } from '$lib/city/content/rooms.js';
import { range } from '$lib/city/dev/stories.js';

// The rooms behind the doors (src/lib/city/build/room-kit). Each is filled as the city fills it,
// from its place's entries (content/rooms.js gives them the shape the kit reads), and stands on
// RoomStage under the kit's own lights. Drag to turn the camera, right-drag to pan, scroll to
// zoom.

const stage = (place, list) => ({
	Component: RoomStage,
	props: { room: roomFor(place).room, entries: list ?? roomFor(place).content }
});
const ofType = (place, type) => roomFor(place).content.filter((e) => e.type === type);
const CATEGORIES = ['cause', 'community', 'resource'];
// The Workshop lays out one to six benches, the Theatre one to eight posters, the Library one to
// ten publications and one to six essays, and the Community Center one to twelve organizations.
// Past the real entries, stand-ins fill the count, with whatever else the room reads (more).
const some = (list, n, type, name, more = () => ({})) =>
	Array.from(
		{ length: n },
		(_, i) =>
			list[i] ?? {
				id: `${type}-${i + 1}`,
				type,
				title: `[${name} title ${i + 1}]`,
				...more(i)
			}
	);

export default {
	title: 'Buildings/Rooms',
	parameters: { layout: 'fullscreen' }
};

export const Apartment = { render: () => stage('home') };

export const CityHall = { name: 'City Hall', render: () => stage('services') };

export const Workshop = {
	args: { projects: ofType('workshop', 'project').length },
	argTypes: { projects: range(1, 6, 1) },
	render: ({ projects: n }) =>
		stage('workshop', some(ofType('workshop', 'project'), n, 'project', 'Project'))
};

export const Library = {
	args: {
		publications: ofType('library', 'journal').length,
		essays: ofType('library', 'essay').length
	},
	argTypes: { publications: range(1, 10, 1), essays: range(1, 6, 1) },
	render: ({ publications, essays }) =>
		stage('library', [
			...some(ofType('library', 'journal'), publications, 'journal', 'Publication'),
			...some(ofType('library', 'essay'), essays, 'essay', 'Essay'),
			...ofType('library', 'video-poem')
		])
};

export const Theatre = {
	args: { talks: ofType('hall', 'talk').length },
	argTypes: { talks: range(1, 8, 1) },
	render: ({ talks: n }) => stage('hall', some(ofType('hall', 'talk'), n, 'talk', 'Talk'))
};

// Up to four organizations are large cards in one row; five to twelve are small cards in two.
// Feedback's entry is still City Hall's in the content, so the story brings it to the voting
// booth.
export const CommunityCenter = {
	name: 'Community Center',
	args: { organizations: ofType('community', 'organization').length },
	argTypes: { organizations: range(1, 12, 1) },
	render: ({ organizations: n }) =>
		stage('community', [
			...roomFor('services').content.filter((e) => e.id === 'feedback'),
			...some(ofType('community', 'organization'), n, 'organization', 'Organization', (i) => ({
				kind: CATEGORIES[i % 3]
			}))
		])
};
