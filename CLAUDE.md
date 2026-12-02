This is a static web app for a musical ear training game.
There is no remote app server.

Known dependencies are:
  * Deezer for fetching music
  * essentia.js. for determining key signatures

The game loop is:

1. The user chooses what song(s) to play.
  1a. A text box lets the user submit a Deezer song/album/playlist link.
  1b. Alternatively, the user may select from "Jonathan's picks", which is a list of pre-curated albums or playlists. These should be loaded from a JSON file.
  1c. A "Scramble" toggle is set to yes by default. If enabled, the order of songs in an album or playlist will be randomized.
  1d. An "Allow relative keys" toggle is set to yes by default. If enabled, relative keys (e.g. C major <=> A minor) both count as correct.
  1e. A "Hard mode" toggle is set to no by default. If enabled, songs cannot be rewinded, paused, or listened to again per guess, and the user fails the guess if no guess was submitted before playback ends.
2. A song will be played using Deezer's free 30-second preview. The user can input their musical key guess at any time.
  2a. Possible guesses are the twelve major and twelve minor keys. The best way to present these is up to you.
  2b. When the song starts, the app should also determine the answer (the musical key) using the essentia.js library.
  2c. The song title, contributing artists, and album art should be professionally displayed.
  2d. If Deezer does not have a preview for a song, the song should be skipped, and a popup should say what was skipped.
  2e. If the app fails to fetch the song preview, an error should appear saying so. A button should also appear to try again.
3. Once the user submits their guess, the app displays the answer it calculated, and whether or not the user was right.
  3a. The key confidence score from essentia.js should also be displayed.
  3b. A Next button proceeds to the next song.
4. The app updates the user's score on display, e.g. song 2/10, 1/1 correct.
  4a. If any songs were unavailable, display an extra score, e.g. song 10/10, 9/9 correct, 1 skipped.
5. Repeat from step 2 until all songs have been guessed.
  5a. Song content should be lazy-loaded as each song is encountered. No limit to album or playlist size is needed for now.
6. A final screen neatly displays the user's score.
  6a. For completeness in screenshots, the original Deezer link should be displayed, as well as the state of any toggles.
  6b. A "Copy game link" button should copy a clipboard link to this web app which lets other users play using the same Deezer link.
  6c. A "New game" button takes the user back to step 1.
  6d. A record of each song's result (original key + guessed key) is listed.
  6e. Each listed song has a play button to listen to its preview again.

The navigation bar should have multiple pages:
* A Play tab containing the game.
* An About tab containing a text writeup by me, which I will fill in later.

Per 6b, links to the web app with a Deezer link as a URL parameter should load step 1 with the link textbox populated.

Please follow good coding practices (e.g. DRY, KISS, separation of concerns) so I can easily maintain this project.
Please keep this file and any other documentation up to date.
Do not commit or push code yourself.

