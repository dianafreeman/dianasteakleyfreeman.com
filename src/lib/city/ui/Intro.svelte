<script>
	import { act, ui } from '../run/state.svelte.js';
	import S from '$content/strings.json';

	// The welcome on a first visit, or when asked for again: a modal dialog, so the browser keeps
	// focus in it and makes the rest of the page inert. Each opening makes a fresh element (keyed
	// by ui.introRun), so its animation plays from the start. Escape closes it the same way as the
	// button does (run/welcome.js fades it and pulls the camera back); the dialog closes for real
	// once ui.intro is cleared. A browser may close it on Escape without asking (before the
	// visitor's first click there is no activation to cancel with), so a close the state didn't
	// ask for runs the same path.
	let el = $state(),
		title = $state();
	$effect(() => {
		if (!el) return;
		if (ui.intro && !el.open) {
			el.showModal();
			title.focus({ preventScroll: true });
		} else if (!ui.intro && el.open) el.close();
	});
</script>

{#key ui.introRun}
	<dialog
		class="intro"
		class:play={!!ui.intro}
		class:out={ui.intro === 'out'}
		bind:this={el}
		aria-labelledby="w-title"
		oncancel={(e) => {
			e.preventDefault();
			act.closeWelcome?.();
		}}
		onclose={() => ui.intro === 'play' && act.closeWelcome?.()}
	>
		<div class="inner">
			<h1 id="w-title" class="hi" tabindex="-1" bind:this={title}>
				{S.intro.hi} <em>{S.intro.name}</em>
			</h1>
			<p class="sub">{S.intro.sub}</p>
			<p class="line">{S.intro.line}</p>
			<button type="button" class="enter" onclick={() => act.closeWelcome?.()}
				>{S.intro.go} <span aria-hidden="true">→</span></button
			>
		</div>
	</dialog>
{/key}

<style>
	.intro {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 24px;
		border: 0;
		background: none;
		color: var(--white);
		transition: opacity 1.4s ease;
	}
	.intro[open] {
		display: grid;
		place-items: center;
	}
	.intro::backdrop {
		background: radial-gradient(
			ellipse at 50% 55%,
			var(--overlay-1) 0%,
			var(--overlay-3) 70%,
			var(--overlay-5) 100%
		);
		transition: opacity 1.4s ease;
	}
	.intro.out,
	.intro.out::backdrop {
		opacity: 0;
		pointer-events: none;
	}
	.inner {
		max-width: 640px;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.hi {
		margin: 0;
		font: 400 clamp(44px, 8vw, 84px) / 1 var(--font);
		letter-spacing: -0.035em;
		color: var(--white-dim);
		outline: none;
	}
	.hi em {
		font-family: var(--font-ui);
		font-style: normal;
		font-weight: 600;
		color: var(--white);
	}
	.sub {
		margin: 16px 0 0;
		font: 500 clamp(17px, 2.6vw, 22px) / 1.2 var(--font);
		color: var(--white);
	}
	.line {
		margin: 22px 0 30px;
		white-space: pre-line; /* line breaks (\n) in the intro's line in strings.json show */
		font-size: clamp(16px, 2.2vw, 19px);
		line-height: 1.55;
		color: var(--white-soft);
		max-width: 520px;
	}
	.enter {
		border: 1px solid rgba(255, 255, 255, 0.45);
		background: rgba(255, 255, 255, 0.04);
		color: var(--white);
		font: 500 16px/1 var(--font);
		padding: 0 26px;
		min-height: 50px;
		border-radius: 999px;
		cursor: pointer;
		letter-spacing: 0.01em;
		transition:
			background var(--t-quick),
			border-color var(--t-quick);
	}
	.enter:hover {
		background: rgba(255, 255, 255, 0.14);
		border-color: var(--white);
	}
	.enter span {
		display: inline-block;
		transition: transform var(--t-quick);
	}
	.enter:hover span {
		transform: translateX(4px);
	}
	/* The words rise in, unless motion is reduced (the device's setting, or the visitor's). */
	@media (prefers-reduced-motion: no-preference) {
		:global(html:not(.reduce)) .intro.play .hi,
		:global(html:not(.reduce)) .intro.play .sub,
		:global(html:not(.reduce)) .intro.play .line,
		:global(html:not(.reduce)) .intro.play .enter {
			opacity: 0;
			animation: rise 1.3s var(--ease-out) forwards;
		}
		:global(html:not(.reduce)) .intro.play .hi {
			animation-delay: 0.5s;
			animation-duration: 1.8s;
		}
		:global(html:not(.reduce)) .intro.play .sub {
			animation-delay: 1.1s;
		}
		:global(html:not(.reduce)) .intro.play .line {
			animation-delay: 1.7s;
		}
		:global(html:not(.reduce)) .intro.play .enter {
			animation-delay: 2.9s;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(10px);
			filter: blur(4px);
		}
		to {
			opacity: 1;
			transform: none;
			filter: none;
		}
	}
</style>
