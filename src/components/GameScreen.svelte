<script lang="ts">
  import { onDestroy } from 'svelte';
  import Scoreboard from './Scoreboard.svelte';
  import SongRound from './SongRound.svelte';
  import { releasePreviews } from '../lib/audio/preview';
  import type { Track } from '../lib/deezer/api';
  import { getScore, recordResult, type Session, type SongResult } from '../lib/game/session';
  import { showToast } from '../lib/ui/toasts.svelte';

  let { session: initialSession, onFinish }: { session: Session; onFinish: (session: Session) => void } = $props();

  // svelte-ignore state_referenced_locally
  let session = $state(initialSession);
  /** Index of the song on screen. Can lag results by one while a result is shown. */
  let position = $state(0);
  /** Once finished, the final screen takes over the kept previews. */
  let finished = false;

  function record(result: SongResult) {
    session = recordResult(session, result);
  }

  function next() {
    if (position + 1 >= session.trackIds.length) {
      finished = true;
      onFinish(session);
    } else position += 1;
  }

  // An abandoned game's previews are no longer needed.
  onDestroy(() => {
    if (!finished) releasePreviews(session.results);
  });

  function skip(track: Track) {
    showToast(`Skipped "${track.title}" by ${track.artists.join(', ')}: Deezer has no preview for it.`);
    record({ trackId: track.id, title: track.title, artists: track.artists, outcome: 'skipped', guess: null, answer: null });
    next();
  }
</script>

<div class="game">
  <div class="header">
    <div>
      <p class="eyebrow muted">Now playing from</p>
      <h1>{session.collectionTitle}</h1>
    </div>
    <Scoreboard score={getScore(session)} songNumber={position + 1} />
  </div>

  {#key position}
    <SongRound
      trackId={session.trackIds[position]}
      settings={session.settings}
      isLast={position + 1 >= session.trackIds.length}
      onResult={record}
      onNext={next}
      onSkip={skip}
    />
  {/key}
</div>

<style>
  /*
   * On screens taller than the game needs (see --game-fit-height in app.css), move
   * it down, leaving --game-top-share of the spare room above it. The offset depends
   * only on the screen, not on what's showing, so the game doesn't jump between
   * songs or phases. Phone-width layouts are taller and scroll, so they're left alone.
   */
  @media (min-width: 641px) {
    .game {
      padding-top: max(0px, (100vh - var(--game-fit-height)) * var(--game-top-share));
      padding-top: max(0px, (100svh - var(--game-fit-height)) * var(--game-top-share));
    }
  }

  .header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: var(--space-y-l);
  }

  .eyebrow {
    margin: 0;
    font-size: 1rem;
    font-family: var(--font-serif);
    font-style: italic;
    line-height: 1.2;
  }

  h1 {
    margin: 0;
    font-size: 1.5rem;
  }
</style>
