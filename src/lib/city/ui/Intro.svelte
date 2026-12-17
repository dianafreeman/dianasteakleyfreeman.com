<script>
	import { act, ui } from '../app/state.svelte.js';
	import S from '$content/strings.json';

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
			<h1 id="w-title" class="hi" tabindex="-1">{S.intro.hi} <em>{S.intro.name}</em></h1>
			<p class="l2">{S.intro.line}</p>
			<p class="l3">{S.intro.how}</p>
			<button
				type="button"
				class="enter"
				id="w-go"
				bind:this={go}
				onclick={() => act.closeWelcome?.()}>{S.intro.go} <span aria-hidden="true">→</span></button
			>
		</div>
	</div>
{/key}
