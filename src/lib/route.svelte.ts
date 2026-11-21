/** The current route, kept in sync with the address bar's hash. */

import { parseHash, type Route } from './routing';

export const route: Route = $state(parseHash(window.location.hash));

window.addEventListener('hashchange', () => {
  Object.assign(route, parseHash(window.location.hash));
});
