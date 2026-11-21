<script lang="ts">
  /** One of Jonathan's picks, shown as a square tile with its cover art. */
  import { onMount } from 'svelte';
  import { loadPickArtwork, type CuratedPick } from '../lib/picks';

  let { pick, selected, onSelect }: { pick: CuratedPick; selected: boolean; onSelect: () => void } = $props();

  let artworkUrl: string | null = $state(null);
  let artworkLoaded = $state(false);

  onMount(() => {
    loadPickArtwork(pick).then((url) => (artworkUrl = url));
  });
</script>

<button
  type="button"
  class="pick"
  class:selected
  class:has-art={artworkLoaded}
  aria-pressed={selected}
  onclick={onSelect}
>
  {#if artworkUrl}
    <img
      class="art"
      class:visible={artworkLoaded}
      src={artworkUrl}
      alt=""
      onload={() => (artworkLoaded = true)}
      onerror={() => (artworkUrl = null)}
    />
  {/if}
  <span class="caption" title={pick.description ? `${pick.name} · ${pick.description}` : pick.name}>
    <span class="name">{pick.name}</span>
    {#if pick.description}<span class="description">{pick.description}</span>{/if}
  </span>
</button>

<style>
  .pick {
    position: relative;
    width: 100%;
    aspect-ratio: 1;
    display: flex;
    align-items: flex-end;
    padding: 0;
    overflow: hidden;
    text-align: left;
    border-radius: var(--radius-small);
    border: 1px solid var(--border);
    background: var(--surface-raised);
    transition: transform 0.15s, box-shadow 0.15s;
  }

  .art {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity 0.3s, transform 0.3s;
  }

  .art.visible {
    opacity: 1;
  }

  /* Scrim under the caption, only once there's art to read it against */
  .has-art::after {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--image-scrim);
  }

  .caption {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    padding: 0.75rem 0.85rem;
    min-width: 0;
  }

  /* Long names stop at two lines and descriptions at one, keeping text low on the scrim */
  .name {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
    font-weight: 700;
    font-size: 1rem;
    line-height: 1.2;
  }

  .description {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: 0.85rem;
    color: var(--text-muted);
  }

  .has-art .caption,
  .has-art .description {
    color: var(--on-image);
    text-shadow: 0 1px 3px rgb(0 0 0 / 0.6);
  }

  @media (max-width: 520px) {
    .caption {
      padding: 0.6rem 0.7rem;
    }

    .name {
      font-size: 0.9rem;
    }

    .description {
      font-size: 0.8rem;
    }
  }

  .has-art .description {
    opacity: 0.85;
  }

  .pick:hover:not(.selected) {
    border-color: var(--accent);
  }

  .pick:hover .art {
    transform: scale(1.04);
  }

  .pick.selected {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent);
  }

  @media (prefers-reduced-motion: reduce) {
    .pick,
    .art {
      transition: none;
    }

    .pick:hover .art {
      transform: none;
    }
  }
</style>
