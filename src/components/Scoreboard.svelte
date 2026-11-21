<script lang="ts">
  import type { Score } from '../lib/game/session';

  let { score }: { score: Score } = $props();
</script>

<dl>
  <div>
    <dt>Complete</dt>
    <dd>{score.complete}/{score.total}</dd>
  </div>
  <div>
    <dt>Correct</dt>
    <dd>{score.correct}/{score.complete}</dd>
  </div>
  {#if score.skipped > 0}
    <div>
      <dt>Skipped</dt>
      <dd>{score.skipped}/{score.complete}</dd>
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
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-small);
    padding: 0.4rem 0.9rem;
    text-align: center;
    min-width: 84px;
  }

  dt {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-muted);
  }

  dd {
    margin: 0;
    font-weight: 700;
    font-size: 1.15rem;
    font-variant-numeric: tabular-nums;
  }
</style>
