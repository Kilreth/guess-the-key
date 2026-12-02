<script lang="ts">
  /** The final screen's record of each song: outcome, keys, and a button to replay its preview. */
  import { onDestroy } from 'svelte';
  import { guessName, type Outcome, type SongResult } from '../lib/game/session';
  import { keyName } from '../lib/music/keys';

  let { results, allowRelativeKeys }: { results: SongResult[]; allowRelativeKeys: boolean } = $props();

  const OUTCOME_LABELS: Record<Outcome, string> = { correct: '✓', wrong: '✗', skipped: '–' };

  // One shared player for replaying previews, so only one plays at a time.
  // It lives outside the DOM so it can always be stopped on teardown.
  const player = new Audio();
  /** Index of the song loaded in the player. */
  let active: number | null = $state(null);
  let isPlaying = $state(false);
  player.addEventListener('play', () => (isPlaying = true));
  player.addEventListener('pause', () => (isPlaying = false)); // Also fires when a preview ends.

  async function togglePreview(index: number, audioUrl: string) {
    if (active === index && isPlaying) return player.pause();
    if (active !== index) {
      active = index;
      player.src = audioUrl;
    }
    try {
      await player.play();
    } catch {
      // Playback was refused or interrupted; the button simply stays on "play".
    }
  }

  onDestroy(() => {
    player.pause();
    player.removeAttribute('src');
  });
</script>

<section class="card songs">
  <h2>Songs</h2>
  <ol>
    {#each results as result, index (index)}
      <li class={result.outcome}>
        <span class="mark" aria-label={result.outcome}>{OUTCOME_LABELS[result.outcome]}</span>
        {#if result.outcome === 'skipped'}
          <span class="replay-slot" aria-hidden="true"></span>
        {:else}
          {@const playing = active === index && isPlaying}
          {@const audioUrl = result.audioUrl}
          <button
            class="replay"
            class:playing
            onclick={() => togglePreview(index, audioUrl)}
            aria-label="{playing ? 'Pause' : 'Play'} preview of {result.title}"
          >
            {#if playing}
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z" /></svg>
            {:else}
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            {/if}
          </button>
        {/if}
        <span class="song">
          <strong>{result.title}</strong>
          <span class="muted">{result.artists.join(', ')}</span>
        </span>
        <span class="keys">
          {#if result.outcome === 'skipped'}
            <span class="muted">No preview</span>
          {:else}
            <span>{keyName(result.answer.key)}</span>
            <span class="muted">
              {result.guess ? `You: ${guessName(result.guess, allowRelativeKeys)}` : 'No guess'}
            </span>
          {/if}
        </span>
      </li>
    {/each}
  </ol>
</section>

<style>
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  li {
    display: grid;
    grid-template-columns: 1.75rem 2rem 1fr auto;
    gap: 0.75rem;
    align-items: center;
    padding: 0.6rem 0;
    border-top: 1px solid var(--border);
  }

  .mark {
    font-weight: 800;
    text-align: center;
  }

  .correct .mark {
    color: var(--success);
  }

  .wrong .mark {
    color: var(--danger);
  }

  .replay {
    width: 2rem;
    height: 2rem;
    padding: 0;
    border-radius: 50%;
    border: 1px solid var(--border);
    background: transparent;
    display: grid;
    place-items: center;
  }

  .replay svg {
    width: 1rem;
    height: 1rem;
    fill: currentColor;
  }

  .replay:hover,
  .replay.playing {
    border-color: var(--accent);
    color: var(--accent-strong);
  }

  .song,
  .keys {
    display: flex;
    flex-direction: column;
    font-size: 0.9rem;
  }

  .song {
    min-width: 0;
  }

  .keys {
    text-align: right;
  }

  /* Narrow screens: keys go under the song, so titles and artists get the full width. */
  @media (max-width: 520px) {
    li {
      grid-template-columns: 1.75rem 2rem minmax(0, 1fr);
      row-gap: 0.2rem;
    }

    .mark,
    .replay,
    .replay-slot {
      grid-row: span 2;
    }

    .keys {
      grid-column: 3;
      flex-direction: row;
      flex-wrap: wrap;
      column-gap: 0.6rem;
      text-align: left;
    }
  }
</style>
