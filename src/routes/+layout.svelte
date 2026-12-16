<script>
  import Seo from "$lib/components/Seo.svelte";
  import GoogleAnalytics from "$lib/components/GoogleAnalytics.svelte";
</script>

<GoogleAnalytics />
<Seo />

<!-- The city (/) and the site pages, routes/(site), each bring their own styles and chrome. -->
<slot />
