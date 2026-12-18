<script>
	import { S, say } from '$lib/city/core/copy.js';
	import { place } from '$lib/content';
	import Blocks from '../Blocks.svelte';
	import Foot from '../Foot.svelte';
	import Head from '../Head.svelte';
	import { backLabel } from '../where.js';
	import { minutes, wordsOf } from '../words.js';

	// A page from data, for the stories: the head, a body of blocks (Blocks.svelte) and the
	// footer, with the reading time counted from the blocks' words, as components/Entry.svelte
	// does for an entry. `room` words the way back; `next` is the next page's title.
	let {
		room = 'library',
		kicker = null,
		title = '',
		dek = null,
		byline = null,
		kind = null,
		venue = null,
		year = null,
		blocks = [],
		note = null,
		next = null
	} = $props();
	const text = (b) =>
		[b.text, b.lead, b.abstract, b.plain, ...(b.lines ?? []), ...(b.items ?? []).map(text)]
			.filter(Boolean)
			.join(' ');
	const time = $derived(minutes(wordsOf(blocks.map(text).join(' '))));
	const meta = $derived([
		kind && kind !== kicker ? kind : null,
		venue,
		year,
		time && say(S.reading.readTime, { n: time })
	]);
	const p = $derived(place(room));
</script>

<article>
	<Head {kicker} {title} {dek} {byline} {meta} />
	<Blocks {blocks} />
	<Foot
		{note}
		next={next && {
			kicker: say(S.reading.next, { group: kicker ?? '' }),
			title: next,
			href: '#'
		}}
		back={p && { label: backLabel(p), href: '#' }}
	/>
</article>
