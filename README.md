# Glow Keys 🌟

A playful **first-keyboard** app for young children (ages 2–5) and first-time
computer users. Tap or press a letter — it **glows**, a friendly voice **says
the letter**, and the screen shows a **picture** and **builds the word**
(A → 🍎 "Apple").

It's an installable, **offline** Progressive Web App (PWA): one app that works
on a phone, a tablet, **and** a laptop.

## Features

- 🔤 Big, colorful A–Z keys, one cheerful color each
- ✨ Press a key → it glows, speaks the letter, shows a picture + word
- ⌨️ **Laptop mode:** pressing a real physical key lights up the matching on-screen key
- 🔀 ABC (default) and QWERTY layouts
- 🔊 Voice via the device's built-in speech (works offline)
- 📴 Fully offline after first load (service worker)
- 📲 Installable to the home screen (Add to Home Screen / Install app)

## Run it locally

Any static file server works. For example, with Python:

```bash
python -m http.server 5173 --directory .
```

Then open <http://localhost:5173>. (A service worker needs `localhost` or HTTPS.)

## Deploy

This repo auto-deploys to **GitHub Pages** on every push to `main` via GitHub
Actions (see [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).

## License

[MIT](LICENSE) © 2026 Julie Nakawesi
