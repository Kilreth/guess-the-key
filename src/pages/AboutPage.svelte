<article class="card about">
  <p>
    Hello, I'm Jonathan. I'm an engineer in my professional time and a hobbyist music producer in my free
    time.<br />
    This was an exercise in developing an app using an AI coding agent.<br />
    AI tools have gotten very good, and I think engineers need to be familiar with them.
  </p>

  <h2>About this game</h2>

  <p>
    The musical key of each song is determined using the
    <a href="https://mtg.github.io/essentia.js/" target="_blank">essentia.js</a> library, which analyses the song
    preview you hear from Deezer.<br />
    Accuracy isn't perfect, especially when a song has multiple keys or uses chords outside of key.<br />
    The game runs entirely in your browser, with no other backend than Deezer.
  </p>

  <p>
    In accordance with essentia.js's
    <a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank">AGPL-3.0 license</a>, this game
    falls under the same license, and its source code is available
    <a href="https://github.com/Kilreth/guess-the-key" target="_blank">here</a>.
  </p>

  <h2>What about Spotify?</h2>

  <p>
    Spotify doesn't offer song previews for new apps, unfortunately. Moreover, Spotify has no unauthenticated API,
    and it heavily limits logins for small apps.
  </p>

  <h2>Developing the app</h2>

  <ol>
    <li>
      I pitched my original idea of a Spotify key guessing game to Claude. Claude explained that Spotify's API
      lacked the features I needed, and introduced me to Deezer and essentia.js.
    </li>
    <li>
      I asked Claude for a proof-of-concept app to demonstrate analysing the musical key of a song from a
      Deezer link.
    </li>
    <li>
      I wrote a design document defining all the functions I had in mind, and made Claude review it. Claude
      thought of more requirements, such as relative keys, or songs with no preview.
    </li>
    <li>
      I asked Claude for proposed technologies. It suggested Vite and Svelte, which made sense after I compared
      options. I also approved of the proposed code layout.
    </li>
    <li>Claude built and tested the app in minutes. Incredibly, it worked on the first try.</li>
    <li>
      I iterated with Claude to polish the app. I spent several days on this. Highlights were:
      <ul>
        <li>Adding album art to the launch screen and during game</li>
        <li>Presenting my curated picks in a scrolling row</li>
        <li>Replaying songs in the results screen</li>
        <li>Adding a wallpaper, which was a photo I took of my digital piano</li>
        <li>Tweaking the styling on desktop and mobile</li>
      </ul>
      I skimmed through the code changes but didn't touch the code myself.
    </li>
    <li>
      I tidied up the project for sharing online. I wrote about the app and my thoughts here, and made Claude
      rewrite the documentation more neatly.
    </li>
  </ol>

  <h2>Final thoughts</h2>

  <p>
    I was impressed by how smoothly this app came together. I felt more like a project lead than an engineer.<br />
    This was also incredible given I'm not an experienced web developer. I'll be studying the app to better
    understand it.<br />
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

  ol > li + li {
    margin-top: 0.6rem;
  }

  ol > li::marker {
    color: var(--accent-strong);
    font-weight: 700;
  }

  /* A bulleted list inside a numbered step */
  ul {
    margin: 0.4rem 0 0.5rem;
    padding-left: 1.25rem;
  }

  ul > li + li {
    margin-top: 0.2rem;
  }

  ul > li::marker {
    color: var(--accent-strong);
  }
</style>
