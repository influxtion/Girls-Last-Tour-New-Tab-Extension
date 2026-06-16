# Last Tour, a *Girls' Last Tour* new tab extension

A quiet end-of-the-world new tab page themed after *Shoujo Shuumatsu Ryokou*. It draws a
pixel-art city in the snow with the Kettenkrad idling at the bottom, plus synthesized
ambience and a small journal.

All art is drawn on a canvas at runtime and all audio is built with WebAudio, so no
copyrighted assets ship with it. This is an unofficial fan project.

## Load it (unpacked)

1. Open `chrome://extensions`
2. Turn on Developer mode (top right)
3. Click Load unpacked and pick this folder
4. Open a new tab

## Features

- Layered city scene, the only background. Parallax pixel-art ruins, drifting snow, a
  few lit windows, and the Kettenkrad in the lower left with two girls and one amber
  headlamp.
- Clock and a random quote. One GLT line is picked at random on every new tab.
- Supply caches. Your top sites show up as ration tins in the upper centre.
- Ambience (♪). Synthesized wind and a low engine idle, on by default. It starts on the
  first interaction because of browser autoplay rules.
- Journal (✎). Somewhere to note small things worth keeping. Saved in `chrome.storage`.

## Design rules

Flat and matte. Dead concrete greys with cold blue and one warm amber light. No
glassmorphism, no decorative gradients, no neon. Hard 1px edges only.

## Layout

```
manifest.json        MV3 manifest, overrides newtab
newtab.html / css    the page
js/scene.js          procedural pixel-art city, snow, kettenkrad
js/ambience.js       WebAudio wind and engine
js/journal.js        persisted journal
js/caches.js         top-sites ration tins
js/quotes.js         rotating lines
options.html/js      settings (snow density, auto-ambience)
assets/icon*.png     generated pixel icons
```

## Known TODO / next passes

- Time-of-day tint for the sky, deeper parallax, a richer idle animation for the girls.
- Optional film-grain overlay, left out for now to stay asset-free.
