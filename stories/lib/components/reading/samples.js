import { S } from '$lib/city/core/copy.js';

// Sample pages for the reading stories, one per kind of content, as blocks (the shape
// src/lib/components/reading/Blocks.svelte renders). The essay is the handoff's; the rest is
// sample copy standing in for pages still to be written.

const ESSAY_BLOCKS = [
	{ t: 'p', text: 'We have become accustomed to reading the latest headlines from a newsfeed.' },
	{
		t: 'p',
		text: "Discussions of disaster, mass tragedy, and political scandal used to remain comfortably quarantined behind an anchor's desk. Now, social media has outperformed traditional journalism in its influence over how we consume and share information — social, personal, political, or otherwise."
	},
	{
		t: 'p',
		text: 'My own feeds have been especially relentless, this year, in presenting headlines of harassment, abuse, gun violence, and natural disaster. In fact, I have taken a few respite periods from my accounts when the weight of watching personal and/or national traumas unfold from behind a computer screen becomes too upsetting to maintain.'
	},
	{
		t: 'p',
		text: 'This type of technology can be great. It allows communities to mobilize and communicate around shared interests, it provides a space to share common experiences, and it can promote a sense of community.'
	},
	{
		t: 'p',
		text: 'But managing the influx of emotional and poignant news can be overwhelming. Close friends of mine have chosen to disconnect entirely from social media, and I empathize deeply with their reasons for doing so. For me, completely "unplugging" would create a different set of personal and professional obstacles, making it an unrealistic long-term solution.'
	},
	{
		t: 'p',
		text: 'As the web continues to expand and evolve, there will never be one "right way" to practice self-care on the internet. But however you choose to engage (or not) with the era of #InsertCrisisHere, a few important points still bear repeating.'
	},
	{
		t: 'points',
		items: [
			{
				lead: 'Follow the Airplane Rule — "Put your own oxygen mask on first".',
				text: 'Everyone needs help sometimes — including you. It can be powerful to reach out to other survivors, participate in protests, and make your story and voice heard; it is equally important to take care of yourself too.'
			},
			{
				lead: 'Choose your words carefully.',
				text: 'When you talk about the outcome of a tragedy, or the actions of a perpetrator you are also describing the experience of a survivor. Be mindful of how you describe a disaster, an assailant, or an affected community. Chances are, those survivors are on the internet too.'
			},
			{
				lead: 'Trauma is an experience, not an event;',
				text: 'your experience — no matter what it is — is valid. You may find yourself feeling anxious, scared, or ashamed. You may experience guilt over your own contributions — or lack thereof — to conversations that affect you.'
			}
		]
	},
	{
		t: 'stanza',
		lines: [
			'You do not owe your story to anyone.',
			'You do not owe your comment to anyone.',
			'And you are NOT alone.'
		]
	},
	{
		t: 'resources',
		intro:
			'If you or someone you love is in crisis, please call 9-1-1 or go to the nearest emergency room.',
		items: [
			{ name: 'National Sexual Assault Hotline', phone: '1-800-656-4673' },
			{ name: 'SAMHSA Disaster Distress Helpline', phone: '1-800-985-5990' },
			{ name: 'National Suicide Prevention Lifeline', phone: '1-800-273-TALK (8255)' }
		]
	}
];

const ESSAY = {
	room: 'library',
	kicker: 'Essays',
	title: 'Digital Self-Care in the Era of #InsertCrisisHere',
	dek: 'On staying informed without being overwhelmed, when every crisis arrives through the feed.',
	byline: S.identity.name,
	kind: 'Essay',
	venue: 'PsyberGuide',
	year: '2018',
	blocks: ESSAY_BLOCKS,
	note: 'The views reflected in this article reflect those of the contributor, not the affiliated institution or project.',
	next: 'What ELIZA can teach us about therapeutic AI.'
};

const ARTICLE = {
	t: 'article',
	href: 'https://www.sciencedirect.com/science/article/pii/S0165032719311462',
	label: 'Read the article',
	journal: 'Journal of Affective Disorders',
	year: '2020',
	doi: '10.1000/182',
	citation:
		'Steakley-Freeman, D. M., et al. (2020). Understanding perceived barriers to treatment from web browsing behavior. Journal of Affective Disorders. https://doi.org/10.1000/182'
};

