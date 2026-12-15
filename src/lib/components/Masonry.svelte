<script>
  import MasonryCard from "./Cards/MasonryCard.svelte";

  export let items = [];
</script>

<div class="columns-1 w-fit m-auto gap-6 px-4 md:columns-2 lg:columns-3">
  {#each items as item, index}
  <!-- {item.category} -->
    <MasonryCard
      {index}
      target={`posts/${item.slug}`}
      title={item.title}
      imageName={item.image}
      date={new Date(item.date).toDateString()}
       />
            <!-- 
       TODO: after sorting out a view for tags and the tag endpoint 
       tags={[...(item.metadata.tags || [])]}
       -->

  {/each}
</div>
