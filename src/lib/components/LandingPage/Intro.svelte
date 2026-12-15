<script>
	import { writable } from 'svelte/store';
	import { fly } from 'svelte/transition';
	import { expoOut } from 'svelte/easing';
	import { createEventDispatcher, onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { isMobile } from '$stores/isMobile';
	let clazz;
	export { clazz as class };

	const dispatch = createEventDispatcher()

	const words = ['respectful', 'consensual', 'ethical', 'accessible', 'human'];

	let startingIndex = 0;
	let currentIndex = 1;
	let interval = 1000;
	let skippable = true
	let intervalId;

	
	const activeWords = writable([words[0]]);
  
	activeWords.subscribe((activeWords)=>{
		if (activeWords.length === words.length){
			skippable = false
		}
	})

	function skip(){
		activeWords.set(words)
		clearInterval(intervalId)
		dispatch("skip", {})

	}
	onMount(() => {
		intervalId = setInterval(() => {
			activeWords.update((arr) => {
				// Add the next word if there are more to add
				if (currentIndex < words.length) {
					arr.push(words[currentIndex]);
					currentIndex++;
					return [...arr];
				} else {
					// Clear the interval when all words are added
					dispatch("animationEnd", {})
					clearInterval(intervalId);
					return arr;
				}
			});
		}, interval);

		// Cleanup interval when component is destroyed
		return () => clearInterval(intervalId);
	});
</script>

<div class="md:flex min-h-[280px] w-full md:items-end justify-center {clazz}">
	<p class="text-left font-thin">The future of engineering is</p>
	<ul class="md:mr-4 list-none md:min-w-[260px]">
		{#each $activeWords as word, idx (idx)}
			<li
				class="flex items-baseline pt-2"
				animate:flip={{ duration: 600, easing: expoOut }}
				in:fly={{ y: 24, duration: idx === words.length - 1 ? interval * 1.6 : interval, easing: expoOut, opacity: 0 }}
			>
				<span
					class="text-sky-blue transition-opacity duration-700 md:ml-2 {idx === words.length - 1
						? 'text-glow-blue font-black'
						: 'font-thin'} {$activeWords.length === words.length && idx !== words.length - 1
						? 'opacity-50'
						: ''}"
				>
					{word}.
				</span>
			</li>
		{/each}
	</ul>
</div>
<button on:click={skip} disabled={!skippable} class="self-end text-sm font-light tracking-wide text-light-gray underline-offset-4 transition-all duration-500 hover:text-white hover:underline focus:text-white active:text-white disabled:pointer-events-none disabled:opacity-0">skip intro</button>
