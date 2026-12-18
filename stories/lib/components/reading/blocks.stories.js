import BlockStory from '$lib/components/reading/dev/BlockStory.svelte';
import Stage from '$lib/components/reading/dev/Stage.svelte';
import { allPlaces } from '$lib/content';
import * as sample from './samples.js';

// Each block of the reading surface on its own, after a paragraph of prose for context: its
// props are the controls (dev/BlockStory.svelte renders one block through Blocks.svelte).

export default {
	title: 'Reading/Blocks',
	component: BlockStory,
	render: (args) => ({ Component: BlockStory, props: { lead: args.lead, block: args } }),
	parameters: { layout: 'fullscreen' },
	decorators: [
		(_, { args }) => ({ Component: Stage, props: { room: args.room, group: 'Essays' } })
	],
	args: { room: 'library', lead: true },
	argTypes: {
		room: { control: 'select', options: allPlaces().map((p) => p.id) },
		lead: { control: 'boolean', description: 'A paragraph of prose before the block' },
		t: { table: { disable: true } }
	}
};

const block = (args, name) => ({ name, args });

export const Points = block(
	sample.ESSAY_BLOCKS.find((b) => b.t === 'points'),
	'Points'
);
export const Stanza = block(
	sample.ESSAY_BLOCKS.find((b) => b.t === 'stanza'),
	'Stanza'
);
export const Quote = block(
	{
		t: 'quote',
		text: 'The things we build become the places we live.',
		cite: 'From the welcome'
	},
	'Quote'
);
export const Figure = block(
	sample.CASE_STUDY.blocks.find((b) => b.t === 'figure'),
	'Figure'
);
export const Gallery = block(
	sample.ART.blocks.find((b) => b.t === 'gallery'),
	'Gallery'
);
export const Video = block(
	sample.TALK.blocks.find((b) => b.t === 'video'),
	'Video'
);
export const VideoFile = block(
	{
		t: 'video',
		src: '/video/sample.mp4',
		captions: '/video/sample.vtt',
		poster: '/images/distant-together-screencap.jpg',
		title: "A recording of the site's own",
		caption:
			'A file served by the site, with its captions track (the sample file is not in the repo).'
	},
	'Video: a file'
);
export const Article = block(sample.ARTICLE, 'Article card');
export const Abstract = block(sample.ABSTRACT, 'Abstract and plain language');
export const Resources = block(
	sample.ESSAY_BLOCKS.find((b) => b.t === 'resources'),
	'Resources'
);
export const ContactForm = block({ t: 'form', form: 'contact' }, 'Contact form');
export const FeedbackForm = block({ t: 'form', form: 'feedback' }, 'Feedback form');
export const Settings = block({ t: 'settings' }, 'Settings');
