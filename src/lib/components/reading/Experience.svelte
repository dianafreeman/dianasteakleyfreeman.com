<script>
	import { entries } from '$lib/content';
	import EntryList from './EntryList.svelte';

	// The résumé's Experience section (src/content/home/resume.md): the career chapters, newest
	// first, each a link to its page. Adding a chapter adds it here.
	const chapters = [...entries({ kind: 'chapter' })].sort((a, b) =>
		(b.date ?? '').localeCompare(a.date ?? '')
	);
</script>

<EntryList entries={chapters} kinds={false} />
