/**
 * Game session state and scoring. Pure functions: every update returns a new
 * session, so the UI can treat sessions as immutable values.
 */

import type { Collection } from '../deezer/api';
import { keyName, keysMatch, relativePairName, type Key, type KeyEstimate } from '../music/keys';
import { shuffle } from '../shuffle';

export interface Settings {
  scramble: boolean;
  allowRelativeKeys: boolean;
  hardMode: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  scramble: true,
  allowRelativeKeys: true,
  hardMode: false,
};

export type Outcome = 'correct' | 'wrong' | 'skipped';

export interface SongResult {
  trackId: number;
  title: string;
  artists: string[];
  outcome: Outcome;
  /** Null when skipped, or when hard mode ran out of time. */
  guess: Key | null;
  /** Null when skipped. */
  answer: KeyEstimate | null;
  /**
   * Object URL of the downloaded preview, kept so the final screen can replay
   * it. Absent when skipped. Free with releasePreviews() when done.
   */
  audioUrl?: string;
}

export interface Session {
  link: string;
  collectionTitle: string;
  settings: Settings;
  trackIds: number[];
  results: SongResult[];
}

export interface Score {
  total: number;
  /** Songs finished so far, including skipped ones. */
  complete: number;
  /** Songs finished so far that were actually played: complete minus skipped. "Correct" is out of this. */
  guessed: number;
  correct: number;
  skipped: number;
  /** Correct as a whole-number percentage of guessed (0 when nothing was guessed). */
  percent: number;
}

export function createSession(
  link: string,
  collection: Collection,
  settings: Settings,
  random: () => number = Math.random,
): Session {
  return {
    link,
    collectionTitle: collection.title,
    settings,
    trackIds: settings.scramble ? shuffle(collection.trackIds, random) : [...collection.trackIds],
    results: [],
  };
}

export function recordResult(session: Session, result: SongResult): Session {
  return { ...session, results: [...session.results, result] };
}

export function guessOutcome(guess: Key | null, answer: Key, allowRelativeKeys: boolean): Outcome {
  return guess && keysMatch(guess, answer, allowRelativeKeys) ? 'correct' : 'wrong';
}

/**
 * Display text for a guess. With relative keys allowed, a guess covers the
 * chosen key and its relative, so both are named, the chosen key first.
 */
export function guessName(guess: Key, allowRelativeKeys: boolean): string {
  return allowRelativeKeys ? relativePairName(guess) : keyName(guess);
}

/** Skipped songs count toward "complete", but not toward "correct" or its total. */
export function getScore(session: Session): Score {
  const count = (outcome: Outcome) => session.results.filter((r) => r.outcome === outcome).length;
  const complete = session.results.length;
  const skipped = count('skipped');
  const guessed = complete - skipped;
  const correct = count('correct');
  return {
    total: session.trackIds.length,
    complete,
    guessed,
    correct,
    skipped,
    percent: guessed ? Math.round((correct / guessed) * 100) : 0,
  };
}
