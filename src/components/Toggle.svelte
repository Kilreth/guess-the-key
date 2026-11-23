<script lang="ts">
  let {
    label,
    description,
    checked = $bindable(),
  }: { label: string; description: string; checked: boolean } = $props();
</script>

<label class="toggle">
  <input type="checkbox" role="switch" bind:checked />
  <span class="track" aria-hidden="true"><span class="thumb"></span></span>
  <span class="text">
    <span class="label">{label}</span>
    <span class="description muted">{description}</span>
  </span>
</label>

<style>
  .toggle {
    display: flex;
    gap: 0.85rem;
    align-items: flex-start;
    cursor: pointer;
  }

  input {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
  }

  .track {
    flex: none;
    width: 2.625rem;
    height: 1.5rem;
    border-radius: 999px;
    background: var(--toggle-off);
    position: relative;
    transition: background 0.15s;
    margin-top: 2px;
  }

  .thumb {
    position: absolute;
    top: 0.1875rem;
    left: 0.1875rem;
    width: 1.125rem;
    height: 1.125rem;
    border-radius: 50%;
    background: var(--toggle-thumb);
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.2);
    transition: transform 0.15s;
  }

  input:checked + .track {
    background: var(--accent);
  }

  input:checked + .track .thumb {
    transform: translateX(1.125rem);
  }

  input:focus-visible + .track {
    outline: 2px solid var(--accent-strong);
    outline-offset: 2px;
  }

  .text {
    display: flex;
    flex-direction: column;
  }

  .label {
    font-weight: 600;
  }

  .description {
    font-size: 0.875rem;
  }
</style>
