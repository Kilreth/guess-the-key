<script lang="ts">
  /** Play or pause symbol, filled with the text color. Size it with --icon-size. */
  let { playing }: { playing: boolean } = $props();
</script>

<svg viewBox="0 0 24 24" aria-hidden="true">
  {#if playing}
    <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
  {:else}
    <path d="M8 5v14l11-7z" />
  {/if}
</svg>

<style>
  svg {
    width: var(--icon-size, 1rem);
    height: var(--icon-size, 1rem);
    fill: currentColor;
  }
</style>
