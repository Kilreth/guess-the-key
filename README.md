This was an exercise in developing an app using an AI coding agent.

I wrote about the experience myself [on this page](https://kilreth.com/guess-the-key/#/about).
Please feel free to read it.

The below text was written by Claude.

# Guess the Key

**Play it at [kilreth.com/guess-the-key](https://kilreth.com/guess-the-key).**

An ear training game for musicians. Listen to songs and guess what key they're in, then
see what the computer heard.

Paste a link to any song, album or playlist on [Deezer](https://www.deezer.com/), or pick
one of Jonathan's curated albums. Each song plays as a 30-second preview while you choose
from the 24 major and minor keys. Meanwhile the app works out the answer itself, by
analysing the audio in your browser with [essentia.js](https://mtg.github.io/essentia.js/).

## Features

- **Any music on Deezer:** songs, albums and playlists of any length. No account needed.
- **Three toggles:** *Scramble* shuffles the song order. *Allow relative keys* counts
  relative pairs (e.g. C major and A minor) as the same answer. *Hard mode* plays each
  preview once with no pausing or rewinding, and you must guess before it ends.
- **Instant feedback:** after each guess, see the detected key and how confident the
  analysis is.
- **Results to share:** the final screen lists every song with your guess and the
  detected key, lets you replay any preview, and copies a link so friends can play the
  same music.
- **Runs entirely in your browser:** no server and no sign-up. Works on phones,
  laptops and TVs, in light or dark mode.

> The detected key is an algorithm's estimate, not ground truth. It's usually right, but
> songs with key changes, modal harmony or sparse arrangements can fool it. The confidence
> score is a good hint for when to doubt it.

## Running it locally

Requires [Node.js](https://nodejs.org/) 20 or later.

```sh
npm install
npm run dev       # dev server at http://localhost:5173
npm test          # unit tests (Vitest)
npm run check     # type-check (svelte-check + tsc)
npm run build     # build the static site into dist/
npm run preview   # serve the built site locally
```

Built with [Svelte 5](https://svelte.dev/), [Vite](https://vite.dev/) and TypeScript.
There are no runtime dependencies besides essentia.js.

## How it works

1. **Deezer.** The Deezer API doesn't send CORS headers, so `lib/deezer/jsonp.ts` calls it
   with JSONP. Album and playlist track IDs load up front (100 per request). Each track's
   details are fetched just before it plays, because preview URLs expire after about
   15 minutes. Preview MP3s themselves can be fetched normally.
2. **Audio.** `lib/audio/preview.ts` downloads each preview once. The same bytes feed both
   the `<audio>` player (through an object URL) and the key analysis. Previews stay in
   memory until the game ends, so the final screen can replay them, and are then freed
   with `releasePreviews()`.
3. **Key detection.** The preview is decoded to mono at 44.1 kHz and sent to
   `lib/audio/keyWorker.ts`, which runs Essentia's `KeyExtractor` in a web worker so
   playback doesn't stutter. The key profile is the `KEY_PROFILE` constant in that file
   (`bgate` by default; `edma` and `temperley` are alternatives). Essentia's `strength`
   value is shown as the confidence.
4. **Routing.** Pages use the URL hash (`#/play`, `#/about`), and shared game links carry
   the Deezer link as a parameter (`#/play?link=...`), so the site needs no server
   configuration.

## Project structure

```
src/
  App.svelte              Nav bar and page switching
  app.css                 Design tokens (colors, fonts, spacing) and shared classes
  pages/                  One component per nav tab (Play, About)
  components/             UI components
    SetupScreen           Step 1: link box, Jonathan's picks, toggles
    PicksRow / PickTile   Jonathan's picks: a sideways-scrolling row of cover art
    GameScreen            Steps 2-5: header, scoreboard, current song
    SongRound             One song: load, play, guess, reveal
    TrackCard             Song title, artists and album art
    AudioPlayer           Preview playback (locked in hard mode)
    KeyPicker             The 24-key guess grid (highlights relative pairs)
    RevealPanel           Step 3: detected key, confidence, Next
    FinalScreen           Step 6: score, settings, copy link, new game
    ResultsList           Step 6: each song's result, with a replay button
    icons/                Shared SVG icons, sized with --icon-size
  lib/                    Pure logic, with unit tests beside it (*.test.ts)
    deezer/               Link parsing, JSONP client, Deezer API
    audio/                Preview download, decoding, key analysis worker
    music/keys.ts         Key model: names, spelling, relative keys, matching
    game/                 Session state, results and scoring
    routing.ts            Hash routes and shareable game links
    ui/                   Toasts and light/dark theme
  data/picks.json         Jonathan's picks
  assets/                 Background photo and bundled font
public/                   Site icons and web manifest, copied as-is
wrangler.jsonc            Cloudflare deployment config
```

Components only handle display and user input; anything testable lives in `src/lib`.

## Customising

- **Jonathan's picks:** edit `src/data/picks.json`. Each entry has a `name`, an optional
  `description`, and a full deezer.com album, playlist or track `link`. Cover art is
  fetched from Deezer automatically.
- **About page:** edit `src/pages/AboutPage.svelte`.
- **Colors and fonts:** the design tokens at the top of `src/app.css` have one set of
  colors for dark mode and one for light mode. Components use only these variables, so a
  new color must be added to both sets. Repeated styles are shared classes there:
  `.serif-label` and `.eyebrow` (serif italic labels), `.field-label`, `.pill-link` (links
  that leave the app), `.btn` and `.card`.
- **Sizing:** the root `font-size` grows with the screen (up to 200%, for TVs), so size
  new components in rem. The `--space-y-*` variables shrink vertical spacing on shorter
  screens. `--game-fit-height` is the screen height the game screen needs, and
  `--game-top-share` is how much spare room goes above it (0.5 = centered).
- **Panel transparency:** `--panel-opacity` and `--panel-blur` apply to every `.card` and
  `.panel`. Override `--panel-opacity` in a component's styles to change one panel only.
  A panel with its own background should end it with `var(--panel-bg)`.
- **Background photo:** replace `src/assets/background.jpg`, and adjust its tint with
  `--bg-wash`. Strip camera metadata (e.g. GPS location) first, and keep the file to a
  few hundred KB.

## Deploying

The live site is served by Cloudflare Workers as static assets (there is no Worker
script), built from this repository by Workers Builds:

| Workers Builds setting | Command |
|---|---|
| Build command | `npm run build` |
| Deploy command (production branch) | `npx wrangler deploy` |
| Preview command (other branches) | `npx wrangler preview` |

Pushing to `main` updates the live site. Pushing another branch creates a preview with its
own URL, posted on the branch's pull request.

`wrangler.jsonc` sets the Worker `name` (must match the Cloudflare dashboard), the
`routes` that take `/guess-the-key` over from the rest of kilreth.com, and the `assets`
directory and `base_path` (which needs Wrangler 4.148.0 or later). Routes are managed only
in this file, since every deploy applies it.

The build works on any other static host too (e.g. GitHub Pages or Netlify): upload the
contents of `dist/`. Asset paths are relative and routing uses the URL hash, so no server
configuration is needed.

## License

[AGPL-3.0-or-later](./LICENSE). The game bundles essentia.js, which is AGPL-3.0, so the
whole app is under the same license, and the About page links players to this source code.
Forks that are hosted publicly must also make their source available.

Song previews, titles and cover art come from Deezer and belong to their respective
owners. The label font, Source Serif 4, is under the SIL Open Font License
(`src/assets/fonts/SourceSerif4-LICENSE.txt`).
