# ngx-analog-clock

Beautiful, customizable analog clocks for Angular. 14 hand styles, themes, gradients, timezones and a digital readout, in one standalone component.

[![npm version](https://badge.fury.io/js/%40craftedcode-dev%2Fngx-analog-clock.svg)](https://www.npmjs.com/package/@craftedcode-dev/ngx-analog-clock)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

**[Website](https://craftedcode-dev.github.io/ngx-analog-clock/)** ·
**[Docs](https://craftedcode-dev.github.io/ngx-analog-clock/docs)** ·
**[Showcases](https://craftedcode-dev.github.io/ngx-analog-clock/showcases)** ·
**[Playground](https://craftedcode-dev.github.io/ngx-analog-clock/playground)** ·
**[llms.txt](https://craftedcode-dev.github.io/ngx-analog-clock/llms.txt)**

<p align="center">
  <a href="https://craftedcode-dev.github.io/ngx-analog-clock/showcases">
    <img src="https://raw.githubusercontent.com/craftedcode-dev/ngx-analog-clock/main/.github/assets/clocks.png" alt="Five clocks made with ngx-analog-clock: Navy Dress, Wedgwood, the default light clock, Aqua Glass and Rings" width="100%">
  </a>
</p>

## Features

- **14 hand styles**: classic, sword, leaf, dauphine, neon tubes, frosted glass, progress arcs and more
- **Every detail configurable**: colors, gradients, markers, numerals, rings, digital time, labels
- **Any timezone**: IANA names, or a fixed `time` for timers and countdowns
- **Fast**: signals and OnPush, one shared animation loop for all clocks, off-screen clocks pause
- **Angular 17 and up**: standalone, SSR-safe, fully typed, no dependencies besides Angular

## Installation

```bash
npm install @craftedcode-dev/ngx-analog-clock
```

## Quick start

```typescript
import { Component } from '@angular/core';
import { AnalogClockComponent } from '@craftedcode-dev/ngx-analog-clock';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AnalogClockComponent],
  template: `<ngx-analog-clock />`
})
export class AppComponent {}
```

With no options you get a 200 px light clock with smooth hands. Pass one `AnalogClockConfig` to change anything:

```typescript
import { AnalogClockConfig } from '@craftedcode-dev/ngx-analog-clock';

clock: AnalogClockConfig = {
  size: 240,
  theme: 'dark',
  hands: { style: 'capsule' },
  display: { markers: 'dots' },
  digitalDisplay: { enabled: true, format: '24h' }
};
```

```html
<ngx-analog-clock [config]="clock" />
```

Each top-level option is also its own input: `<ngx-analog-clock [size]="160" theme="dark" timezone="Asia/Tokyo" />`.

> **Switching between whole designs at runtime?** When `[config]` changes, `hands` and `display` are merged with the previous values, so a key the new design leaves out keeps its old value (e.g. `hands.style: 'arc'`). Recreate the clock per design so it starts clean:
>
> ```html
> @for (config of [clock]; track config) {
>   <ngx-analog-clock [config]="config" />
> }
> ```

## Design your clock

The fastest way to a good-looking clock:

1. Open the **[Playground](https://craftedcode-dev.github.io/ngx-analog-clock/playground)** and start from one of 30 ready-made designs.
2. Change hands, dial and colors. A design check warns about overlapping numerals, weak contrast and similar issues.
3. Copy the generated code. It only contains the options you changed.

The ready-made designs are **not exported by the package** on purpose: you copy the config into your app, so it stays yours and never changes under you on an update. Browse them in **[Showcases](https://craftedcode-dev.github.io/ngx-analog-clock/showcases)**. Example, "Navy Dress":

```typescript
clock: AnalogClockConfig = {
  theme: 'custom',
  hands: {
    style: 'dauphine',
    hour: { length: 0.5, width: 5 },
    minute: { length: 0.76, width: 4.5 },
    second: { length: 0.86, width: 1.2 },
    smooth: false
  },
  display: { markers: 'lines', hourMarkerWidth: 2.5, minuteMarkerWidth: 0.5, showBorder: true, borderWidth: 3 },
  customColors: {
    backgroundGradient: { type: 'radial', start: '#2b4a80', end: '#0e1d3a' },
    border: '#c9ced6',
    hands: { hour: '#e7eaef', minute: '#e7eaef', second: '#e7eaef' },
    markers: { hour: '#e7eaef', minute: 'rgba(231,234,239,0.45)' },
    center: { dot: '#e7eaef' }
  }
};
```

### Hand styles

`hands.style` sets the shape of all three hands. Lengths, widths and colors still apply; the suggested widths (hour / minute / second, at 200 px) are a good starting point.

| Style | Look | Suggested widths |
|-------|------|------------------|
| `'classic'` | The original rounded line hands (default) | 6 / 6 / 4 |
| `'sword'` | Tapered blade, widest just past the pivot | 7 / 6 / 2 |
| `'leaf'` | Curved leaf (feuille) silhouette | 7 / 6 / 2 |
| `'arrow'` | Slim shaft with an arrowhead tip | 8 / 7 / 3 |
| `'pomme'` | Breguet-style hollow apple near the tip | 6 / 5 / 3 |
| `'diver'` | Broad arrow hour, sword minute, luminous inlays (`customColors.hands.lume`) | 8 / 7 / 3 |
| `'neon'` | Glowing neon tubes with a light bloom; needs a dark dial | 10 / 9 / 4.5 |
| `'compass'` | Two-tone compass needle | 8 / 7 / 3 |
| `'dauphine'` | Faceted 1960s triangles | 5 / 4.5 / 1.2 |
| `'capsule'` | Smartwatch style: thin stem, wide rounded bar | 7 / 6 / 1.5 |
| `'glass'` | Frosted translucent hands with a crisp edge | 9 / 8 / 3 |
| `'segment'` | Hands built from rounded dashes | 8 / 7 / 1.5 |
| `'fade'` | Fade in from the center to a solid tip | 10 / 8 / 2 |
| `'arc'` | Progress arcs that fill from 12 o'clock instead of pointers | 9 / 6 / 9 |

### Design guide

1. **Start from a design.** Pick the closest ready-made design and change one thing at a time.
2. **Choose a mood, then a dial.** Light and calm: cream, ivory, pale grey, pastel. Dark and premium: navy, charcoal, deep radial gradients. Playful: one flat saturated color.
3. **One accent color.** Hour hand, minute hand and hour markers share one color; spend the accent on the second hand and center dot.
4. **Strong hands, soft markers.** Hands need strong contrast with the dial. Quiet minute markers with transparency, e.g. `rgba(0,0,0,0.25)`, or hide them with `minuteMarkerWidth: 0`.
5. **Clear hierarchy.** Hour hand shorter and wider than the minute hand (about 0.5 / 0.76 length). Keep the second hand thin unless the style needs more.
6. **Numerals need room.** With `'numbers'` or `'*-numbers'` keep the minute hand at 0.72 or less. Roman for classic dials, light weight for modern ones, none for neon, arc and minimal designs.
7. **Gradients with intent.** Radial (lighter center, darker edge) adds depth; linear at 135–200° gives a modern wash. Keep both stops in one color family.
8. **Small clocks, less detail.** Below 150 px use `'dots'` or `'none'` and skip numerals.

## API

Selector `ngx-analog-clock`, component `AnalogClockComponent`. Exported types: `AnalogClockConfig`, `HandConfig`, `HandStyle`, `DisplayConfig`, `ClockCustomColors`, `GradientConfig`, `DigitalDisplayConfig`, `LabelConfig`.

### Inputs

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `config` | `Partial<AnalogClockConfig>` | — | All options in one object. When it changes, `hands` and `display` are merged with the previous values; other keys replace them. A key that is left out or `undefined` keeps its value; to remove an option, use its own input (e.g. `[time]="undefined"` returns to the live clock). |
| `size` | `number` | `200` | Width and height in px. Minimum 100. |
| `theme` | `'light' \| 'dark' \| 'custom'` | `'light'` | Base colors. Use `'custom'` when you set your own background. |
| `timezone` | `string` | `'local'` | IANA name, e.g. `'Europe/Belgrade'`. An invalid name logs an error and falls back to local time. |
| `time` | `Date` | — | Show this time instead of the live clock. |
| `hands` | `HandConfig` | `{}` | Hand style, lengths, widths and animation. |
| `display` | `DisplayConfig` | `{}` | Markers, numerals, rings and border. |
| `customColors` | `ClockCustomColors` | — | Colors and gradient. Works with every theme. |
| `label` | `LabelConfig` | — | Text shown on the dial. |
| `digitalDisplay` | `DigitalDisplayConfig` | — | Digital time and date under the clock. |
| `customClass` | `string` | — | CSS class added to the clock container. |
| `ariaLabel` | `string` | `'Current time: {time}'` | Text for screen readers. `{time}` is replaced by the displayed time, e.g. `'Trenutno vreme: {time}'` or `'Stopwatch: {time}'`. |
| `responsive` | `boolean` | `false` | Scale the clock as a whole: drawn as designed for 200 px and scaled to `size`, so everything keeps its proportions. Shrinks when the container is narrower. |

### Outputs

| Output | Payload | When |
|--------|---------|------|
| `tick` | `Date` | Every second with the displayed time; with a fixed `time`, whenever it changes. With a `timezone`, the Date carries that zone's time in its local fields (`getHours()` etc.), so it is not the real instant. |
| `hourChange` | `number` (0–23) | When the hour changes, and once on start. |

### `hands`

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `style` | `HandStyle` | `'classic'` | Shape of all three hands, see [Hand styles](#hand-styles). |
| `smooth` | `boolean` | `true` | Sweep continuously. `false` ticks once per second. |
| `secondMotion` | `'smooth' \| 'step' \| 'glide' \| 'bounce'` | follows `smooth` | How the second hand moves: `'smooth'` glides, `'step'` jumps once per second, `'glide'` rests on each second and travels softly to the next one, `'bounce'` jumps and swings briefly like a quartz wall clock. The hour and minute hands keep following `smooth`. |
| `hour.length` / `minute.length` / `second.length` | `number` (0–1) | `0.55` / `0.7` / `0.8` | Tip position as a share of the radius. |
| `hour.width` | `number` (2–15) | `6` | Width in px. Shaped styles scale with it. |
| `minute.width` | `number` (1–10) | `6` | |
| `second.width` | `number` (1–5) | `4` | |
| `*.show` | `boolean` | `true` | Hide a hand, e.g. `second: { show: false }`. |

### `display`

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `markers` | `'lines' \| 'dots' \| 'numbers' \| 'lines-numbers' \| 'dots-numbers' \| 'none'` | `'lines'` | Hour and minute markers. `*-numbers` show 12, 3, 6 and 9. |
| `numberStyle` | `'arabic' \| 'roman'` | `'arabic'` | |
| `numberSize` | `number` (8–32) | by size | Font size of the numerals in px. |
| `numberWeight` | `'light' \| 'normal' \| 'bold'` | `'normal'` | |
| `hourMarkerWidth` | `number` | `3` | Line width or dot radius of the hour markers. |
| `minuteMarkerWidth` | `number` | `1` | `0` hides the minute lines. |
| `showBorder` | `boolean` | `false` | Ring around the dial. |
| `borderWidth` | `number` (1–10) | by size | |
| `showInnerRing` | `boolean` | `false` | Thin ring inside the markers. |
| `showCenterRing` | `boolean` | `false` | Ring around the center dot. |

### `customColors`

Any CSS color. Colors you leave out come from the theme.

| Option | Type | Description |
|--------|------|-------------|
| `background` | `string` | Solid dial color. |
| `backgroundGradient` | `{ type?: 'linear' \| 'radial', start: string, end: string, angle?: number }` | Wins over `background`. `angle` (linear only) defaults to 135. |
| `hands` | `{ hour?, minute?, second?, lume? }` | `lume` colors the luminous inlays of the `'diver'` style. |
| `markers` | `{ hour?, minute?, numbers? }` | |
| `center` | `{ dot?, ring? }` | |
| `border` | `string` | Color of the border ring. |
| `innerRing` | `string` | |
| `label` | `string` | |

### `digitalDisplay` and `label`

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `digitalDisplay.enabled` | `boolean` | — | Required. Turns the digital readout on. |
| `digitalDisplay.format` | `'12h' \| '24h'` | `'24h'` | |
| `digitalDisplay.showSeconds` | `boolean` | `true` | |
| `digitalDisplay.showDate` | `boolean` | `false` | |
| `digitalDisplay.color` | `string` | theme | |
| `label.text` | `string` | — | Required. |
| `label.position` | `'top' \| 'bottom'` | `'top'` | |

## Recipes

### World clocks

```html
<ngx-analog-clock [config]="{ timezone: 'America/New_York', label: { text: 'New York' } }" />
<ngx-analog-clock [config]="{ timezone: 'Europe/Belgrade', label: { text: 'Belgrade' } }" />
<ngx-analog-clock [config]="{ timezone: 'Asia/Tokyo', label: { text: 'Tokyo' } }" />
```

### Fixed time, timers and countdowns

```typescript
// The hands stay where you put them
clock: AnalogClockConfig = { time: new Date(2024, 0, 1, 10, 9, 30) };

// Stopwatch: pass a new Date whenever the value changes
elapsed = 0;
time = new Date(2024, 0, 1, 0, 0, 0);
timer = setInterval(() => {
  this.elapsed++;
  this.time = new Date(2024, 0, 1, 0, 0, this.elapsed);
}, 1000);
```

```html
<ngx-analog-clock [time]="time" [config]="clock" />
```

### Small screens

By default a clock has a fixed `size`, and hand widths, marker widths and numeral sizes are plain pixels: a design tuned for 200 px looks heavier at 100 px and lighter at 400 px.

With `responsive: true` the clock is drawn as designed for 200 px and scaled as a whole to `size`. Hands, markers, numerals and the digital readout keep their proportions at any size, the clock may be smaller than 100 px, and it shrinks to its container when there is less room, e.g. on a phone. It never grows beyond `size`.

```typescript
clock: AnalogClockConfig = { size: 320, responsive: true };
```

### Custom fonts and CSS

```typescript
clock: AnalogClockConfig = { display: { markers: 'lines-numbers' }, customClass: 'serif-clock' };
```

```css
/* global styles */
.serif-clock .hour-number {
  font-family: Georgia, 'Times New Roman', serif;
}
```

Useful class names: `.hour-number`, `.clock-label`, `.digital-time`, `.digital-date`.

## Performance and SSR

- All clocks on a page share one animation loop and one per-second timer, outside Angular's zone.
- Smooth hands are moved by writing to the SVG directly. An animation frame never runs change detection, in zone-based and zoneless apps alike; the template renders once per second.
- Clocks outside the viewport stop animating and catch up when visible again.
- `hands.smooth: false` renders once per second, the lightest option for dashboards with many clocks.
- Server rendering outputs a static clock; it starts ticking after hydration.

## For AI assistants

A compact, plain-text guide with every design, the hand styles, the design guide and the full API is at **[/llms.txt](https://craftedcode-dev.github.io/ngx-analog-clock/llms.txt)**. Point your assistant to it, or tell it:

> Use @craftedcode-dev/ngx-analog-clock. Start from the design in llms.txt that matches the mood, copy its config and adjust it. Follow the design guide: one accent color, soft minute markers, hour hand shorter and wider than the minute hand, minute hand ≤ 0.72 when numerals are shown, and the suggested widths for the chosen hands.style.

## Requirements

Angular 17 or newer. See the [CHANGELOG](https://github.com/craftedcode-dev/ngx-analog-clock/blob/main/CHANGELOG.md) for what changed.

## License

MIT © 2025 [craftedcode-dev](https://github.com/craftedcode-dev)
