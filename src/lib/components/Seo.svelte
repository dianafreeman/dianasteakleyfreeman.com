<script>
  import { page } from "$app/stores";
  import S from "$content/strings.json";

  // see @url https://ogp.me/?fbclid=IwAR0wruFpNXtH3iq47dkKyj5MtIL0d1FDdP7seAiLi-xqYGwhpR5Lxt9CpOU#types
  // /**  @type { "website" | "article" | "profile" | "video" } */
  export let type = "website";

  const defaultValues = {
    title: S.meta.title,
    url: "dianasteakleyfreeman.com",
    description: S.meta.description
  };
  // The home page (no metadata) has the site title; other pages put their own title first.
  $: title = $page.data.metadata?.title
    ? S.meta.pageTitle.replace("{title}", $page.data.metadata.title)
    : defaultValues.title;
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={$page.data.metadata?.description || defaultValues.description} />
  <meta property="og:url" content={$page.url.href || defaultValues.url} />
  <meta property="og:type" content={type} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={$page.data.metadata?.description || defaultValues.description} />
</svelte:head>
