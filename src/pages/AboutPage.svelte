<article class="card about">
  <h1>About me</h1>

  <p>
    Hello, I'm Jonathan. I'm an engineer in my professional time and a music producer in my free time.<br />
    This was an exercise in developing an app using an AI coding agent.<br />
    AI tools have gotten very good, and I think engineers need to be familiar with them.
  </p>

  <h2>About this game</h2>

  <p>
    The musical key of each song is determined using the
    <a href="https://mtg.github.io/essentia.js/" target="_blank"><i>essentia.js</i></a> library, which analyses
    the song preview you hear from Deezer.<br />
    Accuracy isn't perfect, especially when a song has multiple keys or uses chords outside of key.<br />
    The game runs entirely in your browser, with no other web API than Deezer.
  </p>

  <p>
    In accordance with <i>essentia.js</i>'s
    <a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank">AGPL-3.0 license</a>, this game
    falls under the same license, and its source code is available
    <a href="https://github.com/Kilreth/key-guesser-game" target="_blank">here</a>.
  </p>

  <h2>What about Spotify?</h2>

  <p>
    Spotify doesn't offer song previews for new apps, unfortunately. Moreover, Spotify has no unauthenticated API,
    and it heavily limits logins for small apps.
  </p>

  <h2>Writing the app</h2>

  <ol>
    <li>
      I asked Claude for a proof-of-concept app to demonstrate analysing the key signature of a song from a
      Deezer link.
    </li>
    <li>
      I wrote a design document on all the functions and flow of the app in my mind, and had Claude review it.
      Claude thought of more requirements such as relative keys or songs with no preview.
    </li>
    <li>
      I asked Claude for proposed technologies. It suggested Vite and Svelte, which made sense after I compared
      options. I also approved of the proposed code layout.
    </li>
    <li>Claude built and tested the app in minutes. Incredibly, it worked on the first try.</li>
    <li>
      I iterated with Claude to polish the app. This took several days. Highlights were the presentation of my
      curated picks (album art in a scrolling row) and miscellaneous styling. I skimmed through the code changes
      but didn't touch the code myself.
    </li>
  </ol>

  <p>
    I was keen for human touches from the beginning, which surfaced in the curated picks and a separate page to
    write about the app.
  </p>

  <p>
    The wallpaper is a photo I took of my digital piano, and the game icon was drawn by me.
  </p>

  <h2>Final thoughts</h2>

  <p>
    I was impressed by how smoothly this app came together. I felt more like a project lead than an engineer.<br />
    This was also incredible given I'm not a web developer. I would like to study the final project.<br />
    Nonetheless, it took many iterations before I was ready to publish it.
  </p>

  <p>
    This has given me a lot to think about, particularly what I would write by hand in personal projects.
  </p>
</article>

<style>
  .about {
    max-width: 42.5rem;
    margin: 0 auto;
    padding: clamp(1.5rem, 4vw, 2.5rem);
  }

  h1 {
    font-size: clamp(1.75rem, 4vw, 2.25rem);
    margin-bottom: 1rem;
  }

  h2 {
    font-size: 1.25rem;
    margin: 2rem 0 0.75rem;
  }

  p,
  li {
    line-height: 1.7;
  }

  p {
    margin: 0 0 1rem;
  }

  ol {
    margin: 0 0 1rem;
    padding-left: 1.5rem;
  }

  li + li {
    margin-top: 0.6rem;
  }

  li::marker {
    color: var(--accent-strong);
    font-weight: 700;
  }
</style>
