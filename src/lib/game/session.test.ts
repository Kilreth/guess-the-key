import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, createSession, getScore, guessOutcome, recordResult, type SongResult } from './session';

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

  it('counts skipped songs as complete but not correct', () => {
    let session = createSession('link', collection, DEFAULT_SETTINGS);
    session = recordResult(session, result('correct'));
    session = recordResult(session, result('skipped'));
    session = recordResult(session, result('wrong'));
    expect(getScore(session)).toEqual({ total: 4, complete: 3, correct: 1, skipped: 1 });
  });

  it('treats a missing guess as wrong', () => {
    expect(guessOutcome(null, { tonic: 0, mode: 'major' }, true)).toBe('wrong');
  });
});
