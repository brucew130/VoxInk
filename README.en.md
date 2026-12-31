# VoxInk · 声墨

[Open VoxInk](https://brucew130.github.io/VoxInk/) · [简体中文](README.md) · [Report an issue](https://github.com/brucew130/VoxInk/issues)

VoxInk turns spoken Mandarin into editable text in your browser. Record live or import audio, correct the transcript, then copy it or download a TXT file. [TinyASR](https://github.com/dkaraush/tinyasr) runs on your device through WebAssembly. No account or API key is required.

**Speech recognition supports Mandarin with Simplified or Traditional Chinese output.** The globe menu changes the interface between 简体中文, 繁體中文, English, Français, Español, 日本語 and Deutsch. Changing the interface leaves the speech model unchanged.

## Quick start

1. [Open the app](https://brucew130.github.io/VoxInk/) on Wi-Fi. The first download is about 40 MB.
2. Wait for the model to load and choose a Chinese writing system. Grant microphone access to record, or use the audio file icon to import a recording. Format support depends on your browser. Try WAV or MP3 first.
3. Stop recording to edit the text. Record again to append a new line while keeping your edits. Use the pencil icon to start a new transcript.
4. Open the clock icon to see recently edited transcripts first. The trash icon asks for confirmation before deleting a transcript.

## Download or import a model

The first download shows progress, size and transfer speed. A stalled request times out after 20 seconds without data. Each file gets up to three automatic retries. Verified files are kept. Select Retry or use Import model to open the original `VoxInk-Models.zip` without extracting it. Once ready, the download icon next to the status reopens the import controls.

The pack includes the Chinese model, voice detector and WebAssembly engine. Importing `zh.tzf.gz` alone requires the other two files to be cached or available online. The app verifies the files locally. Open the web app at least once before going offline, or use the Windows installer with bundled models.

## Install and use offline

| Device | Installation |
| --- | --- |
| iPhone or iPad | Tap Share at the top right. If Add to Home Screen is missing, use the Share menu in the Safari toolbar. |
| Android | Tap Install at the top right and confirm. If no prompt appears, choose Install app or Add to Home screen in Chrome. |
| Desktop | Open in Edge or Chrome and choose the browser’s install option |

Launch the installed app online once and let it finish caching the model and app files. Reopen offline to check. Each device runs independently. After scanning the desktop QR code, your phone runs its own model and the computer can be switched off.

## Privacy and storage

- The hosting site serves the app and model files. Audio is processed locally. VoxInk does not upload audio or transcripts, or keep original recordings.
- The browser saves transcripts locally and restores the last active note. History does not sync across devices, browsers or domains. An installed app may have a separate storage area.
- Clearing site data, closing private browsing sessions or losing storage to eviction can remove notes. Export important transcripts. Long files are decoded in memory, so consider splitting them into shorter clips.

## Run locally or self-host

VoxInk is a static PWA. No build step or inference server is required. Download the repository and run this command from its root.

```sh
python -m http.server 8080 --bind 127.0.0.1
```

Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/) in a desktop browser. Opening the HTML file directly will prevent the engine from loading.

For GitHub Pages, Goodkit or another HTTPS static host, keep relative paths intact. Allow individual files of about 37 MB, serve WebAssembly as `application/wasm` and serve both `.gz` files unchanged. Mobile microphone access and offline caching require a secure context. Bump the cache version in `sw.js` when updating assets.

## Third-party components

- [TinyASR](https://github.com/dkaraush/tinyasr) supplies the recognition engine and Chinese model. The single-threaded WebAssembly worker in `engine.js` adapts its web demo. See the [Apache 2.0 license](LICENSE-TinyASR.txt).
- [Silero VAD](https://github.com/snakers4/silero-vad) detects speech activity. See the [MIT license](LICENSE-Silero.txt).
