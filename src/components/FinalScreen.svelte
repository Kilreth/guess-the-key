<script lang="ts">
  import { onDestroy } from 'svelte';
  import SettingsSummary from './SettingsSummary.svelte';
  import { releasePreviews } from '../lib/audio/preview';
  import { getScore, guessName, type Outcome, type Session } from '../lib/game/session';
  import { keyName } from '../lib/music/keys';
  import { buildGameLink } from '../lib/routing';

  let { session, onNewGame }: { session: Session; onNewGame: () => void } = $props();

  const score = $derived(getScore(session));
  const percent = $derived(score.complete ? Math.round((score.correct / score.complete) * 100) : 0);
  const OUTCOME_LABELS: Record<Outcome, string> = { correct: '✓', wrong: '✗', skipped: '–' };

  let copyStatus = $state('');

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
    releasePreviews(session.results);
  });

  async function copyGameLink() {
    try {
      await navigator.clipboard.writeText(buildGameLink(session.link, window.location));
      copyStatus = 'Link copied!';
    } catch {
      copyStatus = "Couldn't copy. Your browser blocked clipboard access.";
    }
    setTimeout(() => (copyStatus = ''), 3000);
  }
</script>

<section class="card final">
  <p class="eyebrow muted">Final score</p>
  <h1 class="score">{score.correct}<span class="muted">/{score.complete}</span></h1>
  <p class="percent">{percent}% correct</p>
  <p class="breakdown muted">
    {score.complete}/{score.total} complete · {score.correct}/{score.complete} correct
    {#if score.skipped > 0}· {score.skipped}/{score.complete} skipped{/if}
  </p>

  <h2 class="collection">{session.collectionTitle}</h2>
  <p class="link"><a href={session.link} target="_blank" rel="noopener noreferrer">{session.link}</a></p>

  <SettingsSummary settings={session.settings} />

  <div class="actions">
    <button class="btn btn-primary btn-large" onclick={onNewGame}>New game</button>
    <button class="btn btn-large" onclick={copyGameLink}>Copy game link</button>
  </div>
  <p class="copy-status" aria-live="polite">{copyStatus}</p>
</section>

<section class="card songs">
  <h2>Songs</h2>
  <ol>
    {#each session.results as result, index (index)}
      <li class={result.outcome}>
        <span class="mark" aria-label={result.outcome}>{OUTCOME_LABELS[result.outcome]}</span>
        {#if result.audioUrl}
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
        {:else}
          <span class="replay-slot" aria-hidden="true"></span>
        {/if}
        <span class="song">
          <strong>{result.title}</strong>
          <span class="muted">{result.artists.join(', ')}</span>
        </span>
        <span class="keys">
          {#if result.outcome === 'skipped'}
            <span class="muted">No preview</span>
          {:else if result.answer}
            <span>{keyName(result.answer.key)}</span>
            <span class="muted">
              {result.guess ? `You: ${guessName(result.guess, session.settings.allowRelativeKeys)}` : 'No guess'}
            </span>
          {/if}
        </span>
      </li>
    {/each}
  </ol>
</section>

<style>
  .final {
    text-align: center;
    margin-bottom: 1rem;
  }

  .eyebrow {
    margin: 0;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .score {
    font-size: clamp(3.5rem, 12vw, 5.5rem);
    margin: 0.25rem 0 0;
    font-variant-numeric: tabular-nums;
  }

  .percent {
    font-size: 1.25rem;
    font-weight: 600;
    margin: 0;
    color: var(--accent-strong);
  }

  .breakdown {
    margin: 0.25rem 0 1.5rem;
  }

  .collection {
    font-size: 1.25rem;
    margin-bottom: 0.25rem;
  }

  .link {
    margin: 0 0 1rem;
    overflow-wrap: anywhere;
    font-size: 0.9rem;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.75rem;
    margin-top: 1.5rem;
  }

  .copy-status {
    min-height: 1.5em;
    margin: 0.75rem 0 0;
    font-size: 0.9rem;
  }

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
