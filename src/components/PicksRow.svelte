<script lang="ts">
  /**
   * Jonathan's picks as a single row that scrolls sideways, so the setup
   * screen stays short however many picks there are. The next tile peeks in
   * at the edge, and arrow buttons scroll the row for mouse users.
   */
  import { onMount } from 'svelte';
  import PickTile from './PickTile.svelte';
  import type { CuratedPick } from '../lib/picks';

  let {
    picks,
    selectedLink,
    onSelect,
  }: { picks: CuratedPick[]; selectedLink: string; onSelect: (pick: CuratedPick) => void } = $props();

  let row: HTMLUListElement;
  let atStart = $state(true);
  let atEnd = $state(true);

  function updateEnds() {
    atStart = row.scrollLeft <= 1;
    atEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 1;
  }

  function scrollPage(direction: -1 | 1) {
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollBy({ left: direction * row.clientWidth * 0.8, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  onMount(() => {
    // Returning from a game: bring the selected pick into view.
    const selected = row.querySelector<HTMLElement>('li:has(.selected)');
    const first = row.firstElementChild as HTMLElement | null;
    if (selected && first) row.scrollLeft = selected.offsetLeft - first.offsetLeft;
    updateEnds();
    const observer = new ResizeObserver(updateEnds);
    observer.observe(row);
    return () => observer.disconnect();
  });
</script>

<div class="header">
  <h2 class="field-label">Jonathan's picks</h2>
  {#if !(atStart && atEnd)}
    <div class="arrows">
      <button type="button" class="arrow" onclick={() => scrollPage(-1)} disabled={atStart} aria-label="Previous picks">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
      </button>
      <button type="button" class="arrow" onclick={() => scrollPage(1)} disabled={atEnd} aria-label="More picks">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
      </button>
    </div>
  {/if}
</div>

<ul class="row" bind:this={row} onscroll={updateEnds}>
  {#each picks as pick (pick.link)}
    <li>
      <PickTile {pick} selected={pick.link === selectedLink} onSelect={() => onSelect(pick)} />
    </li>
  {/each}
</ul>

<style>
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin: 1.75rem 0 0.5rem;
  }

  .field-label {
    font-size: 0.95rem;
    font-weight: 600;
    margin: 0;
  }

  .arrows {
    display: flex;
    gap: 0.4rem;
  }

  .arrow {
    width: 2rem;
    height: 2rem;
    padding: 0;
    display: grid;
    place-items: center;
    border-radius: 50%;
    border: 1px solid var(--border);
    background: var(--surface-raised);
  }

  .arrow:hover:not(:disabled) {
    border-color: var(--accent);
  }

  .arrow svg {
    width: 1.1rem;
    height: 1.1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* Runs to the card's edges, so the next tile is visibly cut off. */
  .row {
    --bleed: 1.5rem; /* The card's padding */
    --gap: 0.75rem;
    position: relative; /* offsetParent for the initial scroll */
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 10.625rem;
    gap: var(--gap);
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: var(--bleed);
    scrollbar-width: thin;
    list-style: none;
    margin: 0 calc(-1 * var(--bleed));
    /* Vertical padding leaves room for the selected tile's ring. */
    padding: 4px var(--bleed) 10px;
  }

  li {
    scroll-snap-align: start;
  }

  @media (max-width: 520px) {
    .row {
      /* Two tiles and a peek of the third (% is of the width inside the padding) */
      grid-auto-columns: calc((100% - 2 * var(--gap)) / 2.35);
    }
  }
</style>
