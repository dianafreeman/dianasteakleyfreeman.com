<script>
	import Blocks from '../Blocks.svelte';

	// One block, for the stories: `block` is the story's args ({ t, ...props }), rendered through
	// Blocks.svelte, after a paragraph of prose for context when `lead` is on.
	let { block, lead = true } = $props();
	const LEAD =
		'As the web continues to expand and evolve, there will never be one right way to practice self-care on the internet. But a few points still bear repeating.';
</script>

<Blocks blocks={[...(lead ? [{ t: 'p', text: LEAD }] : []), block]} />
