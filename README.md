# Glow Keys

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-%E2%98%95-FFDD00.svg)](https://buymeacoffee.com/juliesuarez)

A playful first-learning app for young children (ages 2–5) and first-time
computer users. Tap or press a key and it **glows**, a friendly voice **says
it**, and a big picture appears. Switch between **letters** and **numbers**
with one button.

It's an installable, **offline** Progressive Web App (PWA): one app that works
on a phone, a tablet, **and** a laptop.

**Live:** <https://juliesuarez.github.io/glow-keys/>

## What it does

**Letters (ABC)**
- Big, colorful A–Z keys, each its own cheerful color.
- Tap a letter → it glows, a voice says "A… Apple", and the picture + word appear.
- Tap the same letter again to **cycle through more words** for it
  (A → Apple, Ant, Airplane), each with its own picture and voice.

**Numbers (123)**
- A 1–10 number pad.
- Tap a number → it glows, a voice says the number, and that many **counting
  dots** appear next to the big digit.

**Everywhere**
- One toggle switches between **ABC** and **123**.
- On a laptop, pressing a real physical key lights up the matching on-screen key.
- The voice comes from **bundled recorded clips**, so sound works fully offline
  and inside the installed app (no reliance on the device's text-to-speech).
- Works offline after the first load (service worker) and installs to the home
  screen.

## Install on a phone

1. Open the live link in **Safari** (iPhone/iPad) or **Chrome** (Android).
2. iPhone: **Share → Add to Home Screen**. Android: menu **→ Install app**
   (or use the in-app **Install** button).
3. Launch it from the home screen — it opens full screen and runs offline.

## Run it locally

Any static file server works. For example, with Python:

```bash
python -m http.server 5173 --directory .
```

Then open <http://localhost:5173>. (A service worker needs `localhost` or HTTPS.)

## Project layout

- `index.html`, `styles.css`, `app.js` — the whole app (no build step, no framework).
- `audio/` — pre-recorded voice clips (`<letter><index>.wav` for words,
  `num-<n>.wav` for numbers).
- `service-worker.js` — offline caching. `manifest.webmanifest` — install metadata.

## Deploy

This repo auto-deploys to **GitHub Pages** on every push to `main` via GitHub
Actions (see [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).

## Contributing

Glow Keys is open-source and contributions are very welcome — code, words,
voices, translations (help us add local languages!), testing, or ideas. See
**[CONTRIBUTING.md](CONTRIBUTING.md)** to get started, and please follow our
**[Code of Conduct](CODE_OF_CONDUCT.md)**.

## Support

Glow Keys is free, and always will be. If you'd like to help keep it running and
growing — hosting, new voices, more local languages — you can:

- ⭐ **Star** and **share** the project so more families find it
- 🛠️ **[Contribute](CONTRIBUTING.md)** your skills
- ☕ **[Buy me a coffee](https://buymeacoffee.com/juliesuarez)** to help keep it
  free and add local languages
- 💛 Or reach out to the maintainer at <juliet.nakawesi@redsalt.org>

Every bit helps put free, offline learning in more children's hands.

## License

[MIT](LICENSE) © 2026 Julie Nakawesi
