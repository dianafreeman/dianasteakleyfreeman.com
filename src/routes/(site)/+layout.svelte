<script>
  import "../../app.css";
  import MainNav from "$lib/components/TopNav/MainNav.svelte";
  import FooterNav from "$lib/components/Footer.svelte";
  import { initializeMobileCheck } from "$stores/isMobile";
  import { page } from "$app/stores";
  import { _menuIsOpen } from "$stores/LayoutStore";
  import { afterNavigate, beforeNavigate } from "$app/navigation";
  import { fly } from "svelte/transition";
  import { expoOut } from "svelte/easing";
  /** @type {import('./$types').LayoutData} */

  initializeMobileCheck();

  let navItems = [
    { label: "home", url: "/" },
    { label: "projects", url: "/projects" },
    { label: "blog", url: "/blog" },
    { label: "resources", url: "/resources" },
    { label: "about", url: "/about" }
  ];

  // The city at / runs outside Svelte and sets page-wide styles, so it always loads as a fresh page.
  beforeNavigate(({ to, cancel, willUnload }) => {
    if (!willUnload && to?.route.id === "/") {
      cancel();
      location.href = to.url.href;
    }
  });

  afterNavigate(() => {
    _menuIsOpen.set(false);
  });
</script>
<header>
  <MainNav items={navItems} />
</header>
<div id="spacer" class="h-[50px]"></div>

<main>
  <!-- Re-mount on route change so each page glides in -->
  {#key $page.url.pathname}
    <div in:fly={{ y: 16, duration: 700, easing: expoOut }}>
      <slot />
    </div>
  {/key}
</main>
<footer
  class="relative mt-5 flex flex-row flex-wrap justify-between p-5 pt-10">
  <div
    aria-hidden="true"
    class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"></div>
  <FooterNav />

  <!-- TODO: settings panel management -->
  <!-- <SettingsModal id="settingsPanel" onCloseClick={() => settingsMenuIsOpen.set(false)} isOpen={$settingsMenuIsOpen} {navItemClasses} /> -->
</footer>
