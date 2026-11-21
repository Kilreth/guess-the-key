<script lang="ts">
  import FinalScreen from '../components/FinalScreen.svelte';
  import GameScreen from '../components/GameScreen.svelte';
  import SetupScreen from '../components/SetupScreen.svelte';
  import { DEFAULT_SETTINGS, type Session } from '../lib/game/session';

  let { initialLink }: { initialLink: string } = $props();

  type Screen = { name: 'setup' } | { name: 'game'; session: Session } | { name: 'final'; session: Session };

  let screen: Screen = $state({ name: 'setup' });
  // Kept across games so "Play again" starts from the previous choices.
  // svelte-ignore state_referenced_locally
  let link = $state(initialLink);
  let settings = $state({ ...DEFAULT_SETTINGS });

  /** Back to the setup screen, abandoning any game in progress. Link and toggles are kept. */
  export function showSetup() {
    screen = { name: 'setup' };
  }
</script>

{#if screen.name === 'setup'}
  <SetupScreen bind:link bind:settings onStart={(session) => (screen = { name: 'game', session })} />
{:else if screen.name === 'game'}
  <GameScreen session={screen.session} onFinish={(session) => (screen = { name: 'final', session })} />
{:else}
  <FinalScreen session={screen.session} onPlayAgain={showSetup} />
{/if}
