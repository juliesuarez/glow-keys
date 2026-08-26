# Contributing to Glow Keys

First off — thank you! 🌟 Glow Keys is a free, offline early-learning app for
young children (ages ~2–5). Every contribution helps it reach more families,
especially where data and airtime are expensive.

You don't need to be an expert to help. Pick anything below and jump in.

## Ways to contribute

- **Code** — fix a bug or build a feature. It's plain HTML, CSS, and
  JavaScript — no framework, no build step.
- **Words & pictures** — suggest clearer, kid-friendly words or emoji for a letter.
- **Voices & audio** — help record friendlier voice clips.
- **Local languages** — help add languages like **Luganda** or **Swahili** so
  children can learn in their mother tongue.
- **Testing** — try it on your phone or tablet and tell us what works or breaks.
- **Design & ideas** — icons, colours, accessibility, new activities.
- **Docs** — improve this guide or the README.

## Good first contributions

- Add or swap a word / emoji for a letter.
- Add numbers beyond 10, or make it count out loud.
- Improve accessibility (labels, colour contrast, bigger touch targets).
- Report a bug you hit on your own device.

Look for issues labelled **`good first issue`** to get started.

## Run it locally

Glow Keys is just static files — no build step. Serve the folder with any
static file server, for example:

```bash
python -m http.server 5173 --directory .
```

Then open <http://localhost:5173>. (A service worker needs `localhost` or HTTPS.)

## How the project is organised

- `index.html`, `styles.css`, `app.js` — the whole app.
- `audio/` — pre-recorded voice clips: `<letter><index>.wav` for a letter + word
  (e.g. `a0.wav` says "A. Apple"), and `num-<n>.wav` for the numbers.
- `service-worker.js` — offline caching. Bump the `CACHE` version whenever assets
  change so users get the update.
- `manifest.webmanifest` — install metadata (name, icons, colours).

### Words and audio go together

The words come from the `LETTERS` map in `app.js`, and each word has a matching
clip in `audio/`. If you add or change a word:

1. Update the `LETTERS` map in `app.js`.
2. Add/replace the matching clip in `audio/` (keep the same naming).
3. Add the file to the cache list in `service-worker.js` and bump the version.

The clips were generated from text-to-speech — open an issue if you'd like help
regenerating them.

## Submitting changes

1. **Fork** the repo and create a branch: `git checkout -b my-change`.
2. Make your change and test it locally — on a phone-sized screen if you can.
3. Keep it **simple and readable**: match the existing vanilla-JS style and
   comments. No new dependencies or build tools unless we discuss it first.
4. Commit with a clear message and open a **Pull Request** describing *what* you
   changed and *why*.

## Reporting bugs & sharing ideas

Open an issue: <https://github.com/juliesuarez/glow-keys/issues>
For bugs, please include your **device and browser** and the steps to reproduce.

## Code of Conduct

This is a project for children, so kindness matters. By taking part you agree to
our [Code of Conduct](CODE_OF_CONDUCT.md).

## License

By contributing, you agree that your contributions are licensed under the
project's [MIT License](LICENSE).
