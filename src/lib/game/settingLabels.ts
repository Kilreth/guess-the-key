/** Display text for each game setting, shared by the setup and final screens. */

import type { Settings } from './session';

export const SETTING_LABELS: { key: keyof Settings; label: string; description: string }[] = [
  { key: 'scramble', label: 'Scramble', description: 'Play the songs in a random order.' },
  {
    key: 'allowRelativeKeys',
    label: 'Allow relative keys',
    description: 'Relative keys both count as correct, e.g. C major and A minor.',
  },
  {
    key: 'hardMode',
    label: 'Hard mode',
    description: 'No pausing, rewinding or replaying. Guess before the preview ends.',
  },
];
