/** Musical key model: the 24 major and minor keys, naming, and comparison. */

export type Mode = 'major' | 'minor';

export interface Key {
  /** Pitch class of the tonic: 0 = C, 1 = C#/Db, ... 11 = B. */
  tonic: number;
  mode: Mode;
}

/**
 * Each key's conventional spelling: the one whose key signature has fewer
 * sharps or flats (e.g. B♭ major, not A♯ major; C♯ minor, not D♭ minor).
 * F♯/G♭ major and D♯/E♭ minor tie at six; sharps are used for both, so the
 * relative pair F♯ major / D♯ minor is spelled consistently.
 */
const TONIC_NAMES: Record<Mode, string[]> = {
  major: ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
  minor: ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'],
};
const BLACK_KEY_PITCHES = new Set([1, 3, 6, 8, 10]);
const LETTER_PITCH: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export const MODES: Mode[] = ['major', 'minor'];
export const PITCH_CLASSES = Array.from({ length: 12 }, (_, i) => i);
export const ALL_KEYS: Key[] = MODES.flatMap((mode) => PITCH_CLASSES.map((tonic) => ({ tonic, mode })));

/** True for pitches on a piano's black keys (C♯/D♭, D♯/E♭, F♯/G♭, G♯/A♭, A♯/B♭). */
export function isBlackKey(tonic: number): boolean {
  return BLACK_KEY_PITCHES.has(tonic);
}

/** The tonic's conventional spelling in this key, e.g. "B♭" for B♭ minor. */
export function tonicName(key: Key): string {
  return TONIC_NAMES[key.mode][key.tonic];
}

/** e.g. "B♭ major" */
export function keyName(key: Key): string {
  return `${tonicName(key)} ${key.mode}`;
}

/** Compact name, e.g. "B♭" for B♭ major and "C♯m" for C♯ minor. */
export function shortKeyName(key: Key): string {
  return tonicName(key) + (key.mode === 'minor' ? 'm' : '');
}

/** Parses a note name such as "C", "F#", "Bb" or "E♭". */
export function parsePitchClass(note: string): number {
  const match = note.trim().match(/^([A-Ga-g])([#♯b♭]*)$/);
  if (!match) throw new Error(`Unrecognized note name: ${note}`);
  const accidentals = [...match[2]].reduce((sum, ch) => sum + (ch === '#' || ch === '♯' ? 1 : -1), 0);
  return (LETTER_PITCH[match[1].toUpperCase()] + accidentals + 12) % 12;
}

export function parseKey(note: string, scale: string): Key {
  const mode = scale.trim().toLowerCase();
  if (mode !== 'major' && mode !== 'minor') throw new Error(`Unrecognized scale: ${scale}`);
  return { tonic: parsePitchClass(note), mode };
}

export function sameKey(a: Key, b: Key): boolean {
  return a.tonic === b.tonic && a.mode === b.mode;
}

/** The relative major/minor, e.g. C major <=> A minor. */
export function relativeKey(key: Key): Key {
  return key.mode === 'major'
    ? { tonic: (key.tonic + 9) % 12, mode: 'minor' }
    : { tonic: (key.tonic + 3) % 12, mode: 'major' };
}

/** The major key of a relative pair: the key itself if major, otherwise its relative major. */
export function relativeMajor(key: Key): Key {
  return key.mode === 'major' ? key : relativeKey(key);
}

/** Names a relative pair, major first, e.g. "C major or A minor". */
export function relativePairName(key: Key): string {
  const major = relativeMajor(key);
  return `${keyName(major)} or ${keyName(relativeKey(major))}`;
}

export function isCorrectGuess(guess: Key, answer: Key, allowRelativeKeys: boolean): boolean {
  return sameKey(guess, answer) || (allowRelativeKeys && sameKey(guess, relativeKey(answer)));
}
