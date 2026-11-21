import { describe, expect, it } from 'vitest';
import {
  ALL_KEYS,
  isCorrectGuess,
  keyName,
  parseKey,
  relativeKey,
  relativeMajor,
  relativePairName,
  shortKeyName,
} from './keys';

describe('keys', () => {
  it('has 24 keys', () => {
    expect(ALL_KEYS).toHaveLength(24);
  });

  it('parses Essentia-style names, including flats', () => {
    expect(parseKey('C#', 'minor')).toEqual({ tonic: 1, mode: 'minor' });
    expect(parseKey('Bb', 'major')).toEqual({ tonic: 10, mode: 'major' });
    expect(parseKey('E♭', 'Major')).toEqual({ tonic: 3, mode: 'major' });
    expect(() => parseKey('H', 'major')).toThrow();
  });

  it('names keys with their conventional spelling', () => {
    expect(keyName({ tonic: 0, mode: 'major' })).toBe('C major');
    expect(keyName({ tonic: 10, mode: 'major' })).toBe('B♭ major');
    expect(keyName({ tonic: 1, mode: 'major' })).toBe('D♭ major');
    expect(keyName({ tonic: 1, mode: 'minor' })).toBe('C♯ minor');
    expect(keyName({ tonic: 10, mode: 'minor' })).toBe('B♭ minor');
    expect(shortKeyName({ tonic: 8, mode: 'minor' })).toBe('G♯m');
  });

  it('spells every relative pair consistently', () => {
    // e.g. F♯ major pairs with D♯ minor, never E♭ minor.
    const accidental = (key: Parameters<typeof keyName>[0]) => keyName(key).match(/[♯♭]/)?.[0];
    for (const major of ALL_KEYS.filter((k) => k.mode === 'major')) {
      const minor = relativeKey(major);
      const [a, b] = [accidental(major), accidental(minor)];
      if (a && b) expect(a).toBe(b);
    }
    expect(relativePairName({ tonic: 6, mode: 'major' })).toBe('F♯ major or D♯ minor');
  });

  it('finds relative keys in both directions', () => {
    expect(relativeKey({ tonic: 0, mode: 'major' })).toEqual({ tonic: 9, mode: 'minor' });
    expect(relativeKey({ tonic: 9, mode: 'minor' })).toEqual({ tonic: 0, mode: 'major' });
  });

  it('names relative pairs major first, from either key', () => {
    expect(relativePairName({ tonic: 0, mode: 'major' })).toBe('C major or A minor');
    expect(relativePairName({ tonic: 9, mode: 'minor' })).toBe('C major or A minor');
    expect(relativeMajor({ tonic: 10, mode: 'minor' })).toEqual({ tonic: 1, mode: 'major' });
  });

  it('only accepts relative keys when allowed', () => {
    const cMajor = { tonic: 0, mode: 'major' } as const;
    const aMinor = { tonic: 9, mode: 'minor' } as const;
    expect(isCorrectGuess(cMajor, cMajor, false)).toBe(true);
    expect(isCorrectGuess(aMinor, cMajor, false)).toBe(false);
    expect(isCorrectGuess(aMinor, cMajor, true)).toBe(true);
    expect(isCorrectGuess({ tonic: 0, mode: 'minor' }, cMajor, true)).toBe(false);
  });
});
