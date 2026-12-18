<script>
	// The end of a page: a closing note in italics (where the piece first ran, a disclaimer), the
	// next page in the same group as a card, and the way back to the room. A page with no group
	// (the Lost & Found, say) has no next.
	let { note = null, next = null, back = null } = $props();
</script>

{#if note || next || back}
	<footer class="foot">
		{#if note}<p class="note">{note}</p>{/if}
		{#if next}
			<a class="next" href={next.href}>
				<span>{next.kicker}</span>
				<strong>{next.title}</strong>
			</a>
		{/if}
		{#if back}
			<p class="back"><a href={back.href}>{back.label}</a></p>
		{/if}
	</footer>
{/if}

<style>
	.foot {
		max-width: 34em;
		margin-top: 48px;
		padding-top: 24px;
		border-top: 1px solid var(--paper-rule);
	}
	.note {
		margin: 0 0 28px;
		font: italic 400 var(--fs) / 1.5 var(--font-serif);
		color: var(--paper-soft);
	}
	.next {
		display: grid;
		gap: 6px;
		padding: 18px 20px;
		border: 1px solid var(--paper-rule);
		border-radius: 12px;
		color: var(--paper-ink);
		text-decoration: none;
	}
	.next:hover {
		border-color: var(--paper-ink);
	}
	.next span {
		font: 600 12px/1 var(--font);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--paper-accent);
	}
	.next strong {
		font: 600 21px/1.25 var(--font-title);
	}
	.back {
		margin: 24px 0 0;
		font: 600 var(--fs) / 1.3 var(--font);
	}
	.back a {
		color: var(--paper-accent);
		text-decoration: none;
	}
	.back a:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
</style>
