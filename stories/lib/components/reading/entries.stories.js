import Stage from '$lib/components/reading/dev/Stage.svelte';
import Entry from '$lib/components/Entry.svelte';
import { body, entries, entry, kind } from '$lib/content';

// Every published entry as its page, from its own markdown (src/content): pick one by its
// address. The body is the component mdsvex compiles, loaded when the story opens, so this is
// the page as the site shows it, on the stand-in room.

const all = entries();
const group = (e) => kind(e.kind).name ?? e.label;

export default {
	title: 'Reading/Entries',
	parameters: { layout: 'fullscreen' },
	decorators: [
		(_, { args }) => {
			const e = entry(args.url) ?? all[0];
			return { Component: Stage, props: { room: e.place, group: group(e) } };
		}
	],
	argTypes: {
		url: { control: 'select', options: all.map((e) => e.url), description: "The entry's address" }
	}
};

export const AnEntry = {
	name: 'An entry',
	args: { url: all[0].url },
	loaders: [
		async ({ args }) => {
			const e = entry(args.url) ?? all[0];
			return { entry: e, body: await body(e) };
		}
	],
	render: (args, { loaded }) => ({
		Component: Entry,
		props: { entry: loaded.entry, body: loaded.body }
	})
};
