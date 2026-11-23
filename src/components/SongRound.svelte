<script lang="ts">
  /** One song: load it, play it, take a guess, and reveal the answer. */
  import { onDestroy, onMount } from 'svelte';
  import AudioPlayer from './AudioPlayer.svelte';
  import KeyPicker from './KeyPicker.svelte';
  import RevealPanel from './RevealPanel.svelte';
  import TrackCard from './TrackCard.svelte';
  import { loadPreview, type LoadedPreview } from '../lib/audio/preview';
  import { fetchTrack, type Track } from '../lib/deezer/api';
  import { guessOutcome, type KeyEstimate, type Settings, type SongResult } from '../lib/game/session';
  import type { Key } from '../lib/music/keys';

  let {
    trackId,
    settings,
    isLast,
    onResult,
    onNext,
    onSkip,
  }: {
    trackId: number;
    settings: Settings;
    isLast: boolean;
    onResult: (result: SongResult) => void;
    onNext: () => void;
    onSkip: (track: Track) => void;
  } = $props();

  type Phase = 'loading' | 'error' | 'guessing' | 'revealed';

  let phase: Phase = $state('loading');
  let errorMessage = $state('');
  let track: Track | null = $state(null);
  let preview: LoadedPreview | null = $state(null);
  let estimate: KeyEstimate | null = $state(null);
  let selected: Key | null = $state(null);
  /** undefined = not yet submitted; null = submitted without a guess (hard mode timeout). */
  let submitted: Key | null | undefined = $state(undefined);
  let result: SongResult | null = $state(null);
  /** Incremented on every load and on destroy, so stale async results can be ignored. */
  let loadCount = 0;

  async function load() {
    const thisLoad = ++loadCount;
    const isStale = () => thisLoad !== loadCount;
    phase = 'loading';
    preview?.release();
    preview = null;
    estimate = null;
    try {
      track = await fetchTrack(trackId);
      if (isStale()) return;
      if (!track.previewUrl) {
        onSkip(track);
        return;
      }
      const loaded = await loadPreview(track.previewUrl);
      if (isStale()) return loaded.release();
      preview = loaded;
      phase = 'guessing';
      loaded.analysis.then(
        (value) => {
          if (isStale()) return;
          estimate = value;
          revealIfReady();
        },
        () => {
          if (!isStale()) fail("Couldn't work out this song's key.");
        },
      );
    } catch (e) {
      if (!isStale()) fail(e instanceof Error ? e.message : String(e));
    }
  }

  function fail(message: string) {
    errorMessage = message;
    phase = 'error';
    preview?.release();
    preview = null;
  }

  function submit(guess: Key | null) {
    if (phase !== 'guessing' || submitted !== undefined) return;
    submitted = guess;
    revealIfReady();
  }

  /** Reveals once there's both a submitted guess and a detected key. */
  function revealIfReady() {
    if (phase !== 'guessing' || submitted === undefined || !estimate || !track) return;
    result = {
      trackId: track.id,
      title: track.title,
      artists: track.artists,
      outcome: guessOutcome(submitted, estimate.key, settings.allowRelativeKeys),
      guess: submitted,
      answer: estimate,
      // From here on the result owns the preview, so the final screen can replay it.
      audioUrl: preview?.audioUrl,
    };
    phase = 'revealed';
    onResult(result);
  }

  function handleEnded() {
    // In hard mode, running out of preview without a submitted guess counts as wrong.
    if (settings.hardMode) submit(null);
  }

  onMount(load);
  onDestroy(() => {
    loadCount++;
    // Once revealed, the preview belongs to the result (see revealIfReady).
    if (!result) preview?.release();
  });
</script>

<div class="round">
  {#if track && phase !== 'loading'}
    <TrackCard {track}>
      {#if preview && (phase === 'guessing' || phase === 'revealed')}
        <AudioPlayer src={preview.audioUrl} locked={settings.hardMode} onEnded={handleEnded} />
      {/if}
    </TrackCard>
  {:else}
    <div class="card placeholder" aria-busy="true">
      <div class="spinner" aria-hidden="true"></div>
      <p class="muted">Loading song…</p>
    </div>
  {/if}

  {#if phase === 'error'}
    <div class="card error" role="alert">
      <p>{errorMessage}</p>
      <button class="btn btn-primary" onclick={load}>Try again</button>
    </div>
  {:else if preview && (phase === 'guessing' || phase === 'revealed')}
    {#if phase === 'revealed' && result?.answer}
      <RevealPanel {result} answer={result.answer} allowRelativeKeys={settings.allowRelativeKeys} {isLast} {onNext} />
    {:else}
      <div class="card guess">
        <KeyPicker bind:selected highlightRelative={settings.allowRelativeKeys} disabled={submitted !== undefined} />
        <div class="actions">
          {#if submitted !== undefined}
            <p class="muted" aria-live="polite">Working out the key…</p>
          {:else}
            <button class="btn btn-primary btn-large" disabled={!selected} onclick={() => submit(selected)}>
              Submit guess
            </button>
          {/if}
        </div>
      </div>
    {/if}
  {/if}
</div>

<style>
  .round {
    display: grid;
    gap: var(--space-y-s);
  }

  .placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 13.75rem;
  }

  .spinner {
    width: 2.25rem;
    height: 2.25rem;
    border: 3px solid var(--border);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .error {
    border-color: var(--danger);
    text-align: center;
  }

  .error p {
    margin-top: 0;
  }

  .guess {
    padding-block: var(--space-y-l);
    /* Solid, so the keys read clearly over the background, in a softer color than plain white */
    background: var(--surface-soft);
  }

  .actions {
    display: flex;
    justify-content: center;
    margin-top: var(--space-y-m);
  }

  .actions p {
    margin: 0.5rem 0;
  }
</style>
