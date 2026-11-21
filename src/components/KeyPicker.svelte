<script lang="ts">
  /**
   * The guess grid. Normally 24 buttons (12 major, 12 minor). With
   * `groupRelative`, 12 buttons, each a major key and its relative minor;
   * the selected value is then the major key of the pair.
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
    groupRelative,
    disabled = false,
  }: { selected: Key | null; groupRelative: boolean; disabled?: boolean } = $props();

  const MODE_LABELS: Record<Mode, string> = { major: 'Major', minor: 'Minor' };

  function isSelected(key: Key): boolean {
    return selected !== null && sameKey(selected, key);
  }
</script>

{#snippet keyButton(key: Key, pair: Key | null)}
  <button
    type="button"
    class="key"
    class:black={isBlackKey(key.tonic)}
    class:selected={isSelected(key)}
    aria-pressed={isSelected(key)}
    aria-label={pair ? `${keyName(key)} or ${keyName(pair)}` : keyName(key)}
    onclick={() => (selected = key)}
  >
    {#each pair ? [key, pair] : [key] as part, index (index)}
      <span class="name" class:secondary={index > 0}>{shortKeyName(part)}</span>
    {/each}
  </button>
{/snippet}

<fieldset {disabled}>
  <legend>Your guess</legend>
  {#if groupRelative}
    <p class="hint muted">Relative keys are grouped: each choice covers both keys, e.g. C major and A minor.</p>
    <div class="keys grouped">
      {#each PITCH_CLASSES as tonic (tonic)}
        {@const major: Key = { tonic, mode: 'major' }}
        {@render keyButton(major, relativeKey(major))}
      {/each}
    </div>
  {:else}
    {#each MODES as mode (mode)}
      <div class="row">
        <span class="mode">{MODE_LABELS[mode]}</span>
        <div class="keys">
          {#each PITCH_CLASSES as tonic (tonic)}
            {@render keyButton({ tonic, mode }, null)}
          {/each}
        </div>
      </div>
    {/each}
  {/if}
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

  .hint {
    margin: -0.5rem 0 0;
    font-size: 0.875rem;
  }

  .row {
    display: grid;
    grid-template-columns: 4rem 1fr;
    align-items: center;
    gap: 0.75rem;
  }

  .mode {
    font-size: 0.85rem;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .keys {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: 0.35rem;
  }

  .keys.grouped {
    grid-template-columns: repeat(6, 1fr);
    gap: 0.5rem;
  }

  .key {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.1rem;
    min-height: 2.75rem;
    padding: 0.35rem 0.25rem;
    border-radius: var(--radius-small);
    border: 1px solid var(--border);
    background: var(--surface-raised);
    line-height: 1.15;
    transition: border-color 0.1s, background 0.1s;
  }

  .grouped .key {
    min-height: 3.75rem;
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

  .name {
    font-weight: 700;
  }

  /* Grouped: the major and its relative minor get equal weight, split by a thin rule */
  .grouped .name {
    font-weight: 600;
    min-width: 2.5em;
    text-align: center;
  }

  .name.secondary {
    margin-top: 0.15rem;
    padding-top: 0.2rem;
    border-top: 1px solid color-mix(in srgb, currentColor 25%, transparent);
  }

  @media (max-width: 640px) {
    .row {
      grid-template-columns: 1fr;
      gap: 0.4rem;
    }

    .keys {
      grid-template-columns: repeat(6, 1fr);
    }

    .keys.grouped {
      grid-template-columns: repeat(3, 1fr);
    }
  }
</style>
