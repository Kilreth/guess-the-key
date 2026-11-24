<script lang="ts">
  /**
   * The guess grid: 12 major and 12 minor keys. With `highlightRelative`,
   * picking a key also highlights its relative, because a guess then covers
   * both (e.g. D minor and F major). `selected` is the key actually clicked.
   */
  import {
    MODES,
    PITCH_CLASSES,
    isBlackKey,
    keyName,
    relativeKey,
    sameKey,
    shortKeyName,
    type Key,
    type Mode,
  } from '../lib/music/keys';

  let {
    selected = $bindable(),
    highlightRelative,
    disabled = false,
  }: { selected: Key | null; highlightRelative: boolean; disabled?: boolean } = $props();

  const MODE_LABELS: Record<Mode, string> = { major: 'Major', minor: 'Minor' };

  function isHighlighted(key: Key): boolean {
    if (!selected) return false;
    return sameKey(selected, key) || (highlightRelative && sameKey(relativeKey(selected), key));
  }
</script>

<fieldset {disabled}>
  <legend>Your guess</legend>
  {#each MODES as mode (mode)}
    <div class="row">
      <span class="mode">{MODE_LABELS[mode]}</span>
      <div class="keys">
        {#each PITCH_CLASSES as tonic (tonic)}
          {@const key = { tonic, mode }}
          <button
            type="button"
            class="key"
            class:black={isBlackKey(tonic)}
            class:selected={isHighlighted(key)}
            aria-pressed={isHighlighted(key)}
            aria-label={keyName(key)}
            onclick={() => (selected = key)}
          >
            {shortKeyName(key)}
          </button>
        {/each}
      </div>
    </div>
  {/each}
</fieldset>

<style>
  fieldset {
    border: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.9rem;
  }

  legend {
    font-weight: 600;
    margin-bottom: 0.75rem;
    padding: 0;
  }

  .row {
    display: grid;
    grid-template-columns: 4rem 1fr;
    align-items: center;
    gap: 0.75rem;
  }

  .mode {
    font-size: 1.05rem;
    color: var(--text-muted);
    font-family: var(--font-serif);
    font-style: italic;
    line-height: 1.2;
  }

  .keys {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: 0.35rem;
  }

  .key {
    display: grid;
    place-items: center;
    /* Shorter on short screens, down to 2.4rem */
    min-height: clamp(2.4rem, 4.6vh, 2.75rem);
    padding: 0.25rem 0;
    border-radius: var(--radius-small);
    border: 1px solid var(--border);
    background: var(--surface-raised);
    font-weight: 700;
    line-height: 1.15;
    transition: border-color 0.1s, background 0.1s;
  }

  /* Accidentals echo the black keys of a piano */
  .key.black {
    background: var(--surface-sunken);
  }

  .key:hover:not(:disabled) {
    border-color: var(--accent);
  }

  .key.selected {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--accent-contrast);
  }

  @media (max-width: 640px) {
    .row {
      grid-template-columns: 1fr;
      gap: 0.4rem;
    }

    .keys {
      grid-template-columns: repeat(6, 1fr);
    }

    /* Phones scroll anyway, so keep keys at a comfortable size for fingers. */
    .key {
      min-height: 2.75rem;
    }
  }
</style>
