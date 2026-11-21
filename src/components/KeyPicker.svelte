<script lang="ts">
  import { MODES, PITCH_CLASSES, flatName, sameKey, sharpName, type Key } from '../lib/music/keys';

  let { selected = $bindable(), disabled = false }: { selected: Key | null; disabled?: boolean } = $props();
</script>

<fieldset {disabled}>
  <legend>Your guess</legend>
  {#each MODES as mode (mode)}
    <div class="row">
      <span class="mode">{mode === 'major' ? 'Major' : 'Minor'}</span>
      <div class="keys">
        {#each PITCH_CLASSES as tonic (tonic)}
          {@const key = { tonic, mode }}
          {@const flat = flatName(tonic)}
          <button
            type="button"
            class="key"
            class:black={flat !== null}
            class:selected={selected !== null && sameKey(selected, key)}
            aria-pressed={selected !== null && sameKey(selected, key)}
            aria-label="{sharpName(tonic)}{flat ? ` or ${flat}` : ''} {mode}"
            onclick={() => (selected = key)}
          >
            <span class="sharp">{sharpName(tonic)}{mode === 'minor' ? 'm' : ''}</span>
            {#if flat}<span class="flat">{flat}{mode === 'minor' ? 'm' : ''}</span>{/if}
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

  .key {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 3.25rem;
    padding: 0.25rem 0;
    border-radius: var(--radius-small);
    border: 1px solid var(--border);
    background: var(--surface-raised);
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

  .sharp {
    font-weight: 700;
  }

  .flat {
    font-size: 0.75rem;
    opacity: 0.7;
  }

  @media (max-width: 640px) {
    .row {
      grid-template-columns: 1fr;
      gap: 0.4rem;
    }

    .keys {
      grid-template-columns: repeat(6, 1fr);
    }
  }
</style>
