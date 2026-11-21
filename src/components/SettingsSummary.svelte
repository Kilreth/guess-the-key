<script lang="ts">
  import { SETTING_LABELS } from '../lib/game/settingLabels';
  import type { Settings } from '../lib/game/session';

  let { settings }: { settings: Settings } = $props();
</script>

<ul>
  {#each SETTING_LABELS as { key, label } (key)}
    <li class:on={settings[key]}>
      {label}: <strong>{settings[key] ? 'On' : 'Off'}</strong>
    </li>
  {/each}
</ul>

<style>
  ul {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  li {
    padding: 0.3rem 0.8rem;
    border-radius: 999px;
    border: 1px solid var(--border);
    color: var(--text-muted);
    font-size: 0.875rem;
  }

  li.on {
    border-color: var(--accent);
    color: var(--text);
  }
</style>
