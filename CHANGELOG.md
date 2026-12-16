# Changelog

All notable changes to `@craftedcode-dev/ngx-analog-clock` are documented here.
The package follows [Semantic Versioning](https://semver.org/).

## [1.3.0] - 2026-12-16

Fully backward compatible: the API, inputs, outputs, defaults, the timing of the outputs and the
appearance of existing configurations are unchanged.

### Added

- `responsive` option (also an input), off by default. With `responsive: true` the clock is drawn
  as designed for 200 px and scaled as a whole to `size`, so hands, markers, numerals and the
  digital readout keep their proportions at any size. It shrinks to its container when there is less room, e.g. on a
  phone, may be smaller than 100 px and never grows beyond `size`.

- `ariaLabel` option (also an input) for the text read by screen readers. `{time}` is replaced by
  the displayed time, e.g. `'Trenutno vreme: {time}'` or `'Stopwatch: {time}'`. Without it the
  text stays "Current time: 14:30".

- `hands.secondMotion` option for the second hand: `'smooth'`, `'step'`, `'glide'` (rests on each
  second and travels softly to the next one) or `'bounce'` (jumps once per second and swings briefly, like
  a quartz wall clock). The hour and minute hands keep following `smooth`. Without it the second
  hand follows `smooth`, as before. With `prefers-reduced-motion` a gliding or bouncing hand only steps.

### Fixed

- A fixed `time` given to a clock that was running in another `timezone` was shown shifted by the
  difference between that timezone and the local one (with smooth hands).
- A clock with a `timezone` showed the wrong hour while that zone's time fell into the hour the
  local timezone skips when summer time starts.
- A clock with a `timezone` started up to one second behind and jumped forward on the next second.
- A `size` below 100 was drawn for 100 px inside a smaller box, so the clock was cut off. The box
  keeps the size that was asked for and the clock is now scaled down into it.
  A `size` that is not a number falls back to 200.
- Smooth hands updated about 20 times per second on a 60 Hz display instead of 30, unevenly.
- The `LICENSE` file was missing from the published package.

### Performance

- Smooth hands are moved by writing to the SVG directly instead of re-rendering the template.
  An animation frame no longer runs change detection: before, every frame re-entered the Angular
  zone and checked the whole application about 30 times per second. The template now renders
  once per second.
- The `'arc'` hand style no longer fills and clears the shape cache on every frame.

## [1.2.0] - 2026-12-11

Fully backward compatible: the API, inputs, outputs, defaults and appearance of existing
configurations are unchanged. Supports Angular 17 and newer.

### Added

- **14 hand styles** through the new `hands.style` option: `'classic'` (default, the original hands),
  `'sword'`, `'leaf'`, `'arrow'`, `'pomme'`, `'diver'`, `'neon'`, `'compass'`, `'dauphine'`, `'capsule'`,
  `'glass'`, `'segment'`, `'fade'` and `'arc'`. Lengths, widths and colors apply to every style.
  An unknown style logs a warning and falls back to `'classic'`.
- `customColors.hands.lume` for the luminous inlays of the `'diver'` style.
- `HandStyle` type export.

### Documentation

- New website with docs, 39 showcase clocks and a playground that starts from 30 ready-made designs,
  checks the design and generates the code: https://craftedcode-dev.github.io/ngx-analog-clock/
- [`llms.txt`](https://craftedcode-dev.github.io/ngx-analog-clock/llms.txt): a plain-text guide for
  AI assistants with every design, the hand styles, a design guide and the full API.
- README rewritten: hand styles, design guide, recipes, and corrected defaults (see Fixed).
  `customColors` is now documented as working with every theme, not only `'custom'`.

### Fixed

- **Server-side rendering:** the clock no longer crashes with `requestAnimationFrame is not defined`
  and no longer keeps prerender/SSR builds from finishing. On the server it renders the current
  time once, and starts moving after hydration.
- Non-smooth hands (`smooth: false`) now move exactly on the full second. Before, they could lag
  up to a second behind the real time and occasionally skip a second.
- `digitalDisplay.showDate` showed the wrong date for timezones far from the local one
  (the timezone was applied twice).
- A new `time` passed through `config` after the clock was created was ignored.
- Changing the `timezone` input reset a clock showing a manual `time` to the current time.
- Changing `timezone` through `config` only took effect on the next second.
- Setting `smooth` through `config` started a second animation loop that kept running after
  the clock was destroyed.
- Changing `display.markers` after the first render did not update the dial radius.
- Corrected documented defaults: `size` is `200`, `display.showBorder`, `showInnerRing` and
  `showCenterRing` are `false`, `numberWeight` is `'normal'`, `label.position` is `'top'` and the
  gradient `angle` is `135`; hand width, number size and marker size defaults are now documented accurately.
  The code did not change, only the documentation.

### Performance

- All clocks on a page share one animation loop and one per-second timer, both running outside
  the Angular zone. Many clocks now cause one change detection per update instead of one per clock,
  and the clock no longer keeps the application from becoming stable (hydration, testability).
- Marker, dot and number positions are calculated once instead of on every animation frame
  (about 35% less work per frame).
- Smooth clocks that are out of view (scrolled away or hidden) pause their animation and update
  once per second until they are visible again.
- Timezone formatters are reused instead of being created every second.
