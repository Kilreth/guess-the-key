# Guess the Key

An ear training game: players hear 30-second Deezer previews and guess each song's key,
and essentia.js detects the answer in the browser. Svelte 5 + Vite + TypeScript, built as
a static site with no app server.

**It is live** at kilreth.com/guess-the-key, and pushes to `main` deploy automatically
(see README.md, "Deploying"). The repo is public on GitHub.

README.md covers commands, project structure, how the app works and how to customise it.
This file covers the rules for working here, the game specification, and the decisions
behind the design.

## Rules

- **Never commit or push.** Jonathan does that himself.
- **Keep the docs current.** When behaviour, structure or a convention changes, update
  this file and README.md in the same change.
- **About page text is Jonathan's writing.** Don't change the prose in
  `src/pages/AboutPage.svelte` unless asked.
- **Ask before adding a server or proxy**, e.g. if Deezer drops JSONP. The app must stay a
  static site.
- **Keep the source link.** The app is AGPL-3.0-or-later because it bundles essentia.js
  (AGPL-3.0), so the About page must keep linking to github.com/Kilreth/guess-the-key.
- Follow DRY, KISS and separation of concerns, so Jonathan can maintain the project easily.

## Checks

Run before calling a change done:

```sh
npm test          # Vitest unit tests (src/**/*.test.ts)
npm run check     # svelte-check + tsc
npm run build     # confirms the production build still works
```

## Code conventions

- **Logic vs UI.** Pure logic lives in `src/lib` with unit tests beside it. Components only
  display and handle input. Game session functions return new sessions (treat as immutable).
- **Styling.** Components use only the design-token variables in `src/app.css`. A new color
  must be added to both the dark and light sets. Styles used in more than one component
  are shared classes in app.css (`.serif-label`, `.eyebrow`, `.field-label`, `.pill-link`,
  `.btn`, `.card`), and repeated icons are components in `src/components/icons`.
- **Units.** Size components in rem, never px (borders, shadows and media queries
  excepted), because the whole UI scales by growing the root font size.
- **External links** open in a new tab with `target="_blank"` only: modern browsers add
  `noopener` themselves, and the referrer is kept on purpose. Links that leave the app are
  styled as `.pill-link` with an external-link icon.
- **Paths.** Vite uses `base: './'` and routing uses the URL hash, so the build works under
  any subpath (it is served at `/guess-the-key/`). Don't introduce root-absolute asset URLs.

## Game specification

This is Jonathan's original spec; the app implements all of it.

1. The user chooses what song(s) to play.
   - a. A text box takes a Deezer song, album or playlist link.
   - b. Alternatively, the user picks from "Jonathan's picks", curated albums or playlists
     loaded from `src/data/picks.json`.
   - c. A "Scramble" toggle (default on) randomizes the order of songs.
   - d. An "Allow relative keys" toggle (default on) counts relative keys (e.g. C major and
     A minor) as correct.
   - e. A "Hard mode" toggle (default off) prevents rewinding, pausing or replaying, and
     the guess fails if none is submitted before playback ends.
2. A song plays using Deezer's free 30-second preview. The user can guess at any time.
   - a. Guesses are the 12 major and 12 minor keys.
   - b. When the song starts, essentia.js determines the answer.
   - c. The song title, artists and album art are displayed professionally.
   - d. If Deezer has no preview, the song is skipped and a popup says what was skipped.
   - e. If the preview fails to load, an error appears with a button to try again.
3. Once the user guesses, the app shows the detected key and whether the guess was right.
   - a. Essentia's key confidence score is also shown.
   - b. A Next button proceeds to the next song.
4. The score updates on screen, e.g. "song 2/10, 1/1 correct".
   - a. If songs were unavailable, an extra count shows, e.g. "song 10/10, 9/9 correct, 1 skipped".
5. Repeat from step 2 until every song is done.
   - a. Song content is lazy-loaded as each song comes up. No limit on collection size.
6. A final screen shows the score.
   - a. The original Deezer link and the toggle states are shown, for screenshots.
   - b. "Copy game link" copies a link to the app that lets others play the same Deezer
     link. Opening such a link loads step 1 with the link box filled in.
   - c. "New game" returns to step 1.
   - d. Each song's result (detected key and guessed key) is listed.
   - e. Each listed song has a play button to hear its preview again.

