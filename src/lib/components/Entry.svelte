<script>
	import { tick } from 'svelte';
	import { S, say } from '$lib/city/core/copy.js';
	import { entries, kind as kindOf, place as placeOf } from '$lib/content';
	import Article from './reading/Article.svelte';
	import Foot from './reading/Foot.svelte';
	import Head from './reading/Head.svelte';
	import Prose from './reading/Prose.svelte';
	import Video from './reading/Video.svelte';
	import { backFrom } from './reading/where.js';
	import { minutes, wordsOf } from './reading/words.js';

	// An entry as a page, on the reading surface (./reading/): the head from its frontmatter
	// (the kicker is its group: its kind's index, or its room for the kinds served at the top
	// level; the dek its summary; a byline for the authored kinds, then the
	// kind, the venue, the year and the reading time, once the body has been measured), then
	// what its kind puts first (a research article's card with the link, DOI and citation; a
	// talk's or poem's recording behind a facade; otherwise the link to the work if it lives
	// elsewhere), then its body, the component mdsvex compiled from its markdown (src/lib/content),
	// and the footer: its note, the next entry of its kind, and the way back to its room.
	// `room` and `next` are found from the content layer unless given (the stories give them).
	let { entry, body, room = undefined, next = undefined } = $props();
	const Body = $derived(body);
	const k = $derived(kindOf(entry.kind));
	const year = $derived(entry.date?.slice(0, 4));
	const byline = $derived(k?.schema ? S.identity.name : null);
	const r = $derived(room !== undefined ? room : placeOf(entry.place));
	const group = $derived(entry.parent?.title ?? (k?.path ? k.name : (r?.where ?? entry.label)));
	const after = $derived.by(() => {
		if (next !== undefined) return next;
		const list = entries({ kind: entry.kind }),
			i = list.findIndex((e) => e.url === entry.url);
		return list.length > 1 && i >= 0 ? list[(i + 1) % list.length] : null;
	});
	let prose = $state(),
		words = $state(0);
	$effect(() => {
		void Body;
		tick().then(() => (words = prose ? wordsOf(prose.textContent) : 0));
	});
	const time = $derived(minutes(words));
	const meta = $derived([
		entry.label !== group ? entry.label : null,
		entry.venue,
		year,
		time && say(S.reading.readTime, { n: time })
	]);
</script>

<article class="entry">
	<Head kicker={group} title={entry.title} dek={entry.summary} {byline} {meta} />
	{#if k?.id === 'research' && entry.link}
		<Article
			href={entry.link}
			label={entry.verb}
			journal={entry.venue}
			{year}
			doi={entry.doi}
			citation={entry.citation}
		/>
	{:else if entry.video}
		<Video url={entry.video} title={entry.title} poster={entry.image && `/images/${entry.image}`} />
	{:else if entry.link}
		<p class="link">
			<a href={entry.link} rel="external">{entry.verb} <span aria-hidden="true">→</span></a>
		</p>
	{/if}
	<Prose bind:el={prose}>
		<Body />
	</Prose>
	<Foot
		note={entry.note}
		next={after && {
			kicker: say(S.reading.next, { group }),
			title: after.title,
			href: after.url
		}}
		back={r && backFrom(entry, r)}
	/>
</article>

<style>
	.link {
		margin: 0 0 2em;
		font: 600 var(--fs-lg) / 1.3 var(--font);
	}
	.link a {
		color: var(--paper-accent);
		text-decoration: none;
	}
	.link a:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
</style>
