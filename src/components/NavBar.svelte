<script lang="ts">
  import ThemeToggle from './ThemeToggle.svelte';
  import { PAGES, pageHref, type Page } from '../lib/routing';

  /** onHome: the title was clicked; it also navigates to the Play page. */
  let { current, onHome }: { current: Page; onHome: () => void } = $props();
</script>

<header>
  <nav>
    <a class="brand" aria-label="Guess the Key" href={pageHref('play')} onclick={onHome}>
      <img src="./android-chrome-192x192.png" alt="" width="28" height="28" />
      <span class="brand-name">Guess the Key</span>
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
      <!-- Leaves the app for Jonathan's website, so it's styled apart from the tabs -->
      <a class="exit" href="https://kilreth.com" target="_blank" aria-label="kilreth.com (opens in a new tab)" title="Go to kilreth.com">
        <span class="exit-label">kilreth.com</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
        </svg>
      </a>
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

  /* The exit link: an accent-outlined pill behind a divider, unlike the tabs */
  .exit {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    margin-left: 1rem;
    padding: 0.35rem 0.8rem;
    border: 1px solid var(--accent);
    border-radius: 999px;
    color: var(--accent);
    font-family: var(--font-serif);
    font-style: italic;
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;
    position: relative;
  }

  .exit::before {
    content: '';
    position: absolute;
    left: -0.875rem; /* midway between the theme toggle and the link */
    top: 15%;
    bottom: 15%;
    border-left: 1px solid var(--border);
  }

  .exit:hover {
    background: var(--accent);
    color: var(--accent-contrast);
  }

  .exit svg {
    width: 0.95rem;
    height: 0.95rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* Narrow screens: icon only, so the bar fits on one line */
  @media (max-width: 560px) {
    .exit {
      padding: 0;
      width: 2.375rem;
      height: 2.375rem;
      justify-content: center;
    }

    .exit-label {
      display: none;
    }

    .exit svg {
      width: 1.1rem;
      height: 1.1rem;
    }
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

  /* Portrait phones: the logo alone, so the bar isn't crowded */
  @media (max-width: 640px) and (orientation: portrait) {
    .brand-name {
      display: none;
    }
  }

  ul a[aria-current='page'] {
    background: var(--surface-raised);
    color: var(--text);
  }
</style>
