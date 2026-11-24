<script lang="ts">
  import type { Score } from '../lib/game/session';

  /** `songNumber` is the song on screen, counting from 1. */
  let { score, songNumber }: { score: Score; songNumber: number } = $props();
</script>

<dl>
  <div class="panel">
    <dt>Song</dt>
    <dd>{songNumber}/{score.total}</dd>
  </div>
  <div class="panel">
    <dt>Correct</dt>
    <dd>{score.correct}/{score.guessed}</dd>
  </div>
  {#if score.skipped > 0}
    <div class="panel">
      <dt>Skipped</dt>
      <dd>{score.skipped}</dd>
    </div>
  {/if}
</dl>

<style>
  dl {
    display: flex;
    gap: 0.5rem;
    margin: 0;
  }

  div {
    border: 1px solid var(--border);
    border-radius: var(--radius-small);
    padding: 0.4rem 0.9rem;
    text-align: center;
    min-width: 5.25rem;
  }

  dt {
    font-size: 0.9rem;
    font-family: var(--font-serif);
    font-style: italic;
    line-height: 1.2;
    color: var(--text-muted);
  }

  dd {
    margin: 0;
    font-weight: 700;
    font-size: 1.15rem;
    font-variant-numeric: tabular-nums;
  }
</style>
