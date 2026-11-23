<article class="card about">
  <h2>How does this app work?</h2>

  <p>
    Song previews are streamed for free from Deezer.<br />
    Each answer is determined using the essentia.js library, which analyses the song preview.<br />
    Accuracy isn't guaranteed, especially when a song has multiple keys or chord choices outside of key.
  </p>

  <h1>About Me</h1>

  <p>
    Hello, I'm Jonathan. I'm an engineer in my professional time and a music producer in my free time.<br />
    This was an exercise in developing an app using an AI coding agent.<br />
    These tools have gotten very good. It's important I get experience with them.
  </p>

  <h2>Design decisions</h2>

  <p>
    I was keen to make an app that runs locally, and only build an API server if required. Currently the app runs
    entirely in the user's browser.
  </p>

  <p>
    Spotify is the most popular music streaming platform, and I originally wanted to integrate with that.<br />
    Unfortunately it has no unauthenticated API, and the free developer API is limited to only a few authenticated app
    users for whom I have to manually grant access.<br />
    In contrast, Deezer has an unauthenticated API offering song previews. A short preview is all I needed for this game.
  </p>

  <p>
    Deezer doesn't offer a key signature, though. I found websites offering free unauthenticated key signature lookups,
    but they had no public API, so I ran into cross-origin errors and bot protection. Fortunately I came across the
    essentia.js library which analyses audio in the user's browser in a fraction of a second. The accuracy was good in
    my testing too.
  </p>

  <h2>Writing the app</h2>

  <p>This was straightforward:</p>

  <ol>
    <li>
      I asked Claude for a proof-of-concept to demonstrate analysing the key signature of a song from a Deezer link.
      This ensured my plan would work.
    </li>
    <li>
      I wrote in detail how the web app would function as a user, and asked Claude for review. Claude thought of more
      requirements, such as relative keys or songs with no preview, and probed my requirements. I revised my
      requirements sheet.
    </li>
    <li>
      I asked Claude for proposed technologies. It suggested Vite and Svelte. I did a little reading and these made
      sense for a small lightweight frontend app. I also approved of the proposed code layout.
    </li>
    <li>Claude built and tested the app in several minutes. I tried it and it worked!</li>
    <li>
      I iterated with Claude to polish the app. Additions were a light/dark mode toggle, joining relative keys during
      guesses, improved navigation, and adding album art to the curated picks. I skimmed through the code changes but
      was satisfied.
    </li>
  </ol>

  <h2>Final thoughts</h2>

  <p>
    I was impressed by how smoothly this app came together. I felt more like a project lead than an engineer.<br />
    This was also incredible given I'm not a web developer. I'll study the project to better understand it.<br />
    It's given me a lot to think about regarding what I write by hand in my personal projects.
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
