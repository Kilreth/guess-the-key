<script lang="ts">
  import ThemeToggle from './ThemeToggle.svelte';
  import { PAGES, pageHref, type Page } from '../lib/routing';

  /** onHome: the title was clicked; it also navigates to the Play page. */
  let { current, onHome }: { current: Page; onHome: () => void } = $props();
</script>

<header>
  <nav>
    <a class="brand" href={pageHref('play')} onclick={onHome}>
      <img src="./android-chrome-192x192.png" alt="" width="28" height="28" />
      Guess the Key
    </a>
    <div class="end">
      <ul>
        {#each PAGES as { page, label } (page)}
          <li>
            <a href={pageHref(page)} aria-current={current === page ? 'page' : undefined}>{label}</a>
          </li>
        {/each}
      </ul>
      <ThemeToggle />
    </div>
  </nav>
</header>

<style>
  header {
    border-bottom: 1px solid var(--border);
    background: color-mix(in srgb, var(--bg) 85%, transparent);
    backdrop-filter: blur(8px);
    position: sticky;
    top: 0;
    z-index: 10;
  }

  nav {
    max-width: var(--content-width);
    margin: 0 auto;
    padding: 0.75rem 1.25rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: var(--font-serif);
    font-style: italic;
  }

  /* The site icon, large enough to stay sharp when the UI scales up */
  .brand img {
    width: 1.75rem;
    height: 1.75rem;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-weight: 700;
    font-size: 1.1rem;
    color: var(--text);
    text-decoration: none;
    white-space: nowrap;
  }

  .end {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  ul {
    display: flex;
    gap: 0.25rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  ul a {
    display: block;
    padding: 0.4rem 0.9rem;
    border-radius: 999px;
    color: var(--text-muted);
    text-decoration: none;
    font-weight: 500;
  }

  ul a:hover {
    color: var(--text);
  }

  @media (max-width: 420px) {
    nav {
      padding-inline: 1rem;
    }

    .end {
      gap: 0.4rem;
    }

    ul a {
      padding: 0.4rem 0.65rem;
    }
  }

  ul a[aria-current='page'] {
    background: var(--surface-raised);
    color: var(--text);
  }
</style>
