# Pebble C→PKJS→Alloy Relay

This project demonstrates how to use PebbleKit JS (PKJS) to relay messages between a Pebble watchface's C code and the Moddable Alloy framework JavaScript.

Currently, many Pebble APIs, particularly those related to Health, are only accessible from C. This project shows how to expose a simple API for fetching health data from C, and then relay that data to Alloy JavaScript via PKJS.

## Building & running

```sh
pebble build                          # build for all targetPlatforms
pebble install --emulator emery       # install on the emery emulator
pebble install --phone <ip>           # install to a paired phone
```

## Target platforms

Alloy targets the modern Pebble hardware: **emery** (Pebble Time 2) and
**gabbro** (Pebble Round 2). Other platforms are currently not supported.

## Project layout

```
src/c/mdbl.c                   C glue around the Moddable runtime
src/embeddedjs/main.js         JavaScript that runs on the watch
src/embeddedjs/manifest.json   Moddable manifest
src/pkjs/index.js              PebbleKit JS (phone-side) code
package.json                   Project metadata (UUID, platforms, resources)
wscript                        Build rules — usually no need to edit
```

## Documentation

Full SDK docs and tutorials: <https://developer.repebble.com>
