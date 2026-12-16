#!/usr/bin/env node
// Generates projects/demo/public/llms.txt: a compact, plain-text guide for AI assistants.
// Designs, hand styles and design rules are read from the source so the file stays in sync.
// Usage: node scripts/generate-llms-txt.mjs

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');

/** Transpiles a TS module and returns its exports (type-only imports are dropped by the compiler) */
function load(path) {
	const js = ts.transpileModule(read(path), {
		compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
	}).outputText;
	const module = { exports: {} };
	new Function('module', 'exports', 'require', js)(module, module.exports, () => ({}));
	return module.exports;
}

// Designs live in the demo on purpose: they are copy-paste examples, not library API
const designsPath = 'projects/demo/src/app/configs/designs.ts';
const { DESIGNS } = load(designsPath);
const { HAND_STYLE_OPTIONS } = load('projects/demo/src/app/configs/hand-styles.ts');
const { DESIGN_GUIDE } = load('projects/demo/src/app/configs/design-guide.ts');

// Design descriptions are the doc comments above each key
const designDocs = Object.fromEntries(
	[...read(designsPath).matchAll(/\/\*\* ([^*]+) \*\/\n\t(\w+):/g)].map(([, doc, name]) => [name, doc.trim()]),
);

/** One-line TS object literal: unquoted keys, single-quoted strings */
const literal = (value) =>
	JSON.stringify(value)
		.replace(/"(\w+)":/g, '$1: ')
		.replace(/"/g, "'")
		.replace(/,(?=\S)/g, ', ')
		.replace(/\{(?=\S)/g, '{ ')
		.replace(/(?<=\S)\}/g, ' }');
const designLines = Object.entries(DESIGNS).map(
	([name, config]) => `### ${name}\n${designDocs[name] ?? ''}\n${literal(config)}`,
);
const styleLines = HAND_STYLE_OPTIONS.map(
	(s) => `- '${s.value}': ${s.description} ${s.tip} Suggested widths (hour/minute/second): ${s.widths.join(' / ')}.`,
);
const guideLines = DESIGN_GUIDE.map((rule, i) => `${i + 1}. ${rule.title}. ${rule.text}`);

const text = `# ngx-analog-clock

> Analog clock component for Angular 17+ (npm: @craftedcode-dev/ngx-analog-clock). Standalone, signals, OnPush, SSR-safe.
> 14 hand styles plus 30 ready-made designs below. Use this file to build good-looking clocks.

## Quick start

npm install @craftedcode-dev/ngx-analog-clock

import { AnalogClockComponent, AnalogClockConfig } from '@craftedcode-dev/ngx-analog-clock';

@Component({ imports: [AnalogClockComponent], template: \`<ngx-analog-clock [config]="clock" />\` })
export class MyClock {
  clock: AnalogClockConfig = { size: 240, theme: 'dark', hands: { style: 'sword' }, display: { markers: 'dots' } };
}

- <ngx-analog-clock /> with no config renders a 200px light clock.
- Best practice: pick the design below closest to the wanted mood, copy its config object
  into the component and adjust it (add size, timezone, change colors).
- The designs are examples, not exports: there is no presets object in the package. Always inline the config.

## Ready-made designs (copy the config)

${designLines.join('\n\n')}

## Hand styles (hands.style)

${styleLines.join('\n')}

## Design guide

${guideLines.join('\n')}

## API

Selector: ngx-analog-clock. Inputs: config (all options in one object) or the same keys as separate inputs.
Outputs: tick (Date, every second), hourChange (number 0-23, on change and once on start).
When [config] changes, hands and display are merged with previous values; other keys replace them.
A key that is left out or undefined keeps its value; to remove an option use its own input, e.g. [time]="undefined" returns to the live clock.
To switch between whole designs at runtime, recreate the clock so nothing carries over:
  @for (config of [clock]; track config) { <ngx-analog-clock [config]="config" /> }

interface AnalogClockConfig {
  size?: number;                       // px, min 100, default 200
  responsive?: boolean;                // default false; true draws the clock as designed for 200px and scales it to size (same proportions at any size, shrinks on phones, may be < 100)
  theme?: 'light' | 'dark' | 'custom'; // default 'light'; use 'custom' with your own background
  timezone?: string;                   // 'local' (default) or IANA, e.g. 'Europe/Belgrade'
  time?: Date;                         // fixed time instead of the live clock (timers: pass a new Date)
  ariaLabel?: string;                  // screen reader text, {time} is replaced by the shown time; default 'Current time: {time}'
  customClass?: string;                // CSS class on the container (style .hour-number, .clock-label, .digital-time)
  hands?: {
    style?: 'classic' | 'sword' | 'leaf' | 'arrow' | 'pomme' | 'diver' | 'neon' | 'compass'
          | 'dauphine' | 'capsule' | 'glass' | 'segment' | 'fade' | 'arc';   // default 'classic'
    smooth?: boolean;                  // default true; false ticks once per second
    secondMotion?: 'smooth' | 'step' | 'glide' | 'bounce';   // second hand only; default follows smooth.
                                       // glide = rests on each second, then travels softly to the next, bounce = jump with a short swing (quartz)
    hour?:   { show?: boolean; length?: number /* 0-1, default 0.55 */; width?: number /* 2-15, default 6 */ };
    minute?: { show?: boolean; length?: number /* 0-1, default 0.7 */;  width?: number /* 1-10, default 6 */ };
    second?: { show?: boolean; length?: number /* 0-1, default 0.8 */;  width?: number /* 1-5, default 4 */ };
  };
  display?: {
    markers?: 'lines' | 'dots' | 'numbers' | 'lines-numbers' | 'dots-numbers' | 'none'; // default 'lines'; *-numbers show 12/3/6/9
    numberStyle?: 'arabic' | 'roman';
    numberSize?: number;               // 8-32 px
    numberWeight?: 'light' | 'normal' | 'bold';
    hourMarkerWidth?: number;          // line width or dot radius, default 3
    minuteMarkerWidth?: number;        // 0 hides minute lines, default 1
    showBorder?: boolean; borderWidth?: number /* 1-10 */;
    showInnerRing?: boolean; showCenterRing?: boolean;   // all default false
  };
  customColors?: {                     // any CSS color; works with every theme
    background?: string;
    backgroundGradient?: { type?: 'linear' | 'radial'; start: string; end: string; angle?: number /* default 135 */ };
    hands?: { hour?: string; minute?: string; second?: string; lume?: string /* diver style */ };
    markers?: { hour?: string; minute?: string; numbers?: string };
    center?: { dot?: string; ring?: string };
    border?: string; innerRing?: string; label?: string;
  };
  digitalDisplay?: { enabled: boolean; format?: '12h' | '24h' /* default 24h */; showSeconds?: boolean /* default true */; showDate?: boolean; color?: string };
  label?: { text: string; position?: 'top' | 'bottom' /* default top */ };
}

## Docs

- Full docs: https://craftedcode-dev.github.io/ngx-analog-clock/docs
- Showcases: https://craftedcode-dev.github.io/ngx-analog-clock/showcases
- Source: https://github.com/craftedcode-dev/ngx-analog-clock
`;

writeFileSync(join(root, 'projects/demo/public/llms.txt'), text);
console.log(
	`llms.txt written: ${Object.keys(DESIGNS).length} designs, ${HAND_STYLE_OPTIONS.length} hand styles, ${DESIGN_GUIDE.length} rules`,
);
