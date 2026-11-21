/**
 * Hash-based routing (e.g. #/play?link=...), so the app works on any static
 * host without server rewrites. Pure helpers; see route.svelte.ts for the
 * reactive current route.
 */

export type Page = 'play' | 'about';

export const PAGES: { page: Page; label: string }[] = [
  { page: 'play', label: 'Play' },
  { page: 'about', label: 'About' },
];

/** URL parameter that carries a Deezer link in shared game links. */
export const LINK_PARAM = 'link';

export interface Route {
  page: Page;
  params: URLSearchParams;
}

export function parseHash(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#/, '').split('?', 2);
  const name = path.replace(/^\//, '');
  const page = PAGES.some((p) => p.page === name) ? (name as Page) : 'play';
  return { page, params: new URLSearchParams(query) };
}

export function pageHref(page: Page): string {
  return `#/${page}`;
}

/** A link to this app that opens the Play page with the Deezer link filled in. */
export function buildGameLink(deezerLink: string, location: Pick<Location, 'origin' | 'pathname'>): string {
  const params = new URLSearchParams({ [LINK_PARAM]: deezerLink });
  return `${location.origin}${location.pathname}#/play?${params}`;
}
