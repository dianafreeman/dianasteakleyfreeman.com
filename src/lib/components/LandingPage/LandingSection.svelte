<script>
	import { createEventDispatcher } from "svelte";
  import Section from "../Section.svelte";
	import ButtonLink from '$lib/components/Buttons/ButtonLink.svelte';
	import { reveal } from '$lib/actions/reveal';

	export let id;
	export let description;
	export let buttonLabel;
	export let buttonTarget;
	/** Tailwind bg class for the section's ambient spotlight */
	export let glow = 'bg-sky-blue/10';

  const dispatch = createEventDispatcher()

  function handleSectionEnterView(){
    dispatch("sectionEnteredView")
  }
  function handleSectionExitView(){
    dispatch("sectionExitedView")
  }
</script>

<Section
	{id}
	class="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden px-5 py-20 md:px-0 md:py-24"
	on:viewEnter={handleSectionEnterView}
	on:viewExit={handleSectionExitView}
>
	<!-- gradient hairline divider instead of a flat border -->
	<div
		aria-hidden="true"
		class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-blue/40 to-transparent"
	></div>
	<!-- soft spotlight behind the section's hero graphic -->
	<div
		aria-hidden="true"
		class="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[60vmin] w-[80vmin] -translate-x-1/2 -translate-y-[65%] rounded-full blur-[110px] {glow}"
	></div>

	<!-- headings size themselves (see .heading-* in app.css); spacing is uniform here -->
	<div class="mb-8 md:mb-12">
		<slot name="content"></slot>
	</div>

	<div class="mx-auto flex h-fit flex-col items-center text-center text-lg leading-relaxed text-white/80 md:w-2/3 md:px-10 md:text-xl">
		<div use:reveal={{ delay: 150, y: 0 }} class="max-w-2xl">
			<slot name="description"></slot>
			{#if description}
				<p>{description}</p>
			{/if}
		</div>
		<div use:reveal={{ delay: 300, y: 0 }}>
			<ButtonLink
				href={buttonTarget}
				borders
				animateBorders
				class="cta my-10 w-fit whitespace-nowrap bg-yellow px-5 py-4 text-base font-bold text-black md:px-7 md:py-5 md:text-lg"
				iconProps={{ type: 'next', class: 'cta-icon' }}
			>
				{buttonLabel}
			</ButtonLink>
		</div>
	</div>
</Section>
