<script lang="ts">
  import { onDestroy } from 'svelte';
  import ResultsList from './ResultsList.svelte';
  import SettingsSummary from './SettingsSummary.svelte';
  import { releasePreviews } from '../lib/audio/preview';
  import { getScore, type Session } from '../lib/game/session';
  import { buildGameLink } from '../lib/routing';

  let { session, onNewGame }: { session: Session; onNewGame: () => void } = $props();

  const score = $derived(getScore(session));

  let copyStatus = $state('');

  // The game's previews were kept for replaying here; free them on the way out.
  onDestroy(() => releasePreviews(session.results));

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
  <p class="eyebrow muted">You guessed</p>
  <h1 class="score">{score.correct}<span class="muted">/{score.guessed}</span></h1>
  <p class="percent">{score.percent}% correct</p>
  {#if score.skipped > 0}
    <p class="skip-count muted">{score.skipped} skipped</p>
  {/if}

  <h2 class="collection">{session.collectionTitle}</h2>
  <p class="link"><a href={session.link} target="_blank" rel="noopener noreferrer">{session.link}</a></p>

  <SettingsSummary settings={session.settings} />

  <div class="actions">
    <button class="btn btn-primary btn-large" onclick={onNewGame}>New game</button>
    <button class="btn btn-large" onclick={copyGameLink}>Copy game link</button>
  </div>
  <p class="copy-status" aria-live="polite">{copyStatus}</p>
</section>

<ResultsList results={session.results} allowRelativeKeys={session.settings.allowRelativeKeys} />

<style>
  .final {
    text-align: center;
    margin-bottom: 1rem;
  }

  .eyebrow {
    margin: 0;
    font-size: 1rem;
    font-family: var(--font-serif);
    font-style: italic;
    line-height: 1.2;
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

  .skip-count {
    margin: 0.25rem 0 0;
  }

  .collection {
    font-size: 1.25rem;
    margin-top: 1.5rem;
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
</style>
