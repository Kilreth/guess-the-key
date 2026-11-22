<script lang="ts">
  import NavBar from './components/NavBar.svelte';
  import Toaster from './components/Toaster.svelte';
  import AboutPage from './pages/AboutPage.svelte';
  import PlayPage from './pages/PlayPage.svelte';
  import { route } from './lib/route.svelte';
  import { LINK_PARAM } from './lib/routing';

  // Read once at startup: a shared game link pre-fills the link box.
  const initialLink = route.params.get(LINK_PARAM) ?? '';

  let playPage: PlayPage;
</script>

<NavBar current={route.page} onHome={() => playPage.showSetup()} />

<main>
  <!--
    The Play page stays mounted while other pages are shown, so a game in
    progress (including its audio) and the link box survive tab switches.
  -->
  <div hidden={route.page !== 'play'}>
    <PlayPage bind:this={playPage} {initialLink} />
  </div>
  {#if route.page === 'about'}
    <AboutPage />
  {/if}
</main>

<Toaster />

<style>
  main {
    max-width: var(--content-width);
    margin: 0 auto;
    padding: var(--space-y-xl) 1.25rem 4rem;
  }
</style>
