<script lang="ts">
  import NavBar from './components/NavBar.svelte';
  import Toaster from './components/Toaster.svelte';
  import AboutPage from './pages/AboutPage.svelte';
  import PlayPage from './pages/PlayPage.svelte';
  import { route } from './lib/route.svelte';
</script>

<NavBar current={route.page} />

<main>
  {#if route.page === 'about'}
    <AboutPage />
  {:else}
    <PlayPage initialLink={route.params.get('link') ?? ''} />
  {/if}
</main>

<Toaster />

<style>
  main {
    max-width: var(--content-width);
    margin: 0 auto;
    padding: 2rem 1.25rem 4rem;
  }
</style>
