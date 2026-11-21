<script lang="ts">
  /**
   * The guess grid. Normally 24 buttons (12 major, 12 minor). With
   * `groupRelative`, 12 buttons, each a major key and its relative minor;
   * the selected value is then the major key of the pair.
   */
  import { MODES, PITCH_CLASSES, flatName, relativeKey, sameKey, sharpName, type Key, type Mode } from '../lib/music/keys';

  let {
    selected = $bindable(),
    groupRelative,
    disabled = false,
  }: { selected: Key | null; groupRelative: boolean; disabled?: boolean } = $props();

  const MODE_LABELS: Record<Mode, string> = { major: 'Major', minor: 'Minor' };

  /** Button text for a key, e.g. { sharp: 'C♯m', flat: 'D♭m' }. */
  function label(key: Key): { sharp: string; flat: string | null } {
    const suffix = key.mode === 'minor' ? 'm' : '';
    const flat = flatName(key.tonic);
    return { sharp: sharpName(key.tonic) + suffix, flat: flat && flat + suffix };
  }

  function ariaName(key: Key): string {
    const flat = flatName(key.tonic);
    return `${sharpName(key.tonic)}${flat ? ` or ${flat}` : ''} ${key.mode}`;
  }

  function isSelected(key: Key): boolean {
    return selected !== null && sameKey(selected, key);
  }
</script>

{#snippet keyButton(key: Key, pair: Key | null)}
  <button
    type="button"
    class="key"
    class:black={flatName(key.tonic) !== null}
    class:selected={isSelected(key)}
    aria-pressed={isSelected(key)}
    aria-label={pair ? `${ariaName(key)}, or ${ariaName(pair)}` : ariaName(key)}
    onclick={() => (selected = key)}
  >
    {#each pair ? [key, pair] : [key] as part, index (index)}
      {@const text = label(part)}
      <span class="name" class:secondary={index > 0}>
        <span class="sharp">{text.sharp}</span>
        {#if text.flat}<span class="flat">{pair ? ' / ' : ''}{text.flat}</span>{/if}
      </span>
    {/each}
  </button>
{/snippet}

<fieldset {disabled}>
  <legend>Your guess</legend>
  {#if groupRelative}
    <p class="hint muted">Relative keys are grouped: each choice is a major key and its relative minor.</p>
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
    min-height: 3.25rem;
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

  /* Ungrouped: sharp name above, flat name below */
  .keys:not(.grouped) .name {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .sharp {
    font-weight: 700;
  }

  .flat {
    font-size: 0.75rem;
    opacity: 0.7;
  }

  /* Grouped: major on the first line, relative minor below */
  .grouped .flat {
    font-size: inherit;
  }

  .name.secondary {
    font-size: 0.85rem;
    opacity: 0.75;
  }

  .name.secondary .sharp {
    font-weight: 500;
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
