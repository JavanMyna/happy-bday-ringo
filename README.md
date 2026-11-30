# The Brotherhood Archive — Chapter 14

A small photographic birthday archive for Ringo, turning fourteen on 1 December 2026. Made with vanilla HTML, CSS and JavaScript. No build, dependencies, external fonts, tracking or backend.

## Open locally

Open `index.html` directly, or serve this folder:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Visit `http://127.0.0.1:8000`. A short loading screen prepares the music and four sound effects before the cover. Click **Open the archive** to begin playback. Buttons reveal one scene at a time: the birthday introduction, seven photographs, a birthday wish, the photograph together, then the birthday greeting and letter. Scenes never advance automatically.

## Personalise

Content lives in `config.js`; paths are relative to `index.html`.

- **Cover photograph:** `coverPhoto` configures `pics/mikomita.jpg` and its alternative text. The cats sit beside the title on desktop and below it on mobile, uncropped with softly rounded corners. This essential image loads during the same bounded loading screen as the audio and stays separate from the seven gallery photographs.
- **Seven photographs:** replace `pics/r1.jpg` through `pics/r7.jpg`, or change their `src` entries in `photos`. Update each `alt` with a short, accurate visual description. Filenames are case-sensitive on GitHub Pages. Images retain their original proportions; nothing is cropped. Keep good-quality, web-sized JPEGs; the supplied files are already small enough to use without recompression. Remove EXIF metadata before adding replacements.
- **Final photograph:** replace `pics/us.jpg`, or edit `finalPhoto`. It stays separate from the seven-photo lightbox and only loads after the birthday wish, when its scene is entered.
- **Music:** replace `audio/iqro.mp3`, or edit `music.src`, `title` and `volume` (0–1). The supplied track is *Iqro'* by Raim Laode. Buffering starts on page load; playback starts only after the opening button is pressed and does not loop. The loader waits for playable music and fully buffered small effects, with a 10-second timeout. **Continue without waiting** opens the cover sooner. An unavailable asset does not block access; slow connections may still pause music to buffer. The sound toggle mutes music and effects together; toggling off and on retries failed music without restarting a track that has ended. Use only audio you have permission to share.
- **Sound effects:** the four `sounds` entries configure relative paths and individual volumes: `audio/clickMouse.mp3` for buttons/photos, `audio/candleBlow.mp3` for the candle, `audio/pop.mp3` for its celebration, and `audio/bookClose.mp3` for closing the lightbox by button, backdrop or Escape. The candle and closing actions do not also play a click. The pop and paper celebration begin together after the blow clip. Effects reuse their preloaded players across scenes and replay; failed effects are silently omitted.
- **Introduction:** edit the plain-text `intro` entries and their `duration` in milliseconds. The supplied five pauses total 12.2 seconds, inspired by the reference. `age: true` accompanies a message with the 13 → 14 animation. After the final message, that same message slides into place over 900 ms while the age, supporting note and navigation fade in in sequence. Skipping goes straight to the final composition. Reduced-motion mode presents all messages immediately, without movement.
- **Cake:** edit `cake.invitation` and `cake.celebration`. Tap the candle or **Blow out the candle**, or use the keyboard. No microphone permission is requested.
- **Letter:** replace `letter: null` with your own text between backticks. Blank lines separate paragraphs. Text is displayed literally, not interpreted as HTML. Escape a literal backtick as \` and a literal `${` as `\${` inside the letter. An empty or whitespace-only letter is hidden; no placeholder or generated letter is shown. The existing birthday sign-off remains visible.

Example syntax (replace the bracketed instructions with your own words):

```js
letter: `[Your first paragraph.]

[Your next paragraph.]`
```

The date, opening text, birthday greeting and sign-off are in `index.html`. Colours, type and spacing are in `styles.css`; interaction is in `script.js`.

## Photo controls and accessibility

Use Tab and Enter/Space to open a photograph. In the lightbox, use Previous/Next or Left/Right arrows; Escape or Close returns focus to the original photograph. The seven images wrap around; the final photograph has no previous/next controls. Native modal focus containment keeps keyboard navigation inside the lightbox.

Reduced-motion preferences disable fades, number animation and smooth scrolling. Only the current scene is exposed to keyboard navigation and assistive technology. New scenes receive heading focus; outgoing scenes ignore repeated clicks. Replay stops and rewinds the music, clears scene timers and photo observers, resets the introduction and candle, removes rendered photographs, and returns to the cover without downloading the music again. Missing photographs show a clearly labelled space. Music problems show a quiet status message. The page uses local system serif and monospace fonts and a small inline grain texture, so it makes no third-party requests.

## Hosting and privacy

The files work on static hosting and GitHub Pages, including under a repository subpath. To publish **only after you are ready**, configure Pages to serve the repository root from your chosen branch, or upload the same files to your static host. No deployment is configured or performed by this project.

**A public site or public repository exposes its photographs, letter and audio to anyone who has the URL.** This is not a private vault. Confirm everyone pictured is comfortable with sharing, remove photo metadata, check music-sharing rights, and review your letter before publishing. Do not commit private content to a public repository expecting the opening screen to protect it.

## Reference

Inspired by [happy-birthday-bestie](https://github.com/JavanMyna/happy-birthday-bestie): separate scenes, user-initiated audio, its 12.2-second message sequence, CSS cake, photo lightbox and closing photograph. This archive retains its own paper-and-olive identity, adds an interactive candle, keeps scene changes recipient-controlled and uses a native accessible dialog. Audio assets are local; no service worker or external audio library.
