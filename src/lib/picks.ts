/** "Jonathan's picks": curated albums and playlists, edited in src/data/picks.json. */

import picksJson from '../data/picks.json';
import { fetchArtworkUrl } from './deezer/api';
import { parseDeezerLink } from './deezer/links';

export interface CuratedPick {
  name: string;
  description?: string;
  /** A full deezer.com album, playlist or track link. */
  link: string;
}

export const PICKS: CuratedPick[] = picksJson;

/** Cached per link, so returning to the setup screen doesn't refetch. */
const artworkCache = new Map<string, Promise<string | null>>();

/** The pick's cover art URL, or null if it can't be found. Never rejects. */
export function loadPickArtwork(pick: CuratedPick): Promise<string | null> {
  let artwork = artworkCache.get(pick.link);
  if (!artwork) {
    const parsed = parseDeezerLink(pick.link);
    artwork = parsed.ok
      ? fetchArtworkUrl(parsed.source).then((url) => url || null, () => null)
      : Promise.resolve(null);
    artworkCache.set(pick.link, artwork);
  }
  return artwork;
}
