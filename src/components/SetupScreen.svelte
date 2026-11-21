<script lang="ts">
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
  <h1>Guess the key</h1>
  <p class="muted">Listen to 30-second previews from Deezer and name the musical key of each song.</p>
</section>

<!-- novalidate: parseDeezerLink gives friendlier errors than the browser's URL check. -->
<form class="card" novalidate onsubmit={start}>
  <label for="deezer-link" class="field-label">Deezer song, album or playlist link</label>
  <div class="link-row">
    <input
      id="deezer-link"
      type="url"
      inputmode="url"
      placeholder="https://www.deezer.com/album/302127"
      bind:value={link}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? 'link-error' : undefined}
    />
  </div>
  {#if error}
    <p id="link-error" class="error" role="alert">{error}</p>
  {/if}

  {#if PICKS.length}
    <h2 class="field-label">Jonathan's picks</h2>
    <ul class="picks">
      {#each PICKS as pick (pick.link)}
        <li>
          <button
            type="button"
            class="pick"
            class:selected={pick.link === link.trim()}
            aria-pressed={pick.link === link.trim()}
            onclick={() => {
              link = pick.link;
              error = '';
            }}
          >
            <span class="pick-name">{pick.name}</span>
            {#if pick.description}<span class="muted">{pick.description}</span>{/if}
          </button>
        </li>
      {/each}
    </ul>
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

  .field-label {
    display: block;
    font-size: 0.95rem;
    font-weight: 600;
    margin: 0 0 0.5rem;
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

  h2.field-label {
    margin-top: 1.75rem;
  }

  .picks {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 0.75rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .pick {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
    padding: 0.85rem 1rem;
    border-radius: var(--radius-small);
    border: 1px solid var(--border);
    background: var(--surface-raised);
    font-size: 0.9rem;
  }

  .pick:hover {
    border-color: var(--accent);
  }

  .pick.selected {
    border-color: var(--accent);
    box-shadow: inset 0 0 0 1px var(--accent);
  }

  .pick-name {
    font-weight: 600;
    font-size: 1rem;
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
    min-width: 220px;
  }
</style>
