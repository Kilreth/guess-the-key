/** Typed access to the parts of the Deezer API this game uses. */

import { jsonp } from './jsonp';
import type { DeezerSource, DeezerSourceType } from './links';

const API_BASE = 'https://api.deezer.com';
const PAGE_SIZE = 100;

export interface Track {
  id: number;
  title: string;
  artists: string[];
  albumTitle: string;
  coverUrl: string;
  /** Null when Deezer has no preview for this track. */
  previewUrl: string | null;
  link: string;
}

export interface Collection {
  type: DeezerSourceType;
  title: string;
  trackIds: number[];
}

interface RawTrack {
  id: number;
  title: string;
  link: string;
  preview?: string;
  artist: { name: string };
  contributors?: { name: string }[];
  album: { title: string; cover_xl?: string; cover_big?: string; cover_medium?: string };
}

interface RawPage {
  data: { id: number }[];
  next?: string;
}

interface RawError {
  error?: { message?: string };
}

async function request<T>(path: string): Promise<T> {
  const data = await jsonp<T & RawError>(`${API_BASE}${path}`);
  if (data.error) {
    const message = data.error.message === 'no data' ? 'Deezer couldn\'t find that.' : data.error.message;
    throw new Error(message ?? 'Deezer returned an error.');
  }
  return data;
}

function toTrack(raw: RawTrack): Track {
  const names = raw.contributors?.length ? raw.contributors.map((c) => c.name) : [raw.artist.name];
  return {
    id: raw.id,
    title: raw.title,
    artists: [...new Set(names)],
    albumTitle: raw.album.title,
    coverUrl: raw.album.cover_xl ?? raw.album.cover_big ?? raw.album.cover_medium ?? '',
    previewUrl: raw.preview || null,
    link: raw.link,
  };
}

/**
 * Fetches a track's details. Preview URLs expire after roughly 15 minutes,
 * so call this right before the track is played.
 */
export async function fetchTrack(id: number | string): Promise<Track> {
  return toTrack(await request<RawTrack>(`/track/${id}`));
}

async function fetchAllTrackIds(path: string): Promise<number[]> {
  const ids: number[] = [];
  for (let index = 0; ; index += PAGE_SIZE) {
    const page = await request<RawPage>(`${path}?limit=${PAGE_SIZE}&index=${index}`);
    ids.push(...page.data.map((t) => t.id));
    if (!page.next || page.data.length === 0) return ids;
  }
}

/** URL of the cover art (albums, tracks) or picture (playlists) for a link. */
export async function fetchArtworkUrl(source: DeezerSource): Promise<string> {
  if (source.type === 'track') return (await fetchTrack(source.id)).coverUrl;
  const info = await request<{ cover_big?: string; picture_big?: string }>(`/${source.type}/${source.id}`);
  return (source.type === 'album' ? info.cover_big : info.picture_big) ?? '';
}

/** Resolves a link to its title and track IDs. Track details are loaded later, one at a time. */
export async function fetchCollection(source: DeezerSource): Promise<Collection> {
  if (source.type === 'track') {
    const track = await fetchTrack(source.id);
    return { type: 'track', title: track.title, trackIds: [track.id] };
  }

  const path = `/${source.type}/${source.id}`;
  const [info, trackIds] = await Promise.all([
    request<{ title: string }>(path),
    fetchAllTrackIds(`${path}/tracks`),
  ]);
  return { type: source.type, title: info.title, trackIds };
}
