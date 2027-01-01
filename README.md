# Airliner Cockpit Simulator

A browser simulator of airliner procedures. You start in a dark cockpit at Madrid-Barajas and do what the crew does: power up, program the flight computer, push back, taxi, take off, cross to Barcelona, land on the ILS and park at the gate.

It is one HTML file with no runtime dependencies: canvas 2D, WebAudio and plain JavaScript.

## Run it

```
npm run build          # needs Python 3
```

Open `dist/index.html`. The same command writes `dist/flight-sim-itch.zip`, ready to upload to itch.io as an HTML game (viewport 1100 x 760).

## Layout

| Path | What it is |
|---|---|
| `src/index.html` | The whole game. Edit this one. |
| `assets/fonts/` | B612 fonts, embedded by the build |
| `assets/radio.json` | Recorded radio lines: exact text -> base64 MP3 |
| `build.py` | Embeds fonts and audio |
| `tests/` | Playwright scripts that play the game |
| `tools/` | Records new radio lines |

Inside `src/index.html`, `STEPS` is the list of everything the player does, in order; `tick()` is the flight model; `taxi()` is ground handling; `render()` draws the outside view.

## Tests

```
npm install
npx playwright install chromium
npm run build && npm test
```

Each script plays part of the game and checks the result. `npm test` runs them all in about five minutes and exits with an error if any check fails; GitHub runs the same on every pull request. Screenshots are saved in `test-output/`.

To run only some, name them: `node tests/run.js mcdu tablet`. `node tests/flight.js 32` flies the whole route at x32. List new scripts in `tests/run.js`.

## New radio lines

A radio line plays only if its exact text is in `assets/radio.json`. After changing one in `STEPS`:

1. `npm run build && node tools/list-radio-lines.js`
2. Put the `kokoro-int8-en-v0_19` model from the sherpa-onnx releases in `tools/`, and install `sherpa-onnx==1.12.40 soundfile numpy` and ffmpeg.
3. `python3 tools/record_radio.py`, then build again.

## Credits and limits

For entertainment only. Not for real navigation or training, and not affiliated with or endorsed by any aircraft manufacturer, airline, airport or ENAIRE. Airport data is adapted and simplified from AIP Espana (ENAIRE), consulted January 2027; some waypoints and the stand are invented. See `CREDITS.txt` and `licenses/`.
