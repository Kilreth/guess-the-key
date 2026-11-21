<script lang="ts">
  import Scoreboard from './Scoreboard.svelte';
  import SongRound from './SongRound.svelte';
  import type { Track } from '../lib/deezer/api';
  import { getScore, recordResult, type Session, type SongResult } from '../lib/game/session';
  import { showToast } from '../lib/ui/toasts.svelte';

  let { session: initialSession, onFinish }: { session: Session; onFinish: (session: Session) => void } = $props();

  // svelte-ignore state_referenced_locally
  let session = $state(initialSession);
  /** Index of the song on screen. Can lag results by one while a result is shown. */
  let position = $state(0);

  function record(result: SongResult) {
    session = recordResult(session, result);
  }

  function next() {
    if (position + 1 >= session.trackIds.length) onFinish(session);
    else position += 1;
  }

  function skip(track: Track) {
    showToast(`Skipped "${track.title}" by ${track.artists.join(', ')}: Deezer has no preview for it.`);
    record({ trackId: track.id, title: track.title, artists: track.artists, outcome: 'skipped', guess: null, answer: null });
    next();
  }
</script>

<div class="header">
  <div>
    <p class="eyebrow muted">Now playing from</p>
    <h1>{session.collectionTitle}</h1>
  </div>
  <Scoreboard score={getScore(session)} />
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

<style>
  .header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  .eyebrow {
    margin: 0;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  h1 {
    margin: 0;
    font-size: 1.5rem;
  }
</style>
