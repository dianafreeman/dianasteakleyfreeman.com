<script>
	import { S } from '$lib/city/core/copy.js';

	// The sheet of paper every page is read on, whatever room it opens from: one width, one
	// paper, one set of type, with the room contributing only its accent color and the bar's
	// breadcrumb. The bar stays at the top while the sheet scrolls: the breadcrumb (the room,
	// then the group) and the way back, a pill that is a button (over the city, where closing is
	// the city's job) or a link. The parts of a page (Head, Prose, the blocks, Foot) go inside.
	// The accent is the place's (places.json), or the default in ui/tokens.css.
	let { accent = null, crumb = [], close = null, children } = $props();
</script>

<div class="sheet" style:--paper-accent={accent}>
	{#if crumb.length || close}
		<div class="bar">
			<nav class="crumb" aria-label={S.reading.here}>
				{#each crumb as c, i (i)}
					{#if i}<span class="sep" aria-hidden="true">›</span>{/if}
					{#if c.href}<a href={c.href}>{c.label}</a>{:else}<span>{c.label}</span>{/if}
				{/each}
			</nav>
			{#if close?.href}
				<a class="close" id="pg-close" href={close.href}>{close.label}</a>
			{:else if close}
				<button type="button" class="close" id="pg-close" onclick={close.onclick}
					>{close.label}</button
				>
			{/if}
		</div>
	{/if}
	<div class="body">
		{@render children?.()}
	</div>
</div>

<style>
	.sheet {
		max-width: 780px;
		min-height: 100%;
		margin: 0 auto;
		background: var(--paper);
		color: var(--paper-ink);
		box-shadow: var(--shadow-sheet);
		font: var(--fs) / 1.5 var(--font);
	}
	.bar {
		position: sticky;
		top: 0;
		z-index: 1;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 14px clamp(20px, 5vw, 56px);
		background: rgba(247, 243, 236, 0.94);
		-webkit-backdrop-filter: blur(8px);
		backdrop-filter: blur(8px);
		border-bottom: 1px solid var(--paper-rule);
		font: 600 var(--fs-sm) / 1 var(--font);
		letter-spacing: 0.02em;
	}
	.crumb {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
		color: var(--paper-soft);
	}
	.crumb a,
	.crumb span {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.crumb a {
		color: inherit;
		text-decoration: none;
	}
	.crumb a:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.crumb > :first-child {
		color: var(--paper-accent);
	}
	.sep {
		flex: none;
	}
	.close {
		flex: none;
		display: inline-flex;
		align-items: center;
		min-height: 40px;
		padding: 0 14px;
		border: 1px solid var(--paper-rule);
		border-radius: 999px;
		background: #fff;
		color: var(--paper-ink);
		font: 600 var(--fs-md) / 1 var(--font);
		text-decoration: none;
		white-space: nowrap;
		cursor: pointer;
	}
	.close:hover {
		border-color: var(--paper-ink);
	}
	.close:focus-visible {
		outline: 3px solid var(--paper-accent);
		outline-offset: 2px;
	}
	.body {
		padding: clamp(36px, 7vh, 72px) clamp(20px, 5vw, 56px) 72px;
	}
	.body :global(:focus-visible) {
		outline: 3px solid var(--paper-accent);
		outline-offset: 2px;
	}
	@media (max-width: 760px) {
		.sheet {
			max-width: none;
			box-shadow: none;
		}
		.bar {
			font-size: var(--fs-xs);
		}
	}
</style>
