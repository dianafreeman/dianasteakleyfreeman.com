<script>
	import Typewriter from '$lib/components/Typewriter.svelte';
	import Creator from '$lib/components/Graphics/Creator.svelte';
	import Section from '$lib/components/Section.svelte';
	import ButtonLink from '$lib/components/Buttons/ButtonLink.svelte';
	import Intro from '$lib/components/LandingPage/Intro.svelte';
	import { fade } from 'svelte/transition';
	import { onDestroy } from 'svelte';
	import LandingSection from '$lib/components/LandingPage/LandingSection.svelte';
	import { reveal } from '$lib/actions/reveal';

	let coderInView = false;
	let creatorInView = false;
	let introComplete = false;

	function handleAnchorClick(event) {
		event.preventDefault();
		const link = event.currentTarget;
		const anchorId = new URL(link.href).hash.replace('#', '');
		const anchor = document.getElementById(anchorId);
		anchor?.scrollIntoView({ behavior: 'smooth' });
	}

	function onIntroEnd() {
		let timeout = setTimeout(() => {
			introComplete = true;
		}, 400);
	}
</script>

<Section class="relative isolate flex h-[100svh] overflow-hidden">
	<!-- Ambient glow: slow-drifting brand-colored light behind the intro -->
	<div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10">
		<div class="glow-blob left-[8%] top-[18%] h-[38vmax] w-[38vmax] bg-sky-blue/20"></div>
		<div
			class="glow-blob bottom-[-10%] right-[5%] h-[32vmax] w-[32vmax] bg-yellow/10"
			style="animation-delay: -8s; animation-duration: 28s;"
		></div>
		<div
			class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#090A0B_80%)]"
		></div>
	</div>

	<div class="relative m-auto flex flex-col items-center">
		<Intro
			on:animationEnd={onIntroEnd}
			on:skip={() => (introComplete = true)}
			class="w-full text-3xl md:mt-0 md:text-4xl lg:text-5xl"
		/>

		<div class="md:m-h-[5em] my-10 min-h-[3.25em] w-full text-right md:text-left">
			{#if introComplete}
				<h1
					style="letter-spacing: -2px"
					class="rise-in text-glow-yellow w-full text-4xl font-black text-yellow md:text-5xl lg:text-6xl"
				>
					Hi. I'm Diana.
				</h1>
			{/if}
		</div>
	</div>

	{#if introComplete}
		<a
			href="#coder"
			on:click={handleAnchorClick}
			in:fade={{ delay: 900, duration: 800 }}
			class="group absolute bottom-10 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs uppercase tracking-[0.3em] text-light-gray outline-none transition-colors duration-300 hover:text-sky-blue focus-visible:text-sky-blue"
		>
			<span>scroll</span>
			<span class="bob block h-10 w-px bg-gradient-to-b from-sky-blue to-transparent"></span>
		</a>
	{/if}
</Section>
<LandingSection
	id="coder"
	buttonLabel="View Code Projects"
	buttonTarget="https://github.com/dianafreeman"
	on:sectionEnteredView={() => (coderInView = true)}
	on:sectionExitedView={() => (coderInView = false)}
>
	<div slot="content" class="mx-auto">
		<Typewriter inView={coderInView}>
			<h2
				aria-label="Coder"
				class="heading-code text-glow-blue mx-auto text-center font-code font-bold text-sky-blue"
			>
				Coder_
			</h2>
		</Typewriter>
	</div>
	<div slot="description">
		<p>
		The playful, the practical, and everything in between. There's always a story in the syntax.
		</p>
	</div>
</LandingSection>
<LandingSection
	id="creator"
	glow="bg-yellow/[0.07]"
	buttonLabel="View Creative Projects"
	buttonTarget="/projects/art-and-design"
	on:sectionEnteredView={() => (creatorInView = true)}
	on:sectionExitedView={() => (creatorInView = false)}
>
	<div slot="content" class="mx-auto">
		<h2 class="sr-only">Creator</h2>
		<Creator
			isDrawing={creatorInView}
			class="heading-script mx-auto stroke-sky-blue drop-shadow-[0_0_18px_rgba(90,219,255,0.45)]"
		/>
	</div>
	<div slot="description">
		<p>
			Some pieces are deliberate, others purely impulsive & expressive. Step into the
			gallery of art, music, and poetry.
		</p>
	</div>
</LandingSection>

<LandingSection
	id="communicator"
	glow="bg-navy/30"
	buttonLabel="View Publications & Posters"
	buttonTarget="/projects/science"
>
	<div slot="content">
		<h2
			use:reveal={{ y: 0 }}
			class="heading-display text-glow-blue text-center font-black tracking-tighter text-sky-blue"
		>
			Communicator
		</h2>
	</div>
	<div slot="description">
		View my conference presentations, read my peer-reviewed articles and chapters, or browse my <s>elaborate procrastination tactics</s> blog posts.
	</div>
</LandingSection>
