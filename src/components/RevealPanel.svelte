<script lang="ts">
  import { keyName, type KeyEstimate } from '../lib/music/keys';
  import { guessName, type SongResult } from '../lib/game/session';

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
      <dd>{result.guess ? guessName(result.guess, allowRelativeKeys) : 'No guess in time'}</dd>
    </div>
  </dl>

  <!-- svelte-ignore a11y_autofocus -->
  <button class="btn btn-primary btn-large" onclick={onNext} autofocus>
    {isLast ? 'See results' : 'Next song'}
  </button>
</section>

<style>
  .reveal {
    /* Solid (see background), so the result reads clearly over the background photo */
    text-align: center;
    border-color: var(--danger);
    background:
      linear-gradient(180deg, color-mix(in srgb, var(--danger) 10%, transparent), transparent 50%),
      var(--surface-soft);
  }

  .reveal.correct {
    border-color: var(--success);
    background:
      linear-gradient(180deg, color-mix(in srgb, var(--success) 12%, transparent), transparent 50%),
      var(--surface-soft);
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
    grid-template-columns: repeat(auto-fit, minmax(9.375rem, 1fr));
    gap: 1rem;
    margin: 0 0 1.5rem;
  }

  dt {
    font-size: 0.95rem;
    font-family: var(--font-serif);
    font-style: italic;
    line-height: 1.2;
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

</style>
