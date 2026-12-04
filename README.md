# Guess the Key

An ear training game: listen to 30-second Deezer previews and guess each song's musical key.
The app detects the answer in the browser with [essentia.js](https://mtg.github.io/essentia.js/).
It is a static site with no server.

See [CLAUDE.md](./CLAUDE.md) for the full game specification and design decisions.

## Getting started

Requires [Node.js](https://nodejs.org/) 20 or later.

```sh
npm install
npm run dev       # start a local dev server at http://localhost:5173
npm test          # run unit tests
npm run check     # type-check
npm run build     # build the static site into dist/
npm run preview   # serve the built site locally
```

## Deploying

The site is hosted at kilreth.com/guess-the-key on Cloudflare Workers as static assets,
built from GitHub by Workers Builds. There is no Worker script. `wrangler.jsonc` sets:

- `name`: must match the Worker name in the Cloudflare dashboard.
- `routes`: takes `/guess-the-key` and everything under it over from the kilreth.com
  Pages site, which keeps the rest of the domain. Routes are managed only in this file,
  not in the dashboard, since each deploy applies the file's settings.
- `assets`: serves `dist/` under the `/guess-the-key` path (`base_path` needs
  Wrangler 4.148.0 or later; `npx wrangler` uses the latest).

| Workers Builds setting | Command |
|---|---|
| Build command | `npm run build` |
| Deploy command (production branch) | `npx wrangler deploy` |
| Preview command (other branches) | `npx wrangler preview` |

Pushes to the production branch update the live site. Pushes to other branches create a
Preview with its own URL, and the URL is posted on the branch's pull request.

The build also works on any other static host (e.g. GitHub Pages or Netlify): upload the
contents of `dist/`. Asset paths are relative and routing uses the URL hash, so no server
configuration is needed.

## Editing content

- **Jonathan's picks:** edit `src/data/picks.json`. Each entry has a `name`, an optional
  `description`, and a full deezer.com album, playlist or track `link`. Cover art is fetched
  from Deezer automatically.
- **About page:** edit `src/pages/AboutPage.svelte`.
- **Colors and fonts:** the design tokens are at the top of `src/app.css`, with one set of
  colors for dark mode and one for light mode. Components use only these variables, so a
  new color needs adding to both sets. The `--space-y-*` variables set vertical spacing that
  shrinks on shorter screens. Shared classes there cover repeated styles: `.serif-label` and
  `.eyebrow` (serif italic labels), `.field-label`, and `.pill-link` (links that leave the app).
- **Scaling on large screens:** the root `font-size` in `src/app.css` grows with the screen
  (up to 200%), and everything sized in rem grows with it, so size new components in rem.
  `--game-fit-height` is the screen height the game screen fills (update it if the game
  screen gets much taller or shorter), and `--game-top-share` is how much of any spare room
  goes above it (0.5 = centered).
- **Panel transparency:** `--panel-opacity` (100% = solid) and `--panel-blur` in `src/app.css`
  apply to every panel: anything with the `card` or `panel` class. To change one panel only,
  set `--panel-opacity` in that component's styles, e.g. `.guess { --panel-opacity: 100%; }`.
  A panel with its own background (e.g. a gradient on top) should end it with `var(--panel-bg)`.
- **Background photo:** replace `src/assets/background.jpg`. `--bg-wash` in `src/app.css` sets the
  tint over it, separately for dark and light mode. Strip camera metadata (e.g. GPS
  location) from new photos before adding them, and keep the file to a few hundred KB.

## Project structure

```
src/
  App.svelte              Nav bar and page switching
  pages/                  One component per nav tab (Play, About)
  components/             UI components
    SetupScreen           Step 1: link, picks, toggles
    PicksRow              Jonathan's picks as one sideways-scrolling row, with arrow buttons
    PickTile              One of Jonathan's picks, with its cover art
    GameScreen            Steps 2-5: header, scoreboard, current song
    SongRound             One song: load, play, guess, reveal
    AudioPlayer           Preview playback, shown along the bottom of the song card (locked in hard mode)
    KeyPicker             The 24-key guess grid (highlights relative pairs)
    RevealPanel           Step 3: answer, confidence, Next
    FinalScreen           Step 6: score, link, toggles, copy link, new game
    ResultsList           Step 6: each song's result, with a button to replay its preview
    icons/                Shared SVG icons (play/pause, external link), sized with --icon-size
  lib/
    deezer/               Link parsing, JSONP client, Deezer API
    audio/                Preview download, decoding, key analysis worker
    music/keys.ts         Key model: names, parsing, relative keys, key estimates
    game/                 Session state, results, scoring, setting labels (no UI code)
    routing.ts            Hash routes and shareable game links
    ui/toasts.svelte.ts   Popup notifications
    ui/theme.svelte.ts    Light/dark theme (follows the system until the user picks one)
  data/picks.json         Jonathan's picks
  assets/                 Images and fonts bundled by Vite (background photo, fonts/)
wrangler.jsonc            Cloudflare Workers config: routes and asset path (see Deploying)
public/                   Copied as-is into the site: site icons (favicon.ico, PNGs,
                          site.webmanifest); the nav bar logo uses android-chrome-192x192.png
```

Pure logic lives in `src/lib` and has unit tests next to it (`*.test.ts`). Components only
handle display and user input.

## How it works

1. **Deezer.** The Deezer API sends no CORS headers, so `lib/deezer/jsonp.ts` calls it using JSONP.
   Album and playlist track IDs are loaded up front, 100 per request. Each track's details are
   fetched right before it plays, because preview URLs expire after about 15 minutes.
2. **Audio.** `lib/audio/preview.ts` downloads each preview once. The same bytes feed the
   `<audio>` player (via an object URL) and the key analysis. Once a song is revealed, its
   object URL moves onto the song's result so the final screen can replay it; the final
   screen (or an abandoned game) frees them all with `releasePreviews()`.
3. **Key detection.** The preview is decoded to mono at 44.1 kHz and sent to
   `lib/audio/keyWorker.ts`, which runs Essentia's `KeyExtractor` in a web worker so playback
   doesn't stutter. The key profile is the `KEY_PROFILE` constant in that file. Essentia's
   `strength` value is shown as the confidence.

## Licensing note

This app is licensed under the AGPL-3.0-or-later (see `LICENSE`), because it bundles essentia.js,
which is licensed under the AGPL-3.0. When the site is published, its source code must be
available to players, and the app should link to it.
