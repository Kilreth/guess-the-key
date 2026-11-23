<script lang="ts">
  import { theme, toggleTheme } from '../lib/ui/theme.svelte';

  const label = $derived(theme.current === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
</script>

<button class="theme-toggle" onclick={toggleTheme} aria-label={label} title={label}>
  {#if theme.current === 'dark'}
    <!-- Sun: shown in dark mode, switches to light -->
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4.5" />
      <path
        d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"
      />
    </svg>
  {:else}
    <!-- Moon: shown in light mode, switches to dark -->
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z" />
    </svg>
  {/if}
</button>

<style>
  .theme-toggle {
    display: grid;
    place-items: center;
    width: 2.375rem;
    height: 2.375rem;
    border-radius: 50%;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-muted);
  }

  .theme-toggle:hover {
    color: var(--text);
    border-color: var(--accent);
  }

  svg {
    width: 1.25rem;
    height: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
