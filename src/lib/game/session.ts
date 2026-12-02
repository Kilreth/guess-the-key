/**
 * Game session state and scoring. Pure functions: every update returns a new
 * session, so the UI can treat sessions as immutable values.
 */

import type { Collection, Track } from '../deezer/api';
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

interface ResultBase {
  trackId: number;
  title: string;
  artists: string[];
}

/** A song Deezer had no preview for. */
export interface SkippedResult extends ResultBase {
  outcome: 'skipped';
}

/** A song that was played and guessed. */
export interface PlayedResult extends ResultBase {
  outcome: 'correct' | 'wrong';
  /** Null when hard mode ran out of time. */
  guess: Key | null;
  answer: KeyEstimate;
  /**
   * Object URL of the downloaded preview, kept so the final screen can replay
   * it. Free with releasePreviews() when done.
   */
  audioUrl: string;
}

export type SongResult = SkippedResult | PlayedResult;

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

export function skippedResult(track: Track): SkippedResult {
  return { trackId: track.id, title: track.title, artists: track.artists, outcome: 'skipped' };
}

/** Scores a guess against the detected key. A missing guess (hard mode timeout) is wrong. */
export function playedResult(
  track: Track,
  guess: Key | null,
  answer: KeyEstimate,
  audioUrl: string,
  allowRelativeKeys: boolean,
): PlayedResult {
  const correct = guess !== null && keysMatch(guess, answer.key, allowRelativeKeys);
  return {
    trackId: track.id,
    title: track.title,
    artists: track.artists,
    outcome: correct ? 'correct' : 'wrong',
    guess,
    answer,
    audioUrl,
  };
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
