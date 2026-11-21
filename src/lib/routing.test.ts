import { describe, expect, it } from 'vitest';
import { buildGameLink, parseHash } from './routing';

describe('routing', () => {
  it('defaults to the play page', () => {
    expect(parseHash('').page).toBe('play');
    expect(parseHash('#/nonsense').page).toBe('play');
    expect(parseHash('#/about').page).toBe('about');
  });

  it('round-trips a Deezer link through a game link', () => {
    const deezer = 'https://www.deezer.com/playlist/123?utm=a&b=c';
    const gameLink = buildGameLink(deezer, { origin: 'https://example.com', pathname: '/keys/' });
    expect(gameLink.startsWith('https://example.com/keys/#/play?link=')).toBe(true);
    const { page, params } = parseHash(new URL(gameLink).hash);
    expect(page).toBe('play');
    expect(params.get('link')).toBe(deezer);
  });
});
