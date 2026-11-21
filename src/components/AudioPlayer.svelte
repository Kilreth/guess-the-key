<script lang="ts">
  /**
   * Plays a preview. When `locked` (hard mode), there's no pausing, seeking
   * or replaying: the preview plays once from start to finish.
   */
  import { onMount } from 'svelte';

  let { src, locked, onEnded }: { src: string; locked: boolean; onEnded: () => void } = $props();

  let audio: HTMLAudioElement;
  let currentTime = $state(0);
  let duration = $state(0);
  let paused = $state(true);
  let ended = $state(false);
  /** The browser blocked autoplay, so the user has to press play once. */
  let needsStart = $state(false);

  const canPause = $derived(!locked);
  // Hard mode can still resume after the browser or OS pauses playback
  // (e.g. a phone call), but can't replay once the preview has ended.
  const canPlay = $derived(!locked || !ended);

  function formatTime(seconds: number): string {
    const s = Math.floor(seconds);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  async function play() {
    try {
      await audio.play();
      needsStart = false;
    } catch {
      needsStart = true;
    }
  }

  function toggle() {
    if (paused) play();
    else if (canPause) audio.pause();
  }

  function seek(event: Event) {
    if (locked) return;
    audio.currentTime = Number((event.currentTarget as HTMLInputElement).value);
  }

  onMount(play);
</script>

<div class="card player">
  <audio
    bind:this={audio}
    {src}
    bind:currentTime
    bind:duration
    bind:paused
    onplay={() => (ended = false)}
    onpause={() => {
      // Hard mode: undo pauses from outside the UI, e.g. media keys.
      if (locked && !audio.ended) play();
    }}
    onended={() => {
      ended = true;
      onEnded();
    }}
    preload="auto"
  ></audio>

  <button
    class="play"
    onclick={toggle}
    disabled={paused ? !canPlay : !canPause}
    aria-label={paused ? 'Play' : 'Pause'}
  >
    {#if paused}
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
    {:else}
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z" /></svg>
    {/if}
  </button>

  <div class="timeline">
    <input
      type="range"
      min="0"
      max={duration || 30}
      step="0.1"
      value={currentTime}
      oninput={seek}
      disabled={locked}
      aria-label="Playback position"
    />
    <div class="times muted">
      <span>{formatTime(currentTime)}</span>
      {#if locked}
        <span class="lock">Hard mode: no pausing or replaying</span>
      {:else if needsStart}
        <span>Press play to start the preview</span>
      {/if}
      <span>{formatTime(duration)}</span>
    </div>
  </div>
</div>

<style>
  .player {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem 1.25rem;
  }

  .play {
    flex: none;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    border: none;
    background: var(--accent);
    display: grid;
    place-items: center;
  }

  .play svg {
    width: 26px;
    height: 26px;
    fill: var(--accent-contrast);
  }

  .timeline {
    flex: 1;
  }

  input[type='range'] {
    width: 100%;
    accent-color: var(--accent);
  }

  input[type='range']:disabled {
    opacity: 1;
    cursor: default;
  }

  .times {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
  }

  .lock {
    color: var(--warning);
  }
</style>