const ABSTRACT = {
	t: 'abstract',
	abstract:
		'Perceived barriers to psychological treatment were classified from ten days of web browsing history in a sample of 255 participants. Models trained on browsing features reached an average area under the curve of 0.86.',
	plain:
		'People who feel that getting help is out of reach browse the web differently. Ten days of browsing history, with permission, was enough for a program to tell who felt that way, most of the time.'
};

const RESEARCH = {
	room: 'library',
	kicker: 'Research',
	title: 'Understanding perceived barriers to treatment from web browsing behavior',
	dek: 'Ten days of browsing history from 255 people classified who perceived high barriers to psychological treatment, with an average AUC of 0.86.',
	byline: S.identity.name,
	kind: 'Research',
	venue: 'Journal of Affective Disorders',
	year: '2020',
	blocks: [
		ARTICLE,
		ABSTRACT,
		{ t: 'h2', text: 'Why it matters' },
		{
			t: 'p',
			text: 'Most people who could use psychological treatment never reach it, and the reasons they give are practical: cost, time, not knowing where to start, not being sure it would help. Those reasons leave traces in how people use the web.'
		},
		{
			t: 'p',
			text: 'The study is a proof that the traces are readable. What should be done with that is a separate question, and the paper spends its discussion on it.'
		}
	],
	next: 'Social desirability, deceptive reporting, and awareness of problematic aggression'
};

const CASE_STUDY = {
	room: 'workshop',
	kicker: 'Projects',
	title: 'MOPIS',
	dek: 'The Museum Operations Platform and Interactive System: a hybrid Azure and on-premises platform powering 50+ exhibit stations, touchscreen kiosks and Raspberry Pi accessibility devices.',
	byline: S.identity.name,
	kind: 'Case study',
	year: '2025',
	blocks: [
		{
			t: 'p',
			text: 'An exhibit floor is a distributed system with visitors in it. Every station has to come up on its own in the morning, keep going when the network does not, and be fixable by someone on the floor without a laptop.'
		},
		{ t: 'h2', text: 'The shape of it' },
		{
			t: 'p',
			text: 'Content and configuration live in the cloud; the stations run from a local cache that the platform keeps in step, so an outage upstream changes nothing on the floor.'
		},
		{
			t: 'figure',
			src: '/images/DSF_VennDiagram.jpg',
			alt: 'A Venn diagram of three circles: software, systems and science, with society at the overlap.',
			caption: 'Where the platform sits: between the content team, the floor and the devices.'
		},
		{ t: 'h2', text: 'Accessibility as architecture' },
		{
			t: 'p',
			text: 'The Raspberry Pi devices give each station a tactile control and audio description. They speak the same protocol as the touchscreens, so a station does not know or care which one a visitor is using.'
		},
		{
			t: 'quote',
			text: 'The fix for a station that will not start is a power cycle, and the fix for everything else is in the dashboard.',
			cite: 'From the floor runbook'
		}
	],
	next: 'Obama.org overhaul'
};

const TALK = {
	room: 'hall',
	kicker: 'Talks',
	title: 'Multimodal by Design',
	dek: 'MCN 2026. On designing multimodal content delivery so exhibits work for every visitor.',
	byline: S.identity.name,
	kind: 'Talk',
	venue: 'MCN',
	year: '2026',
	blocks: [
		{
			t: 'video',
			url: 'https://www.youtube.com/watch?v=B5kujWyvwQs',
			title: 'Multimodal by Design, MCN 2026',
			poster: '/images/distant-together-screencap.jpg',
			caption: 'The recording, with captions. Nothing loads from YouTube until you press play.'
		},
		{
			t: 'p',
			text: 'The talk walks through three exhibits where the audio, the touch and the text were designed together rather than added one after another, and what that did to the schedule.'
		}
	],
	next: null
};

const POEM = {
	room: 'library',
	kicker: 'Poems',
	title: 'Make Them Hear You',
	dek: 'A cover of Make Them Hear You, from Ragtime, in memoriam.',
	byline: S.identity.name,
	kind: 'Poem',
	year: '2020',
	blocks: [
		{
			t: 'video',
			url: 'https://www.youtube.com/watch?v=B5kujWyvwQs',
			title: 'Make Them Hear You',
			poster: '/images/snapshot-make-them-hear-you.jpg'
		},
		{
			t: 'stanza',
			lines: ['Go out and tell our story.', 'Let it echo far and wide.', 'Make them hear you.']
		}
	],
	next: null
};

