This is a static web app for a musical ear training game.
There is no remote app server.

Known dependencies are:
  * Deezer for fetching music
  * essentia.js. for determining key signatures

The game loop is:

1. The user chooses what song(s) to play.
  1a. A text box lets the user submit a Deezer song/album/playlist link.
  1b. Alternatively, the user may select from "Jonathan's picks", which is a list of pre-curated albums or playlists.
  1c. A "Scramble" toggle is set to yes by default. If enabled, the order of songs in an album or playlist will be randomized.
  1d. A "Hard mode" toggle is set to no by default. If enabled, songs cannot be rewinded or listened to again per guess.
2. A song will be played using Deezer's free 30-second teaser. The user can input their musical key guess at any time.
  2a. Possible guesses are the twelve major and minor keys. The best way to present these is up to you.
  2b. While the song plays, the app should determine the answer (the musical key) using the essentia.js library.
  2c. The song title, contributing artists, and album art should be professionally displayed.
3. Once the user submits their guess, the app displays the answer it calculated, and whether or not the user was right.
  3a. The key confidence score from essentia.js should also be displayed.
  3b. A Next button proceeds to the next song.
  3c. A smaller "Not the key?" button lets the game proceed as if the user had guessed correctly. This allows for the case where the game calculated the wrong key.
4. The app updates the user's score on display, e.g. 1/10 complete, 1/1 correct.
5. Repeat from step 2 until all songs have been guessed.
6. A final screen neatly displays the user's score.
  6a. For completeness in screenshots, the original Deezer link should be displayed, as well as hard mode being active.
  6b. A "Copy game link" button should copy a clipboard link to this web app which lets other users play using the same Deezer link.
  6b. A "play again" button takes the user back to step 1.

The navigation bar should have multiple pages:
* A Play tab containing the game.
* An About tab containing a text writeup by me, which I will fill in later.

Per 6b, links to the web app with a Deezer link as a URL parameter should load step 1 with the link textbox populated.

Please follow good coding practices (e.g. DRY, KISS, separation of concerns) so I can easily maintain this project.
Please keep this file and any other documentation up to date.
Do not commit or push code yourself.
