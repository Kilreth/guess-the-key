/** Parsing of user-supplied Deezer links. Pure functions, no network access. */

export type DeezerSourceType = 'track' | 'album' | 'playlist';

export interface DeezerSource {
  type: DeezerSourceType;
  id: string;
}

export type ParseLinkResult =
  | { ok: true; source: DeezerSource }
  | { ok: false; error: string };

/** Short-link hosts redirect server-side, which a static site can't follow. */
const SHORT_LINK_HOSTS = ['link.deezer.com', 'deezer.page.link', 'dzr.page.link'];

/** Matches e.g. /track/123, /en/album/123, /fr-fr/playlist/123/ */
const PATH_PATTERN = /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(track|album|playlist)\/(\d+)\/?$/i;

export const LINK_ERRORS = {
  empty: 'Paste a Deezer song, album or playlist link to get started.',
  notDeezer: "That doesn't look like a Deezer link.",
  shortLink:
    "Short share links can't be opened here. Open the link in your browser, then paste the full deezer.com address.",
  unsupported: "That Deezer link isn't a song, album or playlist.",
} as const;

export function parseDeezerLink(input: string): ParseLinkResult {
  const text = input.trim();
  if (!text) return { ok: false, error: LINK_ERRORS.empty };

  let url: URL;
  try {
    url = new URL(text.includes('://') ? text : `https://${text}`);
  } catch {
    return { ok: false, error: LINK_ERRORS.notDeezer };
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (SHORT_LINK_HOSTS.includes(host)) return { ok: false, error: LINK_ERRORS.shortLink };
  if (host !== 'deezer.com') return { ok: false, error: LINK_ERRORS.notDeezer };

  const match = url.pathname.match(PATH_PATTERN);
  if (!match) return { ok: false, error: LINK_ERRORS.unsupported };

  return {
    ok: true,
    source: { type: match[1].toLowerCase() as DeezerSourceType, id: match[2] },
  };
}
