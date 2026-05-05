# Pebble C→PKJS→Alloy Relay

This project demonstrates how to use PebbleKit JS (PKJS) to relay messages between a Pebble watchface's C code and the Moddable Alloy framework JavaScript.

Currently, many Pebble APIs, particularly health APIs, are only accessible from C. This project shows one minimal, practical relay path:

1. C reads health metrics.
2. C sends AppMessage payload to phone.
3. PKJS forwards payload back to watch.
4. Alloy JS receives payload and renders the values.

Read more about the motivation to figure this out at https://cr0ybot.com/2026/05/reading-health-data-in-pebble-alloy/

![Screenshot of the watchface showing relayed health data](assets/screenshot.png)

## Building & running

```sh
pebble build                            # build for all targetPlatforms
pebble install --emulator emery --logs. # install on the emery emulator with logs
pebble install --cloudpebble            # install to a paired phone
pebble logs --cloudpebble               # stream device logs
```

## Target platforms

Alloy targets the modern Pebble hardware: **emery** (Pebble Time 2) and
**gabbro** (Pebble Round 2). Other platforms are currently not supported.

## Project layout

```
/src/c/mdbl.c
/src/embeddedjs/main.js
/src/embeddedjs/manifest.json
/src/pkjs/index.js
/package.json
/wscript
```

## File roles

- [src/c/mdbl.c](src/c/mdbl.c)
	- C-side health sampler and AppMessage sender.
	- Owns retry behavior to avoid transport flood loops.
	- Uses minute cadence for predictable load in a demo context.

- [src/pkjs/index.js](src/pkjs/index.js)
	- Phone-side relay that forwards selected health keys.
	- Keeps relay narrow (only keys used by UI) to keep behavior easy to reason about.

- [src/embeddedjs/main.js](src/embeddedjs/main.js)
	- Watch Alloy UI that receives and renders relayed steps and BPM.
	- Displays placeholders until first payload arrives.

- [src/embeddedjs/manifest.json](src/embeddedjs/manifest.json)
	- Minimal Moddable manifest for this demo entrypoint.
	- Keeps module set small to lower memory pressure.

- [package.json](package.json)
	- Pebble app metadata and capabilities (in this case, `health`).
	- Declares AppMessage keys used by C, PKJS, and Alloy JS.

- [wscript](wscript)
	- Pebble build orchestration, not modified from the default.
	- Invokes C compile + PKJS bundle + Moddable prebuild pipeline.

## Documentation

Full SDK docs and tutorials: <https://developer.repebble.com>
