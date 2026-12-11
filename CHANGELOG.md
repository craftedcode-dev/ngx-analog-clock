# Changelog

All notable changes to `@craftedcode-dev/ngx-analog-clock` are documented here.
The package follows [Semantic Versioning](https://semver.org/).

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
