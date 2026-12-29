# Theo's Game 🐻

A play-and-make game for little ones (ages 2–5), made for iPad. The home screen has
eight "worlds" with 46 games: the **Kitchen**, the **Garage** (build a vehicle), the **Building Site**, the **Farm**,
the **Art Studio**, **Bear City** (garbage truck, fire rescue, train yard, airport), **Winter** and
the **Whoosh Squad** (four superhero kids with four games each). It works offline and has no ads, tracking or internet use
during play.

## Run it on your PC and play on the iPad (same Wi-Fi)

1. Open a terminal in this folder and run:
   ```
   npm run dev
   ```
2. It prints a line like `Network: http://192.168.1.23:5173/`. On the iPad, open **Safari**
   and type that address.
   - If Windows asks whether Node.js may use the network, choose **Allow** on *Private networks*.
3. Add `?debug` to the end of the address (e.g. `http://192.168.1.23:5173/?debug`) to see a small
   info box: frames per second, whether sound is on, offline status.

Changes you make to the code show up on the iPad after a refresh.

## Install it like an app (works in airplane mode)

Offline mode needs a secure (https) address, which the free GitHub Pages hosting provides:

1. Open the GitHub Pages address in **Safari** on the iPad.
2. Tap the **Share** button → **Add to Home Screen**.
3. Open it from the home screen once, wait a few seconds, then close it.
4. Turn on **airplane mode** and open it again. It should work fully.

Updates: when a new version is published, the iPad downloads it in the background
and switches over the *next* time the app is fully closed and reopened, never in the middle of play.

## Parent settings

**Press and hold the faint gear in the top-right corner for 3 seconds**, then tap the numbers
that are written out in words. From there you can change music and sound volume, turn the voice
on/off, enter your child's name, set a play-time limit (a calm "time for a break" screen appears
when time's up and stays until you end it here, or an hour passes), and reset progress.

**Your child's name in the voice:** the game starts with the name Theo, and says it. Empty the name in the
parent settings and it is left out. To have the voice say another name, run `npm run make-voice -- --name Sam` on the computer, then publish. Note the repository
and website are public, so those clips (with the name) would be public too.
`npm run make-voice -- --remove-name Sam` removes them again.

## Swapping in your own sounds, voice and art

No code needed: just drop files in with the right name.

| What | Where | Name it after… |
|---|---|---|
| Your voice | `src/assets/voice/` | the line id, e.g. `common.greatJob.m4a`: full list in [VOICE_LINES.md](VOICE_LINES.md) |
| Sound effects | `src/assets/audio/sfx/` | the sound id, e.g. `pop.mp3` (see `src/manifests/audio.ts`) |
| Music | `src/assets/audio/music/` | the music id, e.g. `kitchen.mp3` |
| Pictures | `src/assets/images/<group>/` | same name as the SVG, e.g. `pizza/topping-olive.png` (only shows where the game has no 3D version of that picture, see [ASSETS.md](ASSETS.md)); check them at `?gallery` |

**The voice:** every line is pre-made as a small MP3 in a warm, friendly voice made
with ElevenLabs, so it sounds the same on every device and works offline. After changing any words in a voice-line
file, run `npm run make-voice` to remake just the changed lines. That uses a few ElevenLabs credits
(add `-- --dry-run` to see how many first) and needs your key in the private `.env` file. (iPad voices you download in
Settings can't be used by web apps; the native app version will be able to.)

Use **.m4a** or **.mp3** for audio (older iPads can't play .ogg). The iPhone Voice Memos app
records .m4a.

### Free sound and music (CC0 = no attribution needed)
- **Kenney.nl**: game sound packs, all CC0
- **OpenGameArt.org**: filter by license "CC0"
- **Freesound.org**: filter by "Creative Commons 0"
- **Pixabay** music/sounds: free to use under its own license (not CC0, but no attribution required)

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Play-test server for the iPad over Wi-Fi |
| `npm run build` | Make the final version in `dist/` |
| `npm run preview` | Try the final version (with offline support) on this PC |
| `npm run icons` | Rebuild the home-screen icons from the 3D picture in `art/icon/` |
| `npm run make-voice` | Remake voice clips for new or changed lines (needs the local `tools/voicegen` toolbox and the ElevenLabs key in `.env`) |
| `npm run draw-art` | Shade all the flat drawings and redraw the chef and bear puppets (see [ASSETS.md](ASSETS.md)) |
| `npm run check-art` | Check that no 3D model was lost, renamed or made in a way the app can't show |
| `npm run play-all` | Play every game offline, from start to sticker (after `npm run build`) |
| `npm run step-pictures -- --to art/after` | Take a picture of every step of every game (after `npm run build`) |
| `npm run voice-list` | Refresh VOICE_LINES.md (what to record, and which you've done) |

How the code is organized: see [CLAUDE.md](CLAUDE.md).