Notes from Claude:
* The in-game "Song" counter shows the song on screen, from 1/10 for the first song to 10/10 for the last. Skipped songs count toward it.
* The "correct" score is out of the songs played so far, i.e. completed minus skipped. The skipped count is a plain number.
* Shared game links carry only the Deezer link parameter, not the toggle states.
* Only full deezer.com track/album/playlist URLs are supported. Short links (e.g. link.deezer.com) show an error asking for the full URL, because they can't be resolved from the browser.
* Keys use their conventional spelling: whichever of the sharp or flat name has fewer accidentals in its key signature (e.g. Bb major, not A# major; C# minor, not Db minor). For the tie at six accidentals, F# major and D# minor are used, so the relative pair is spelled consistently.
* The key picker always shows all 24 keys. With "Allow relative keys" on, picking a key also highlights its relative, and the guess is shown as a pair, the picked key first (e.g. "D minor or F major").
* Pages use hash-based routing (e.g. #/play, #/about) so the app works on any static host.
* The Deezer API is called via JSONP, because it doesn't allow cross-origin fetch requests. Preview MP3s can be fetched directly. If Deezer ever drops JSONP, ask Jonathan before adding a proxy.
* Deezer preview URLs expire after roughly 15 minutes, so each track's details are fetched right before it plays.
* Downloaded previews are kept in memory for the whole game (on each song's result) so the final screen can replay them without re-downloading. They're freed when the final screen closes, or when a game is abandoned. Only one replay plays at a time.
* Switching to another tab (e.g. About) keeps the Play tab running in the background: a game in progress keeps playing, and the link box keeps its contents.
* Clicking the site title in the nav bar returns to step 1 from anywhere, immediately abandoning any game in progress (its score is discarded). The link and toggles are kept.
* On portrait phones (640px wide and under), the nav bar shows the logo without the "Guess the Key" title, to save room. The logo still returns to step 1.
* Jonathan's picks are one row that scrolls sideways (arrow buttons for mouse users), so the setup screen stays short however many picks there are. Returning from a game scrolls the row to the selected pick.
* On shorter screens, the game screen's vertical spacing, album art and key buttons shrink (see the `--space-y-*` variables in app.css), so a song fits without scrolling on screens down to about 650px tall. Screens about 950px tall and up are unaffected. Phones scroll, and keep full-size key buttons.
* On larger screens the whole UI (text, components, spacing, content width) scales up, by up to 200% (for TVs), by growing the root font size; see the `font-size` comment in app.css. The scale follows whichever of the screen's height or width runs out first, so the game still fits, and never drops below the browser's own font size, so phones and laptops are unaffected. Component sizes should therefore be in rem, not px (borders, shadows and media queries excepted).
* On screens taller than the game needs even at full scale (above `--game-fit-height`), the game screen moves down, slightly above the middle: about 40% of the spare room above it and 60% below (`--game-top-share`). The offset depends only on the screen, so the game doesn't jump between songs or phases. Phone-width layouts (640px wide and under) aren't moved.
* The site background is a photo (src/assets/background.jpg) under a wash of the theme's background color, so it suits both light and dark mode.
* Panels (`.card`, and `.panel` for the score boxes) are slightly see-through over the background, with the photo blurred behind them. One shared setting controls all of them for now; individual panels can override it.
* The nav bar text and small labels (e.g. "Now playing from", "Detected key", the scoreboard headings) use normal casing in a serif italic (Source Serif 4, `--font-serif` in app.css), not all caps.
* The UI uses the system's own font (Segoe UI on Windows, San Francisco on Apple devices). The label font, Source Serif 4 Italic, is bundled in src/assets/fonts so every device shows it. Only its Latin characters are included; anything else falls back to a system font.
* The site icons in public/ come from favicon.io and are round, except apple-touch-icon.png, which stays a full square: iOS rounds home-screen icons itself and fills see-through corners with black. The nav bar logo uses android-chrome-192x192.png.
* A light/dark toggle in the nav bar defaults to the system setting. Picking a theme saves it in the browser; picking the system's own theme clears the saved choice.
* The last item in the nav bar links to Jonathan's website, kilreth.com, in a new tab. Because it leaves the app, it's styled apart from the tabs: an accent-colored outlined pill with an external-link arrow, behind a thin divider. On screens 560px wide and under it shrinks to the arrow alone.
* Beside the link box's label, a "Browse Deezer" link opens Deezer's explore page (deezer.com/en/channels/explore) in a new tab, so players can find music and copy its link back. Because it leaves the app, it's styled like the nav bar's kilreth.com link: an accent-colored outlined pill with an external-link arrow, filled in on hover.
* Styles used in more than one component are shared classes in app.css (`.serif-label`, `.eyebrow`, `.field-label`, `.pill-link`, `.btn`, `.card`), and repeated icons are components in src/components/icons, so each look is defined once.
* A song's result is either skipped (no preview) or played; only played results carry a guess, the detected key and the kept preview.
* All links that leave the app (the nav bar's, the setup screen's, the About page's, and the links to Deezer on the song card and final screen) open in a new tab, with `target="_blank"` only: modern browsers add `noopener` themselves, and the referrer is kept on purpose.

See README.md for commands, project structure and how the app works.
