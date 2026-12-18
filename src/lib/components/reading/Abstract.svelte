<script>
	import { S } from '$lib/city/core/copy.js';

	// A paper's abstract, and what it says in plain language beside it.
	let { abstract = null, plain = null } = $props();
</script>

<div class="abstract" class:both={abstract && plain}>
	{#if abstract}
		<section>
			<h2>{S.reading.abstract}</h2>
			<p>{abstract}</p>
		</section>
	{/if}
	{#if plain}
		<section class="plain">
			<h2>{S.reading.plain}</h2>
			<p>{plain}</p>
		</section>
	{/if}
</div>

<style>
	.abstract {
		display: grid;
		gap: 24px;
		margin: 0 0 2em;
	}
	.both {
		grid-template-columns: 1fr 1fr;
	}
	section {
		padding: 20px 22px;
		border-radius: 10px;
		border: 1px solid var(--paper-rule);
		font: 400 var(--fs-lg) / 1.55 var(--font-serif);
	}
	.plain {
		background: var(--paper-box);
		border-color: transparent;
	}
	h2 {
		margin: 0 0 10px;
		font: 600 12px/1 var(--font);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--paper-accent);
	}
	p {
		margin: 0;
	}
	@media (max-width: 760px) {
		.both {
			grid-template-columns: 1fr;
		}
	}
</style>
