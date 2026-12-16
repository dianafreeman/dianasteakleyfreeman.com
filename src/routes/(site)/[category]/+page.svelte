<script>
  import { page } from "$app/stores";
  import Masonry from "$lib/components/Masonry.svelte";

  export let data;
  export const entries = () => {
    return [
		{ category: "blog" },
		{ category: "resources" },
		{ category: "projects" },
	];
  }
</script>

<div class="pb-10">
  <h1 class="rise-in text-glow-yellow mx-auto tracking-tight text-5xl md:text-6xl lg:text-7xl text-yellow mb-4 text-center font-black pt-7">
    {data.metadata.title}.</h1>
  <p class="rise-in mx-auto my-10 max-w-3xl px-6 text-center text-lg text-white/70" style="animation-delay: 200ms">{data.metadata.description}</p>
</div>
<Masonry items={data.entries} />
