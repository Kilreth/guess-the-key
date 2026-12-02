<script lang="ts">
  import PicksRow from './PicksRow.svelte';
  import Toggle from './Toggle.svelte';
  import { fetchCollection } from '../lib/deezer/api';
  import { parseDeezerLink } from '../lib/deezer/links';
  import { createSession, type Session, type Settings } from '../lib/game/session';
  import { SETTING_LABELS } from '../lib/game/settingLabels';
  import { PICKS } from '../lib/picks';

  let {
    link = $bindable(),
    settings = $bindable(),
    onStart,
  }: { link: string; settings: Settings; onStart: (session: Session) => void } = $props();

  let error = $state('');
  let loading = $state(false);

  async function start(event: SubmitEvent) {
    event.preventDefault();
    const parsed = parseDeezerLink(link);
    if (!parsed.ok) {
      error = parsed.error;
      return;
    }
    error = '';
    loading = true;
    try {
      const collection = await fetchCollection(parsed.source);
      if (collection.trackIds.length === 0) throw new Error('That album or playlist has no songs.');
      onStart(createSession(link.trim(), collection, { ...settings }));
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      loading = false;
    }
  }
</script>

<section class="intro">
  <h1>Guess the Key</h1>
  <p class="muted">Listen to teasers of your favourite songs, and name the musical key of each one.</p>
</section>

<!-- novalidate: parseDeezerLink gives friendlier errors than the browser's URL check. -->
<form class="card" novalidate onsubmit={start}>
  <div class="label-row">
    <label for="deezer-link" class="field-label">Deezer song, album or playlist link</label>
    <!-- Helps players find a song to paste in; leaves the app, so it opens in a new tab -->
    <a class="browse" href="https://www.deezer.com/en/channels/explore/" target="_blank" title="Find music on Deezer, then copy its link here">
      Browse Deezer
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
      </svg>
    </a>
  </div>
  <div class="link-row">
    <input
      id="deezer-link"
      type="url"
      inputmode="url"
      placeholder="https://www.deezer.com/album/..."
      bind:value={link}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? 'link-error' : undefined}
    />
  </div>
  {#if error}
    <p id="link-error" class="error" role="alert">{error}</p>
  {/if}

  {#if PICKS.length}
    <PicksRow
      picks={PICKS}
      selectedLink={link.trim()}
      onSelect={(pick) => {
        link = pick.link;
        error = '';
      }}
    />
  {/if}

  <div class="toggles">
    {#each SETTING_LABELS as { key, label, description } (key)}
      <Toggle {label} {description} bind:checked={settings[key]} />
    {/each}
  </div>

  <button class="btn btn-primary btn-large start" type="submit" disabled={loading}>
    {loading ? 'Loading songs…' : 'Start game'}
  </button>
</form>

<style>
  .intro {
    text-align: center;
    margin-bottom: 2rem;
  }

  .intro h1 {
    font-size: clamp(2rem, 5vw, 2.75rem);
  }

  form {
    display: flex;
    flex-direction: column;
  }

  /* The field label, with the Browse Deezer link at the far end (or below it, if they don't fit) */
  .label-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
    margin: 0 0 0.6rem;
  }

  .field-label {
    font-size: 0.95rem;
    font-weight: 600;
  }

  /* Leaves the app, so it matches the nav bar's kilreth.com link: an accent-outlined pill */
  .browse {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.35rem 0.9rem;
    border: 1px solid var(--accent);
    border-radius: 999px;
    color: var(--accent);
    font-size: 0.9rem;
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;
  }

  .browse:hover {
    background: var(--accent);
    color: var(--accent-contrast);
  }

  .browse svg {
    width: 0.95rem;
    height: 0.95rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  input {
    width: 100%;
    font: inherit;
    padding: 0.75rem 1rem;
    border-radius: var(--radius-small);
    border: 1px solid var(--border);
    background: var(--bg);
    color: var(--text);
  }

  input[aria-invalid='true'] {
    border-color: var(--danger);
  }

  .error {
    color: var(--danger);
    margin: 0.5rem 0 0;
    font-size: 0.9rem;
  }

  .toggles {
    display: grid;
    gap: 1.1rem;
    margin: 1.75rem 0;
    padding-top: 1.5rem;
    border-top: 1px solid var(--border);
  }

  .start {
    align-self: center;
    min-width: 13.75rem;
  }
</style>
