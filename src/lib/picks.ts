/** "Jonathan's picks": curated albums and playlists, edited in src/data/picks.json. */

import picksJson from '../data/picks.json';

export interface CuratedPick {
  name: string;
  description?: string;
  /** A full deezer.com album, playlist or track link. */
  link: string;
}

export const PICKS: CuratedPick[] = picksJson;
