import EntryStory from '$lib/components/reading/dev/EntryStory.svelte';
import Stage from '$lib/components/reading/dev/Stage.svelte';
import { allPlaces } from '$lib/content';
import * as sample from './samples.js';

// The reading surface, one page per kind of content: the sheet (src/lib/components/reading/
// Surface.svelte) over a stand-in for the blurred room, with the head, a body of blocks and the
// footer from the story's args (dev/EntryStory.svelte renders them the way components/
// Entry.svelte renders an entry). The room sets the accent and the way back; the blocks are
// editable in the controls. The phone layout shows with the viewport toolbar.

export default {
	title: 'Reading/Pages',
	component: EntryStory,
	parameters: { layout: 'fullscreen' },
	decorators: [
		(_, { args }) => ({ Component: Stage, props: { room: args.room, group: args.kicker } })
	],
	argTypes: {
		room: {
			control: 'select',
			options: allPlaces().map((p) => p.id),
			description: 'The room the page opens from: its accent and the way back'
		},
		kicker: { control: 'text', description: 'The group: Essays, Research, Talks' },
		title: { control: 'text' },
		dek: { control: 'text', description: 'One or two sentences on what this is' },
		byline: { control: 'text' },
		kind: {
			control: 'text',
			description: 'Shown in the meta line when it differs from the kicker'
		},
		venue: { control: 'text', description: 'Where it was published or given' },
		year: { control: 'text' },
		blocks: { control: 'object', description: 'The body, as blocks (see Blocks.svelte)' },
		note: { control: 'text', description: 'A closing line in italics' },
		next: { control: 'text', description: "The next page's title, or empty" }
	}
};

const page = (args, name) => ({ name, args });

export const Essay = page(sample.ESSAY, 'Essay');
export const Research = page(sample.RESEARCH, 'Research');
export const CaseStudy = page(sample.CASE_STUDY, 'Case study');
export const Talk = page(sample.TALK, 'Talk');
export const Poem = page(sample.POEM, 'Poem');
export const Art = page(sample.ART, 'Art');
export const Resource = page(sample.RESOURCE, 'Resource');
export const CareerChapter = page(sample.CHAPTER, 'Career chapter');
export const About = page(sample.ABOUT, 'About');
export const Contact = page(sample.CONTACT, 'Contact');
export const Feedback = page(sample.FEEDBACK, 'Feedback');
export const Configuration = page(sample.CONFIGURATION, 'Configuration');
