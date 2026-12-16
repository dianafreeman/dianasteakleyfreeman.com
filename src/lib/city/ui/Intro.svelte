<script>
	import { act, ui } from '../app/state.svelte.js';

	// The welcome on a first visit, or when asked for again. Each opening makes a fresh element
	// (keyed by ui.introRun), so its animation plays from the start; Tab stays on the one button.
	let go = $state();
</script>

{#key ui.introRun}
	<div
		class="intro"
		class:play={!!ui.intro}
		class:out={ui.intro === 'out'}
		id="intro"
		role="dialog"
		tabindex="-1"
		aria-modal="true"
		aria-labelledby="w-title"
		hidden={!ui.intro}
		onkeydown={(e) => {
			if (e.key !== 'Tab') return;
			e.preventDefault();
			go.focus();
		}}
	>
		<div class="intro-inner">
			<h1 id="w-title" class="hi" tabindex="-1">Hi, I’m <em>Diana.</em></h1>
			<p class="l2">Systems, Science &amp; Society</p>
			<ul class="how">
				<li>
					<svg viewBox="0 0 24 24" aria-hidden="true"
						><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5" /></svg
					>Drag to turn, right-drag or Shift-drag to move
				</li>
				<li>
					<svg viewBox="0 0 24 24" aria-hidden="true"
						><path d="M6 21V4h10v17M6 21h14M13 12h.01" /></svg
					>Click a lit doorway to step inside
				</li>
				<li>
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" /></svg>Or
					point at a place in the list to look at it
				</li>
			</ul>
			<button
				type="button"
				class="enter"
				id="w-go"
				bind:this={go}
				onclick={() => act.closeWelcome?.()}
				>Enter the city <span aria-hidden="true">→</span></button
			>
		</div>
	</div>
{/key}
