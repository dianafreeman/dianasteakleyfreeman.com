<script>
  import { goto } from "$app/navigation";
	import { lazyImage } from "$lib/actions/lazyImage";
  import { reveal } from "$lib/actions/reveal";

  export let title;
  export let description;
  export let imageName;
  export let imageAltText;
  export let tags;
  export let target;
  export let index = 0;

  let card;
  let isActive = false;
  function onMouseEnter() {
    isActive = true;
  }
  function onMouseLeave() {
    isActive = false;
  }
  function onBlur() {
    isActive = false;
  }

  function onFocus() {
    isActive = true;
  }

  function onCardClick() {
    goto(target);
  }

  // TN, SM, MD, LG
  function useImageWithSize(filename, size){
    if (!size){
      return filename
    } else { 
      const [name, extension] = filename.split(".")
      return `${name}_${size}.${extension}`
    }
  }
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions  -->
<div use:reveal={{ delay: (index % 3) * 120, y: 40 }} class="mb-6 break-inside-avoid">
<div
  on:mouseenter={onMouseEnter}
  on:mouseleave={onMouseLeave}
  on:click={onCardClick}
  class="card group m-auto w-fit cursor-pointer border bg-white/[0.02] p-2 {isActive
    ? 'is-active border-sky-blue/70'
    : 'border-white/15'}">
  <div class="min-w-sm max-w-sm overflow-hidden m-auto">
    {#if imageName}
      <div class="overflow-hidden">
        <img
          class="card-img w-full {!isActive ? 'grayscale brightness-75' : ''}"
          loading="lazy"
          src={`/images/${useImageWithSize(imageName, 'SM')}`}
          alt={imageAltText} />
      </div>
    {/if}
    <div class="px-6 py-4">
      <div class="font-bold text-xl mb-2">
        <a
          on:focus={onFocus}
          on:blur={onBlur}
          href={`/${target}`}
          class="outline-none transition-colors duration-300 {isActive
            ? 'text-sky-blue'
            : 'text-white'} hover:text-sky-blue active:text-sky-blue focus:text-sky-blue"
          >{title}</a>
      </div>
      {#if description}
        <p class="text-base text-white/60">{description}</p>
      {/if}
    </div>
    {#if tags}
      <div class="px-6 pt-4 pb-2">
        {#each tags as tag}
          <span
            class="mb-2 mr-2 inline-block rounded-full border border-white/15 px-3 py-1 text-sm font-semibold text-white/70">
            #{tag}
          </span>
        {/each}
      </div>
    {/if}
  </div>
</div>
</div>

<style>
  .card {
    transition:
      transform 0.6s var(--ease-out-expo),
      border-color 0.4s ease,
      box-shadow 0.6s var(--ease-out-expo);
  }
  .card.is-active {
    transform: translateY(-6px);
    box-shadow:
      0 24px 50px -20px rgba(0, 0, 0, 0.9),
      0 0 40px -10px rgba(90, 219, 255, 0.35);
  }
  .card-img {
    transition:
      filter 0.8s var(--ease-out-expo),
      transform 1.2s var(--ease-out-expo);
  }
  .card.is-active .card-img {
    transform: scale(1.05);
  }
</style>
