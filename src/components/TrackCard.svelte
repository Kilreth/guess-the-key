<script lang="ts">
  import type { Track } from '../lib/deezer/api';

  let { track }: { track: Track } = $props();
</script>

<article class="card track">
  {#if track.coverUrl}
    <img class="cover" src={track.coverUrl} alt="Album art for {track.albumTitle}" width="200" height="200" />
  {/if}
  <div class="details">
    <h2 class="title">{track.title}</h2>
    <p class="artists">{track.artists.join(', ')}</p>
    <p class="album muted">{track.albumTitle}</p>
    <a class="deezer" href={track.link} target="_blank" rel="noopener noreferrer">Open in Deezer ↗</a>
  </div>
</article>

<style>
  .track {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    padding: 1.25rem;
    /* Soft glow behind the cover */
    background:
      radial-gradient(circle at 0% 50%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 60%),
      var(--surface);
  }

  .cover {
    flex: none;
    width: clamp(120px, 28vw, 200px);
    height: auto;
    aspect-ratio: 1;
    object-fit: cover;
    border-radius: var(--radius-small);
    box-shadow: var(--shadow);
  }

  .details {
    min-width: 0;
  }

  .title {
    font-size: clamp(1.35rem, 3.5vw, 1.9rem);
    margin-bottom: 0.25rem;
    overflow-wrap: anywhere;
  }

  .artists {
    font-size: 1.1rem;
    font-weight: 500;
    margin: 0;
  }

  .album {
    margin: 0.25rem 0 0.75rem;
  }

  .deezer {
    font-size: 0.85rem;
    text-decoration: none;
  }

  @media (max-width: 520px) {
    .track {
      flex-direction: column;
      text-align: center;
    }
  }
</style>
