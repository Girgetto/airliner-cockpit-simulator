# Airliner Cockpit Simulator

A browser simulator of airliner procedures. You start in a dark cockpit at Madrid-Barajas and do what the crew does: power up, program the flight computer, push back, taxi, take off, cross to Barcelona, land on the ILS and park at the gate.

**Play it: https://girgetto.github.io/airliner-cockpit-simulator/**

It has no runtime dependencies: canvas 2D, WebAudio and plain JavaScript. The build packs everything into one HTML file.

## Run it

```
npm run build          # needs Python 3
```

Open `dist/index.html`. The same command writes `dist/flight-sim-itch.zip`, ready to upload to itch.io as an HTML game (viewport 1100 x 760).

While you work you can open `src/index.html` directly and reload after each change, with no build. Only the recorded radio voices are missing there.

## Conditions

The second menu at the top changes the flight, also in the air: clear day, night, fog (600 m, up to 400 ft) or a crosswind of about 20 knots at both runways. The crosswind drifts the aircraft, so it flies with the nose into the wind and has to be straightened with the pedals before touching down; the autopilot does it by itself. It fades with height and there is none in the cruise.

## Publish it

Every merge to `main` builds the game and publishes it on GitHub Pages (`.github/workflows/pages.yml`). To publish by hand, open the GitHub Pages workflow in the Actions tab and choose "Run workflow". It needs Settings > Pages > Source set to "GitHub Actions", once.

## Layout

| Path | What it is |
|---|---|
| `src/index.html` | The page: markup only, and the list of styles and scripts |
| `src/icon.svg` | The tab icon, embedded by the build |
| `src/css/` | Styles, one file per part of the screen |
| `src/js/` | The game, one file per subject (see below) |
| `assets/fonts/` | B612 fonts, embedded by the build |
| `assets/radio.json` | Recorded radio lines: exact text -> base64 MP3 |
| `assets/social-preview.png` | The picture shown when someone shares the link (1200 x 630) |
| `build.py` | Packs icon, styles, scripts, fonts and audio into `dist/index.html` |
| `tests/` | Playwright scripts that play the game |
| `tools/` | Records new radio lines |

### The code

| Files in `src/js/` | What they do |
|---|---|
| `helpers.js`, `state.js` | Shared helpers, and the state of the game: `s` switches, `t` systems, `a` aircraft, `fm` MCDU entries |
| `steps.js`, `route.js`, `phases.js` | `STEPS`, the list of everything the player does, in order, and `GA`, the circuit after a go-around; the waypoints; starting from any phase |
| `panels.js`, `cockpit.js`, `controls.js`, `keyboard.js` | The cockpit buttons: building them, pressing them, levers and knobs, keyboard shortcuts |
| `failures.js` | What goes wrong in the air and its consequences: fuel, electrics, IRs, flap overspeed |
| `flight.js`, `systems.js`, `taxi.js` | `tick()`, which moves everything forward, and the flight model; engines, APU and IRs; `taxi()`, ground handling |
| `displays.js` | The four cockpit screens |
| `weather.js`, `atmosphere.js` | The conditions: night, fog and crosswind. What they do to the radio and the flight, and how they look |
| `camera.js`, `scenery.js`, `outside-view.js` | The view through the window, drawn by `render()` |
| `mcdu.js`, `tablet.js`, `tooltips.js` | Flight computer, tablet and hover explanations |
| `radio.js`, `sound.js` | Recorded voices and synthesised sound |
| `main.js` | The loop that runs it all |

They are plain scripts, not modules, so `src/index.html` opens without a server. They share one global scope and load in the order listed in `src/index.html`: add new files there. Format with `npx prettier --write src tests`.

## Tests

```
npm install
npx playwright install chromium
npm run build && npm test
```

Each script plays part of the game and checks the result. `npm test` runs them all in about five minutes and exits with an error if any check fails; GitHub runs the same on every pull request. Screenshots are saved in `test-output/`.

To run only some, name them: `node tests/run.js mcdu tablet`. `node tests/flight.js 32` flies the whole route at x32. List new scripts in `tests/run.js`.

## New radio lines

A radio line plays only if its exact text is in `assets/radio.json`. After changing one in `STEPS` or `GA`, or the weather in `weather.js`:

1. `npm run build && node tools/list-radio-lines.js`
2. Put the `kokoro-int8-en-v0_19` model from the sherpa-onnx releases in `tools/`, and install `sherpa-onnx==1.12.40 soundfile numpy` and ffmpeg.
3. `python3 tools/record_radio.py`, then build again.

## License

The code is under the [MIT License](LICENSE). The fonts and recorded voices keep their own licenses, in `licenses/`.

## Credits and limits

For entertainment only. Not for real navigation or training, and not affiliated with or endorsed by any aircraft manufacturer, airline, airport or ENAIRE. Airport data is adapted and simplified from AIP Espana (ENAIRE), consulted January 2027; some waypoints and the stand are invented. See `CREDITS.txt` and `licenses/`.