The nav bar has a Play tab (the game) and an About tab (Jonathan's write-up).

## Design decisions

### Scoring and keys
- The "Song" counter shows the song on screen, from 1/10 to 10/10. Skipped songs count.
- "Correct" is out of the songs played so far (completed minus skipped). Skipped is a plain count.
- A song's result is either skipped (no preview) or played. Only played results carry a
  guess, the detected key and the kept preview.
- Keys use the spelling with fewer accidentals (Bb major, not A# major; C# minor, not
  Db minor). At the six-accidental tie, F# major and D# minor are used, so the relative
  pair is spelled consistently.
- The key picker always shows all 24 keys. With relative keys allowed, picking a key also
  highlights its relative, and the guess reads as a pair, picked key first ("D minor or F major").

### Deezer and audio
- Only full deezer.com track/album/playlist URLs work. Short links (e.g. link.deezer.com)
  show an error asking for the full URL, since a static site can't follow their redirects.
- The Deezer API is called via JSONP because it blocks cross-origin fetches. Preview MP3s
  are fetched directly.
- Preview URLs expire after about 15 minutes, so each track's details are fetched just
  before it plays.
- Downloaded previews stay in memory (on each song's result) so the final screen can
  replay them without re-downloading. They're freed when the final screen closes or a game
  is abandoned. Only one replay plays at a time.
- Shared game links carry only the Deezer link, not the toggle states.

### Navigation
- Hash routing (`#/play`, `#/about`) so the app works on any static host.
- Switching tabs keeps the Play tab alive: a game keeps playing and the link box keeps its text.
- The site title in the nav bar returns to step 1 from anywhere, immediately abandoning any
  game in progress (score discarded) but keeping the link and toggles. On portrait phones
  (640px wide and under) only the logo shows, and it does the same.
- The last nav item, "My website", links to Jonathan's site, kilreth.com, as an outlined
  accent pill with an external-link arrow, behind a thin divider. At 560px wide and under
  it shrinks to the arrow alone.
- Beside the link box's label, a "Browse Deezer" pill opens deezer.com/en/channels/explore
  so players can find music and copy its link back.
- Jonathan's picks are one sideways-scrolling row (arrow buttons for mouse users), so the
  setup screen stays short. Returning from a game scrolls the row to the selected pick.

### Layout and scaling
- On shorter screens the game screen's spacing, album art and key buttons shrink (the
  `--space-y-*` variables), so a song fits without scrolling down to about 650px tall.
  Screens about 950px tall and up are unaffected. Phones scroll and keep full-size key buttons.
- On larger screens the whole UI scales up to 200% (for TVs) by growing the root font
  size, following whichever of height or width runs out first, and never below the
  browser's own font size.
- On screens taller than the game needs at full scale (`--game-fit-height`), the game
  screen sits slightly above the middle: 40% of the spare room above, 60% below
  (`--game-top-share`). The offset depends only on the screen, so the game doesn't jump
  between songs. Phone-width layouts aren't moved.

### Look and feel
- The background is a photo (`src/assets/background.jpg`) under a wash of the theme's
  background color, so it suits both themes.
- Panels (`.card`, and `.panel` for score boxes) are slightly see-through with the photo
  blurred behind. One shared setting controls them all; individual panels can override it.
- The UI uses the system font. Nav text and small labels ("Now playing from", "Detected
  key", scoreboard headings) use normal casing in serif italic: Source Serif 4, bundled in
  `src/assets/fonts` (Latin subset only).
- The light/dark toggle follows the system by default. Picking a theme saves it; picking the
  system's own theme clears the saved choice. `index.html` applies the theme before first
  paint, and its storage key must match `THEME_STORAGE_KEY` in `src/lib/ui/theme.svelte.ts`.
- Site icons in `public/` come from favicon.io and are round, except `apple-touch-icon.png`,
  which stays square because iOS rounds it and fills transparent corners with black. The
  nav bar logo uses `android-chrome-192x192.png`.
