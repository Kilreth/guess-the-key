<script lang="ts">
  import { keyName, relativeKey, sameKey } from '../lib/music/keys';
  import type { KeyEstimate, SongResult } from '../lib/game/session';

  let {
    result,
    answer,
    allowRelativeKeys,
    isLast,
    onNext,
  }: {
    result: SongResult;
    answer: KeyEstimate;
    allowRelativeKeys: boolean;
    isLast: boolean;
    onNext: () => void;
  } = $props();

  const correct = $derived(result.outcome === 'correct');
  const viaRelative = $derived(correct && result.guess !== null && !sameKey(result.guess, answer.key));
</script>

<section class="card reveal" class:correct aria-live="polite">
  <p class="verdict">{correct ? 'Correct!' : 'Not quite'}</p>

  <dl>
    <div>
      <dt>Detected key</dt>
      <dd class="answer">{keyName(answer.key)}</dd>
    </div>
    <div>
      <dt>Confidence</dt>
      <dd>{Math.round(answer.confidence * 100)}%</dd>
    </div>
    <div>
      <dt>Your guess</dt>
      <dd>{result.guess ? keyName(result.guess) : 'No guess in time'}</dd>
    </div>
  </dl>

  {#if viaRelative}
    <p class="note muted">Counted as correct: {keyName(result.guess!)} is the relative key.</p>
  {:else if !correct && allowRelativeKeys}
    <p class="note muted">The relative key, {keyName(relativeKey(answer.key))}, would also have counted.</p>
  {/if}

  <!-- svelte-ignore a11y_autofocus -->
  <button class="btn btn-primary btn-large" onclick={onNext} autofocus>
    {isLast ? 'See results' : 'Next song'}
  </button>
</section>

<style>
  .reveal {
    text-align: center;
    border-color: var(--danger);
    background:
      linear-gradient(180deg, color-mix(in srgb, var(--danger) 10%, transparent), transparent 50%),
      var(--surface);
  }

  .reveal.correct {
    border-color: var(--success);
    background:
      linear-gradient(180deg, color-mix(in srgb, var(--success) 12%, transparent), transparent 50%),
      var(--surface);
  }

  .verdict {
    font-size: 1.75rem;
    font-weight: 800;
    margin: 0 0 1rem;
    color: var(--danger);
  }

  .correct .verdict {
    color: var(--success);
  }

  dl {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 1rem;
    margin: 0 0 1rem;
  }

  dt {
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-muted);
  }

  dd {
    margin: 0.2rem 0 0;
    font-size: 1.2rem;
    font-weight: 600;
  }

  .answer {
    font-size: 1.5rem;
  }

  .note {
    margin: 0 0 1.25rem;
    font-size: 0.9rem;
  }
</style>
