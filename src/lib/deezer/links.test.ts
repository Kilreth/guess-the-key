import { describe, expect, it } from 'vitest';
import { LINK_ERRORS, parseDeezerLink } from './links';

describe('parseDeezerLink', () => {
  it.each([
    ['https://www.deezer.com/album/302127', 'album', '302127'],
    ['https://www.deezer.com/en/track/3135556', 'track', '3135556'],
    ['deezer.com/fr-fr/playlist/1964085082/', 'playlist', '1964085082'],
    ['  https://deezer.com/album/1?utm_source=x  ', 'album', '1'],
  ])('parses %s', (input, type, id) => {
    expect(parseDeezerLink(input)).toEqual({ ok: true, source: { type, id } });
  });

  it.each([
    ['', LINK_ERRORS.empty],
    ['https://open.spotify.com/album/1', LINK_ERRORS.notDeezer],
    ['https://link.deezer.com/s/abc123', LINK_ERRORS.shortLink],
    ['https://www.deezer.com/artist/27', LINK_ERRORS.unsupported],
    ['not a url at all', LINK_ERRORS.notDeezer],
  ])('rejects %j', (input, error) => {
    expect(parseDeezerLink(input)).toEqual({ ok: false, error });
  });
});
