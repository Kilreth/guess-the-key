<script lang="ts">
  import { dismissToast, toasts } from '../lib/ui/toasts.svelte';
</script>

<div class="toaster" role="status" aria-live="polite">
  {#each toasts as toast (toast.id)}
    <div class="toast">
      <span>{toast.message}</span>
      <button aria-label="Dismiss" onclick={() => dismissToast(toast.id)}>×</button>
    </div>
  {/each}
</div>

<style>
  .toaster {
    position: fixed;
    bottom: 1.25rem;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    width: min(92vw, 28.75rem);
    z-index: 20;
  }

  .toast {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    background: var(--surface-raised);
    border: 1px solid var(--border);
    border-left: 4px solid var(--warning);
    border-radius: var(--radius-small);
    padding: 0.75rem 1rem;
    box-shadow: var(--shadow);
  }

  span {
    flex: 1;
  }

  button {
    background: none;
    border: none;
    font-size: 1.25rem;
    line-height: 1;
    color: var(--text-muted);
  }
</style>