const ART = {
	room: 'gallery',
	kicker: 'Art',
	title: '"Rafiki To The Rescue" Cartoon Set',
	dek: "Self-care illustrations of Rafiki, a Yorkshire terrier, for One Mind PsyberGuide's 2019 mental wellness campaign.",
	byline: S.identity.name,
	kind: 'Art',
	year: '2020',
	blocks: [
		{
			t: 'p',
			text: 'Four cards, each a thing Rafiki would say if he could: be nice to yourself, pull through, take a nap, go outside.'
		},
		{
			t: 'gallery',
			images: [
				{ src: '/images/Rafiki.png', alt: 'Rafiki, a cartoon Yorkshire terrier, sitting.' },
				{
					src: '/images/ATII-hero.jpeg',
					alt: 'The Anti-Human Trafficking Intelligence Initiative hero graphic.',
					caption: 'The campaign header.'
				},
				{ src: '/images/homeScreenshot.png', alt: 'A screenshot of the old home page.' },
				{ src: '/images/OF_logo.jpg', alt: 'The Obama Foundation logo.' }
			]
		}
	],
	next: 'Anti-Human Trafficking Intelligence Initiative'
};

const RESOURCE = {
	room: 'community',
	kicker: 'Resources',
	title: 'Did you know that Google has Takeout?',
	dek: 'Every account has an export button. Where it is, what comes out, and what to do with it.',
	kind: 'Resource',
	year: '2022',
	blocks: [
		{
			t: 'p',
			text: 'Google Takeout is a page where you can ask for a copy of everything a Google account holds about you: mail, photos, location history, the lot. It arrives as a zip file a few hours later.'
		},
		{
			t: 'points',
			items: [
				{
					lead: 'Ask for it once a year.',
					text: 'The archive is the only full picture of the account there is.'
				},
				{ lead: 'Read the location history.', text: 'It is the part that surprises people.' }
			]
		}
	],
	next: '5 Women Whose Names'
};

const CHAPTER = {
	room: 'home',
	kicker: 'Career',
	title: '2021 · Obama Foundation',
	dek: "2021 to now. Founding engineer on the Product & Technology team, now Senior Lead Software Engineer. I lead the architecture of the software behind the Obama Presidential Center's exhibits.",
	kind: 'Career chapter',
	year: '2021',
	blocks: [
		{
			t: 'p',
			text: 'The chapter starts with a team of two and a museum that did not exist yet, and runs to opening day.'
		}
	],
	next: '2019 · Ascent'
};

const ABOUT = {
	room: 'home',
	kicker: 'Apartment',
	title: 'Who I am',
	dek: "I'm an engineer and social scientist. I build technology that serves people, and I treat accessibility and humane design as architectural requirements, not features.",
	kind: 'About',
	blocks: [
		{
			t: 'p',
			text: 'I came to software through research: first the psychology lab, then the data, then the systems that made the data. The through line is the people on both sides of the screen.'
		},
		{ t: 'p', text: 'This site is a miniature Chicago. Every building holds part of the work.' }
	],
	next: null
};

const CONTACT = {
	room: 'home',
	kicker: 'Apartment',
	title: 'Get in touch',
	dek: 'A note here reaches me. LinkedIn works too.',
	kind: 'Contact',
	blocks: [{ t: 'form', form: 'contact' }],
	next: null
};

const FEEDBACK = {
	room: 'services',
	kicker: 'City Hall',
	title: 'Feedback',
	dek: 'A short form for reactions, broken things, or barriers, with a plain note on what happens to a submission.',
	kind: 'Site page',
	blocks: [
		{
			t: 'p',
			text: 'What you write here goes to me and nowhere else. If you leave an address I will answer; if not, I will still read it.'
		},
		{ t: 'form', form: 'feedback' }
	],
	next: null
};

const CONFIGURATION = {
	room: 'services',
	kicker: 'City Hall',
	title: 'Configuration',
	dek: 'Every setting in one place: analytics, motion and type. Each is saved on this device.',
	kind: 'Site page',
	blocks: [{ t: 'settings' }],
	next: null
};

export {
	ESSAY,
	ESSAY_BLOCKS,
	ARTICLE,
	ABSTRACT,
	RESEARCH,
	CASE_STUDY,
	TALK,
	POEM,
	ART,
	RESOURCE,
	CHAPTER,
	ABOUT,
	CONTACT,
	FEEDBACK,
	CONFIGURATION
};
