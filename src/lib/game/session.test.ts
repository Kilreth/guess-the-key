import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, createSession, getScore, guessName, guessOutcome, recordResult, type SongResult } from './session';

const collection = { type: 'album' as const, title: 'Test', trackIds: [1, 2, 3, 4] };

const result = (outcome: SongResult['outcome']): SongResult => ({
  trackId: 1, title: 't', artists: ['a'], outcome, guess: null, answer: null,
});

describe('session', () => {
  it('keeps the original order when scramble is off', () => {
    const session = createSession('link', collection, { ...DEFAULT_SETTINGS, scramble: false });
    expect(session.trackIds).toEqual([1, 2, 3, 4]);
  });

  it('shuffles the same tracks when scramble is on', () => {
    const session = createSession('link', collection, DEFAULT_SETTINGS, () => 0);
    expect(session.trackIds).not.toEqual([1, 2, 3, 4]);
    expect([...session.trackIds].sort()).toEqual([1, 2, 3, 4]);
  });

  it('counts skipped songs as complete, but leaves them out of correct and its total', () => {
    let session = createSession('link', collection, DEFAULT_SETTINGS);
    session = recordResult(session, result('correct'));
    session = recordResult(session, result('skipped'));
    session = recordResult(session, result('wrong'));
    expect(getScore(session)).toEqual({ total: 4, complete: 3, guessed: 2, correct: 1, skipped: 1, percent: 50 });
  });

  it('scores 0% when nothing was guessed', () => {
    const session = recordResult(createSession('link', collection, DEFAULT_SETTINGS), result('skipped'));
    expect(getScore(session).percent).toBe(0);
  });

  it('names a guess as a relative pair only when relative keys are allowed', () => {
    const cMajor = { tonic: 0, mode: 'major' } as const;
    expect(guessName(cMajor, true)).toBe('C major or A minor');
    expect(guessName({ tonic: 2, mode: 'minor' }, true)).toBe('D minor or F major');
    expect(guessName(cMajor, false)).toBe('C major');
  });

  it('treats a missing guess as wrong', () => {
    expect(guessOutcome(null, { tonic: 0, mode: 'major' }, true)).toBe('wrong');
  });
});
