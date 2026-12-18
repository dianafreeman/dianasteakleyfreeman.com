<script>
	import Abstract from './Abstract.svelte';
	import Article from './Article.svelte';
	import Figure from './Figure.svelte';
	import Gallery from './Gallery.svelte';
	import Points from './Points.svelte';
	import Prose from './Prose.svelte';
	import Quote from './Quote.svelte';
	import Resources from './Resources.svelte';
	import Stanza from './Stanza.svelte';
	import Video from './Video.svelte';
	import ContactForm from '../Forms/ContactForm.svelte';
	import FeedbackForm from '../Forms/FeedbackForm.svelte';
	import Settings from '../Settings.svelte';

	// A body given as data: a list of blocks, each { t, ...props } rendered by the block's
	// component, inside Prose. The stories describe pages this way (stories/lib/components/
	// reading/); an entry's markdown is the same page as markup. t is one of: p { text },
	// h2 { text }, points { items }, stanza { lines }, quote { text, cite }, figure { src, alt,
	// caption }, gallery { images }, video { url | src, title, poster, caption }, article
	// { href, journal, year, doi, citation }, abstract { abstract, plain }, resources { title,
	// intro, items }, form { form: 'contact' | 'feedback' }, settings { only }.
	let { blocks = [], el = $bindable() } = $props();
	const FORMS = { contact: ContactForm, feedback: FeedbackForm };
	const rest = ({ t, ...b }) => b; // eslint-disable-line no-unused-vars
</script>

<Prose bind:el>
	{#each blocks as b, i (i)}
		{#if b.t === 'p'}
			<p>{b.text}</p>
		{:else if b.t === 'h2'}
			<h2>{b.text}</h2>
		{:else if b.t === 'points'}
			<Points items={b.items} />
		{:else if b.t === 'stanza'}
			<Stanza lines={b.lines} />
		{:else if b.t === 'quote'}
			<Quote text={b.text} cite={b.cite} />
		{:else if b.t === 'figure'}
			<Figure src={b.src} alt={b.alt} caption={b.caption} />
		{:else if b.t === 'gallery'}
			<Gallery images={b.images} columns={b.columns} />
		{:else if b.t === 'video'}
			<Video {...rest(b)} />
		{:else if b.t === 'article'}
			<Article {...rest(b)} />
		{:else if b.t === 'abstract'}
			<Abstract abstract={b.abstract} plain={b.plain} />
		{:else if b.t === 'resources'}
			<Resources {...rest(b)} />
		{:else if b.t === 'form'}
			{@const Form = FORMS[b.form]}
			<Form action={b.action} />
		{:else if b.t === 'settings'}
			<Settings only={b.only} />
		{/if}
	{/each}
</Prose>
